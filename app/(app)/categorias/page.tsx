import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tags } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import type { Categoria } from "@/lib/db-types";
import { CategoriaRow } from "./categoria-row";
import { NuevaCategoriaButton } from "./nueva-categoria-button";

export const metadata = { title: "Categorias — Finanzas" };

function renderTipo(
  cats: Categoria[],
  tipo: "ingreso" | "gasto",
  padres: Categoria[],
) {
  const delTipo = cats.filter((c) => c.tipo === tipo);
  if (delTipo.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-muted-foreground">
        Sin categorias de {tipo === "gasto" ? "gasto" : "ingreso"}.
      </Card>
    );
  }

  const top = delTipo.filter((c) => !c.parent_id);
  const hijosDe = (parentId: string) => delTipo.filter((c) => c.parent_id === parentId);

  return (
    <Card className="p-2">
      {top.map((c) => {
        const hijos = hijosDe(c.id);
        return (
          <div key={c.id}>
            <CategoriaRow categoria={c} padres={padres} />
            {hijos.map((h) => (
              <CategoriaRow key={h.id} categoria={h} padres={padres} esHijo />
            ))}
          </div>
        );
      })}
    </Card>
  );
}

export default async function CategoriasPage() {
  const supabase = await createClient();

  const { data: cats, error } = await supabase
    .from("categorias")
    .select("*")
    .order("tipo")
    .order("nombre")
    .returns<Categoria[]>();

  if (error) {
    return (
      <Card className="p-6 text-sm text-destructive">
        Error al cargar categorias: {error.message}
      </Card>
    );
  }

  const todas = cats ?? [];
  const padresPosibles = todas.filter((c) => !c.parent_id);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Organizacion
          </p>
          <h1 className="text-2xl lg:text-3xl font-semibold mt-1">Categorias</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {todas.length} categoria{todas.length === 1 ? "" : "s"} ·
            <span className="ml-1">
              {todas.filter((c) => c.tipo === "gasto").length} gastos,{" "}
              {todas.filter((c) => c.tipo === "ingreso").length} ingresos
            </span>
          </p>
        </div>
        <NuevaCategoriaButton padres={padresPosibles} />
      </header>

      {todas.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center gap-3">
          <div className="grid place-items-center size-12 rounded-full bg-primary/15 text-primary">
            <Tags className="size-6" />
          </div>
          <p className="font-medium">Sin categorias todavia</p>
          <p className="text-sm text-muted-foreground max-w-xs">
            Al crear tu cuenta deberian aparecer 15 categorias por defecto.
            Si no las ves, crea la primera manualmente.
          </p>
          <div className="pt-2">
            <NuevaCategoriaButton padres={[]} variant="outline" />
          </div>
        </Card>
      ) : (
        <Tabs defaultValue="gasto">
          <TabsList>
            <TabsTrigger value="gasto">Gastos</TabsTrigger>
            <TabsTrigger value="ingreso">Ingresos</TabsTrigger>
          </TabsList>
          <TabsContent value="gasto" className="mt-4">
            {renderTipo(todas, "gasto", padresPosibles)}
          </TabsContent>
          <TabsContent value="ingreso" className="mt-4">
            {renderTipo(todas, "ingreso", padresPosibles)}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
