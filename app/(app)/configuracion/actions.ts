"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const PerfilSchema = z.object({
  nombre: z.string().min(1, "Nombre requerido").max(80),
});

export type PerfilState = { ok: true } | { error: string } | undefined;

export async function actualizarPerfilAction(
  _prev: PerfilState,
  formData: FormData,
): Promise<PerfilState> {
  const parsed = PerfilSchema.safeParse({ nombre: formData.get("nombre") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Nombre invalido" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, nombre: parsed.data.nombre }, { onConflict: "id" });

  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { ok: true };
}
