import { updateSession } from "@/utils/supabase/middleware";
import { type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Excluye: assets estaticos, next internals, imagenes, y los archivos publicos
    // de PWA/SEO que Next.js auto-genera (manifest, icon, apple-icon, sw, robots, sitemap)
    "/((?!_next/|favicon\\.ico|manifest\\.webmanifest|icon$|apple-icon$|sw\\.js|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|webmanifest)$).*)",
  ],
};
