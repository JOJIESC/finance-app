import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { Categoria, Cuenta } from "@/lib/db-types";
import { Scanner } from "./scanner";

export const metadata = { title: "Escanear ticket — Finanzas" };

export default async function EscanearPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: cuentas }, { data: categorias }] = await Promise.all([
    supabase.from("cuentas").select("*").order("nombre").returns<Cuenta[]>(),
    supabase
      .from("categorias")
      .select("*")
      .eq("tipo", "gasto")
      .order("nombre")
      .returns<Categoria[]>(),
  ]);

  return (
    <div className="flex flex-col gap-4 max-w-xl mx-auto">
      <header>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">OCR con IA</p>
        <h1 className="text-2xl lg:text-3xl font-semibold mt-1">Escanear ticket</h1>
      </header>

      <Scanner
        userId={user.id}
        cuentas={cuentas ?? []}
        categorias={categorias ?? []}
      />
    </div>
  );
}
