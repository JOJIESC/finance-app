"use server";

import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const RegistroSchema = z.object({
  nombre: z.string().min(1, "Nombre requerido").max(80),
  email: z.string().email("Email invalido"),
  password: z.string().min(6, "Minimo 6 caracteres"),
});

export type RegistroState =
  | { error: string }
  | { success: true; confirmacionRequerida: boolean }
  | undefined;

export async function registroAction(
  _prev: RegistroState,
  formData: FormData,
): Promise<RegistroState> {
  const parsed = RegistroSchema.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos invalidos" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { nombre: parsed.data.nombre },
    },
  });

  if (error) {
    if (/already registered|user already/i.test(error.message)) {
      return { error: "Ya existe una cuenta con ese email" };
    }
    return { error: error.message };
  }

  // Si Supabase Auth tiene "Confirm email" activado, data.session viene null
  const confirmacionRequerida = !data.session;
  return { success: true, confirmacionRequerida };
}
