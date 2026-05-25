"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const CuentaSchema = z.object({
  nombre: z.string().min(1, "Nombre requerido").max(80),
  tipo: z.enum(["efectivo", "debito", "credito", "inversion", "ahorro"]),
  saldo_inicial: z.coerce.number().finite("Monto invalido"),
  moneda: z.enum(["MXN", "USD"]).default("MXN"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color invalido"),
});

export type CuentaState = { ok: true } | { error: string } | undefined;

function parseForm(formData: FormData) {
  return CuentaSchema.safeParse({
    nombre: formData.get("nombre"),
    tipo: formData.get("tipo"),
    saldo_inicial: formData.get("saldo_inicial"),
    moneda: formData.get("moneda") ?? "MXN",
    color: formData.get("color"),
  });
}

export async function crearCuentaAction(
  _prev: CuentaState,
  formData: FormData,
): Promise<CuentaState> {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  const { error } = await supabase
    .from("cuentas")
    .insert({ ...parsed.data, user_id: user.id });

  if (error) return { error: error.message };

  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}

export async function editarCuentaAction(
  _prev: CuentaState,
  formData: FormData,
): Promise<CuentaState> {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "ID de cuenta requerido" };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("cuentas").update(parsed.data).eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}

export async function archivarCuentaAction(cuentaId: string, archivar: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cuentas")
    .update({ archivada: archivar })
    .eq("id", cuentaId);

  revalidatePath("/cuentas");
  revalidatePath("/");
  return error ? { error: error.message } : { ok: true };
}

export async function eliminarCuentaAction(cuentaId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("cuentas").delete().eq("id", cuentaId);

  if (error) {
    // RESTRICT del FK: si hay transacciones referenciandola, no se puede borrar
    if (/foreign key|violates/i.test(error.message)) {
      return { error: "No se puede eliminar: la cuenta tiene transacciones. Archivala en su lugar." };
    }
    return { error: error.message };
  }

  revalidatePath("/cuentas");
  revalidatePath("/");
  return { ok: true };
}
