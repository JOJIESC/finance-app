import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Maneja la redireccion desde emails de Supabase Auth:
//  - Confirmacion de email tras registro
//  - Recuperacion de contrasena
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Si fallo, mandar a login con un error
  return NextResponse.redirect(`${origin}/login?error=auth_callback`);
}
