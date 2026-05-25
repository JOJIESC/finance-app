"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const TransaccionSchema = z.object({
  tipo: z.enum(["ingreso", "gasto", "transferencia"]),
  monto: z.coerce.number().positive("El monto debe ser positivo"),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha invalida (YYYY-MM-DD)"),
  cuenta_id: z.string().uuid("Cuenta requerida"),
  categoria_id: z.string().uuid().nullable().optional(),
  moneda: z.enum(["MXN", "USD"]).default("MXN"),
  comercio: z.string().max(120).optional().nullable(),
  descripcion: z.string().max(500).optional().nullable(),
});

export type TransaccionState = { ok: true } | { error: string } | undefined;

function parseForm(formData: FormData) {
  const catRaw = formData.get("categoria_id");
  const catId = typeof catRaw === "string" && catRaw && catRaw !== "__none" ? catRaw : null;
  return TransaccionSchema.safeParse({
    tipo: formData.get("tipo"),
    monto: formData.get("monto"),
    fecha: formData.get("fecha"),
    cuenta_id: formData.get("cuenta_id"),
    categoria_id: catId,
    moneda: formData.get("moneda") ?? "MXN",
    comercio: (formData.get("comercio") as string | null)?.trim() || null,
    descripcion: (formData.get("descripcion") as string | null)?.trim() || null,
  });
}

export async function crearTransaccionAction(
  _prev: TransaccionState,
  formData: FormData,
): Promise<TransaccionState> {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  const { error } = await supabase
    .from("transacciones")
    .insert({ ...parsed.data, user_id: user.id });

  if (error) return { error: error.message };

  revalidatePath("/transacciones");
  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}

export async function editarTransaccionAction(
  _prev: TransaccionState,
  formData: FormData,
): Promise<TransaccionState> {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "ID requerido" };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("transacciones")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/transacciones");
  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}

export async function eliminarTransaccionAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("transacciones").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/transacciones");
  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}
