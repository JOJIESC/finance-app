"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const RecuperarSchema = z.object({
  email: z.string().email("Email invalido"),
});

export type RecuperarState =
  | { error: string }
  | { success: true }
  | undefined;

export async function recuperarAction(
  _prev: RecuperarState,
  formData: FormData,
): Promise<RecuperarState> {
  const parsed = RecuperarSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Email invalido" };
  }

  const supabase = await createClient();
  const headersList = await headers();
  const origin = headersList.get("origin") ?? headersList.get("x-forwarded-host") ?? "http://localhost:3000";
  const redirectTo = `${origin.startsWith("http") ? origin : `https://${origin}`}/auth/callback?next=/reset-password`;

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo,
  });

  if (error) return { error: error.message };

  // No revelamos si el email existe o no por seguridad
  return { success: true };
}
