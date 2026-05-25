"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const CategoriaSchema = z.object({
  nombre: z.string().min(1, "Nombre requerido").max(60),
  tipo: z.enum(["ingreso", "gasto"]),
  parent_id: z.string().uuid().nullable().optional(),
  icono: z.string().min(1, "Selecciona un icono").max(40),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color invalido"),
});

export type CategoriaState = { ok: true } | { error: string } | undefined;

function parseForm(formData: FormData) {
  const parentRaw = formData.get("parent_id");
  const parentId =
    typeof parentRaw === "string" && parentRaw && parentRaw !== "__none"
      ? parentRaw
      : null;
  return CategoriaSchema.safeParse({
    nombre: formData.get("nombre"),
    tipo: formData.get("tipo"),
    parent_id: parentId,
    icono: formData.get("icono"),
    color: formData.get("color"),
  });
}

export async function crearCategoriaAction(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesion expirada" };

  const { error } = await supabase.from("categorias").insert({
    ...parsed.data,
    user_id: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { ok: true };
}

export async function editarCategoriaAction(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) return { error: "ID requerido" };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categorias")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { ok: true };
}

export async function eliminarCategoriaAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("categorias").delete().eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/categorias");
  return { ok: true };
}
