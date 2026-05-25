import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListOrdered } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import type { Categoria, Cuenta, Transaccion } from "@/lib/db-types";
import { Filtros } from "./filters";
import { NuevaTransaccionButton } from "./nueva-transaccion-button";
import { Pagination } from "./pagination";
import { TransaccionRow } from "./transaccion-row";

export const metadata = { title: "Transacciones — Finanzas" };

const PER_PAGE = 20;

type SearchParams = {
  q?: string;
  tipo?: string;
  cuenta?: string;
  categoria?: string;
  desde?: string;
  hasta?: string;
  page?: string;
};

export default async function TransaccionesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();

  // 1) Cargar catalogos para el form y filtros
  const [{ data: cuentasData }, { data: catsData }] = await Promise.all([
    supabase.from("cuentas").select("*").order("nombre").returns<Cuenta[]>(),
    supabase.from("categorias").select("*").order("tipo").order("nombre").returns<Categoria[]>(),
  ]);

  const cuentas = cuentasData ?? [];
  const categorias = catsData ?? [];

  // 2) Query con filtros y paginacion
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PER_PAGE;
  const to = from + PER_PAGE - 1;

  let q = supabase
    .from("transacciones")
    .select("*", { count: "exact" })
    .order("fecha", { ascending: false })
    .order("creada_en", { ascending: false });

  if (sp.q) q = q.ilike("comercio", `%${sp.q}%`);
  if (sp.tipo && ["ingreso", "gasto", "transferencia"].includes(sp.tipo)) {
    q = q.eq("tipo", sp.tipo);
  }
  if (sp.cuenta) q = q.eq("cuenta_id", sp.cuenta);
  if (sp.categoria) q = q.eq("categoria_id", sp.categoria);
  if (sp.desde) q = q.gte("fecha", sp.desde);
  if (sp.hasta) q = q.lte("fecha", sp.hasta);

  const { data: txs, count, error } = await q.range(from, to).returns<Transaccion[]>();

  if (error) {
    return (
      <Card className="p-6 text-sm text-destructive">
        Error al cargar transacciones: {error.message}
      </Card>
    );
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const cuentaById = new Map(cuentas.map((c) => [c.id, c]));
  const catById = new Map(categorias.map((c) => [c.id, c]));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Movimientos</p>
          <h1 className="text-2xl lg:text-3xl font-semibold mt-1">Transacciones</h1>
          <p className="text-sm text-muted-foreground mt-2">
            {total} {total === 1 ? "movimiento" : "movimientos"} {hasFilters(sp) ? "(con filtros)" : "en total"}
          </p>
        </div>
        <NuevaTransaccionButton cuentas={cuentas} categorias={categorias} />
      </header>

      <Card className="p-4">
        <Filtros cuentas={cuentas} categorias={categorias} />
      </Card>

      {cuentas.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center gap-3">
          <div className="grid place-items-center size-12 rounded-full bg-primary/15 text-primary">
            <ListOrdered className="size-6" />
          </div>
          <p className="font-medium">Necesitas una cuenta primero</p>
          <p className="text-sm text-muted-foreground max-w-xs">
            Crea al menos una cuenta antes de registrar movimientos.
          </p>
        </Card>
      ) : (txs ?? []).length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          {hasFilters(sp) ? "Sin resultados con esos filtros." : "Aun no tienes movimientos. Crea el primero."}
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[110px]">Fecha</TableHead>
                <TableHead>Descripcion</TableHead>
                <TableHead className="hidden md:table-cell">Categoria</TableHead>
                <TableHead className="hidden lg:table-cell">Cuenta</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(txs ?? []).map((t) => (
                <TransaccionRow
                  key={t.id}
                  transaccion={t}
                  cuenta={t.cuenta_id ? cuentaById.get(t.cuenta_id) : undefined}
                  categoria={t.categoria_id ? catById.get(t.categoria_id) : undefined}
                  cuentas={cuentas}
                  categorias={categorias}
                />
              ))}
            </TableBody>
          </Table>
          <div className="border-t p-3">
            <Pagination page={page} totalPages={totalPages} />
          </div>
        </Card>
      )}
    </div>
  );
}

function hasFilters(sp: SearchParams): boolean {
  return Boolean(sp.q || sp.tipo || sp.cuenta || sp.categoria || sp.desde || sp.hasta);
}
