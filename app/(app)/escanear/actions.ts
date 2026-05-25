"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { ocrTicket } from "@/lib/gemini";
import type { TicketParsed } from "@/lib/ticket-schema";

// =============================================================================
// procesarTicketAction: dado el path de un ticket en Storage, lo descarga y
// llama a Gemini para extraer la informacion estructurada.
// Tambien busca reglas de auto-categorizacion para sugerir una categoria.
// =============================================================================

export type ProcesarResult =
  | { ok: true; parsed: TicketParsed; sugerencia_categoria_id: string | null; ticket_path: string }
  | { error: string };

export async function procesarTicketAction(ticketPath: string): Promise<ProcesarResult> {
  if (!ticketPath || typeof ticketPath !== "string") {
    return { error: "Path de ticket invalido" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  // Validar que el path pertenece al usuario
  if (!ticketPath.startsWith(`${user.id}/`)) {
    return { error: "Acceso denegado al ticket" };
  }

  // 1) Descargar imagen desde Storage
  const { data: blob, error: dlErr } = await supabase.storage
    .from("tickets")
    .download(ticketPath);

  if (dlErr || !blob) {
    return { error: `No se pudo descargar el ticket: ${dlErr?.message ?? "blob vacio"}` };
  }

  // 2) Convertir a base64
  const buf = Buffer.from(await blob.arrayBuffer());
  const base64 = buf.toString("base64");
  const mimeType = blob.type || "image/jpeg";

  // 3) OCR con Gemini
  let parsed: TicketParsed;
  try {
    parsed = await ocrTicket(base64, mimeType);
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Error desconocido al procesar el ticket",
    };
  }

  // 4) Buscar sugerencia de categoria por reglas (case-insensitive LIKE %patron%)
  let sugerencia: string | null = null;
  if (parsed.comercio) {
    const { data: reglas } = await supabase
      .from("reglas_categoria")
      .select("patron, categoria_id, prioridad")
      .order("prioridad", { ascending: false });

    if (reglas && reglas.length > 0) {
      const comercioLower = parsed.comercio.toLowerCase();
      const match = reglas.find((r) =>
        comercioLower.includes((r.patron as string).toLowerCase()),
      );
      if (match) sugerencia = match.categoria_id as string;
    }
  }

  return {
    ok: true,
    parsed,
    sugerencia_categoria_id: sugerencia,
    ticket_path: ticketPath,
  };
}

// =============================================================================
// crearTransaccionDesdeTicketAction: crea la transaccion final tras la revision
// del usuario. Recibe los datos confirmados + el path del ticket para guardar.
// =============================================================================

const DesdeTicketSchema = z.object({
  monto: z.coerce.number().positive(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  cuenta_id: z.string().uuid(),
  categoria_id: z.string().uuid().nullable(),
  moneda: z.enum(["MXN", "USD"]).default("MXN"),
  comercio: z.string().max(120).nullable(),
  descripcion: z.string().max(500).nullable(),
  ticket_path: z.string(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type CrearDesdeTicketState = { ok: true } | { error: string } | undefined;

export async function crearDesdeTicketAction(
  _prev: CrearDesdeTicketState,
  formData: FormData,
): Promise<CrearDesdeTicketState> {
  const catRaw = formData.get("categoria_id");
  const catId = typeof catRaw === "string" && catRaw && catRaw !== "__none" ? catRaw : null;

  const metadataRaw = formData.get("metadata");
  let metadata: Record<string, unknown> | undefined;
  if (typeof metadataRaw === "string" && metadataRaw) {
    try {
      metadata = JSON.parse(metadataRaw);
    } catch {
      metadata = undefined;
    }
  }

  const parsed = DesdeTicketSchema.safeParse({
    monto: formData.get("monto"),
    fecha: formData.get("fecha"),
    cuenta_id: formData.get("cuenta_id"),
    categoria_id: catId,
    moneda: formData.get("moneda") ?? "MXN",
    comercio: (formData.get("comercio") as string | null)?.trim() || null,
    descripcion: (formData.get("descripcion") as string | null)?.trim() || null,
    ticket_path: formData.get("ticket_path"),
    metadata,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  // Obtener URL firmada del ticket para guardarla
  const { data: signed } = await supabase.storage
    .from("tickets")
    .createSignedUrl(parsed.data.ticket_path, 60 * 60 * 24 * 365); // 1 ano

  const { error } = await supabase.from("transacciones").insert({
    user_id: user.id,
    tipo: "gasto", // tickets siempre son gastos
    monto: parsed.data.monto,
    fecha: parsed.data.fecha,
    cuenta_id: parsed.data.cuenta_id,
    categoria_id: parsed.data.categoria_id,
    moneda: parsed.data.moneda,
    comercio: parsed.data.comercio,
    descripcion: parsed.data.descripcion,
    ticket_url: signed?.signedUrl ?? null,
    metadata: parsed.data.metadata,
  });

  if (error) return { error: error.message };

  revalidatePath("/transacciones");
  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}
