import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  PiggyBank,
  Wallet,
} from "lucide-react";
import {
  eachMonthOfInterval,
  endOfMonth,
  format,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import { es } from "date-fns/locale";
import { createClient } from "@/utils/supabase/server";
import { formatFechaCorta, formatMoneda } from "@/lib/formato";
import type { Categoria, Cuenta, Transaccion } from "@/lib/db-types";
import {
  BarrasIngresoEgreso,
  PastelGastosCategoria,
  type SerieMensual,
  type SliceCategoria,
} from "./dashboard-charts";

export const metadata = { title: "Dashboard — Finanzas" };

export default async function Dashboard() {
  const supabase = await createClient();

  const hoy = new Date();
  const inicioMes = startOfMonth(hoy);
  const finMes = endOfMonth(hoy);
  const inicio6m = startOfMonth(subMonths(hoy, 5));

  const [
    { data: cuentas },
    { data: categorias },
    { data: txMes },
    { data: tx6m },
    { data: ultimas },
  ] = await Promise.all([
    supabase.from("cuentas").select("*").eq("archivada", false).returns<Cuenta[]>(),
    supabase.from("categorias").select("*").returns<Categoria[]>(),
    supabase
      .from("transacciones")
      .select("*")
      .gte("fecha", format(inicioMes, "yyyy-MM-dd"))
      .lte("fecha", format(finMes, "yyyy-MM-dd"))
      .returns<Transaccion[]>(),
    supabase
      .from("transacciones")
      .select("fecha, tipo, monto, moneda")
      .gte("fecha", format(inicio6m, "yyyy-MM-dd"))
      .lte("fecha", format(finMes, "yyyy-MM-dd"))
      .returns<Pick<Transaccion, "fecha" | "tipo" | "monto" | "moneda">[]>(),
    supabase
      .from("transacciones")
      .select("*")
      .order("fecha", { ascending: false })
      .order("creada_en", { ascending: false })
      .limit(10)
      .returns<Transaccion[]>(),
  ]);

  // Solo MXN para cifras agregadas (mostramos USD aparte si llegamos a tenerlo)
  const cuentasMXN = (cuentas ?? []).filter((c) => c.moneda === "MXN");
  const txMesMXN = (txMes ?? []).filter((t) => t.moneda === "MXN");

  // Saldo total: saldo_inicial de cada cuenta + delta de TODAS las transacciones de la cuenta
  // Simplificacion: para velocidad usamos solo lo que ya tenemos cargado para el mes actual.
  // Para saldo real: hacer 1 query agregada por cuenta.
  const saldoTotal = await calcularSaldoTotal(supabase, cuentasMXN);

  const ingresosMes = sumMonto(txMesMXN, "ingreso");
  const gastosMes = sumMonto(txMesMXN, "gasto");
  const ahorroNeto = ingresosMes - gastosMes;

  // Serie mensual ultimos 6 meses
  const meses = eachMonthOfInterval({ start: inicio6m, end: hoy });
  const serie: SerieMensual[] = meses.map((m) => {
    const start = format(startOfMonth(m), "yyyy-MM-dd");
    const end = format(endOfMonth(m), "yyyy-MM-dd");
    const enMes = (tx6m ?? []).filter(
      (t) => t.moneda === "MXN" && t.fecha >= start && t.fecha <= end,
    );
    return {
      mes: format(m, "MMM", { locale: es }),
      ingresos: enMes.filter((t) => t.tipo === "ingreso").reduce((a, t) => a + Number(t.monto), 0),
      gastos: enMes.filter((t) => t.tipo === "gasto").reduce((a, t) => a + Number(t.monto), 0),
    };
  });

  // Pastel: gastos del mes por categoria
  const catById = new Map((categorias ?? []).map((c) => [c.id, c]));
  const porCategoria = new Map<string, { nombre: string; monto: number; color: string }>();
  for (const t of txMesMXN.filter((t) => t.tipo === "gasto")) {
    const key = t.categoria_id ?? "__sin";
    const cat = t.categoria_id ? catById.get(t.categoria_id) : undefined;
    const item = porCategoria.get(key) ?? {
      nombre: cat?.nombre ?? "Sin categoria",
      monto: 0,
      color: cat?.color ?? "#71717a",
    };
    item.monto += Number(t.monto);
    porCategoria.set(key, item);
  }
  const slices: SliceCategoria[] = [...porCategoria.values()].sort((a, b) => b.monto - a.monto);

  const cuentaById = new Map((cuentas ?? []).map((c) => [c.id, c]));

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Dashboard</p>
        <h1 className="text-2xl lg:text-3xl font-semibold mt-1">
          {format(hoy, "MMMM yyyy", { locale: es })}
        </h1>
      </header>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <KpiCard label="Saldo total" valor={saldoTotal} icon={Wallet} tint="text-foreground" />
        <KpiCard label="Ingresos del mes" valor={ingresosMes} icon={ArrowUpRight} tint="text-[color:var(--income)]" />
        <KpiCard label="Gastos del mes" valor={gastosMes} icon={ArrowDownRight} tint="text-[color:var(--expense)]" />
        <KpiCard label="Ahorro neto" valor={ahorroNeto} icon={PiggyBank} tint={ahorroNeto >= 0 ? "text-[color:var(--income)]" : "text-[color:var(--expense)]"} />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4">
        <Card className="p-4">
          <CardHeader className="p-0 pb-2">
            <CardTitle className="text-base">Ingresos vs Gastos</CardTitle>
            <CardDescription>Ultimos 6 meses (MXN)</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <BarrasIngresoEgreso data={serie} />
          </CardContent>
        </Card>

        <Card className="p-4">
          <CardHeader className="p-0 pb-2">
            <CardTitle className="text-base">Gastos por categoria</CardTitle>
            <CardDescription>{format(hoy, "MMMM", { locale: es })}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <PastelGastosCategoria data={slices} />
          </CardContent>
        </Card>
      </section>

      <Card className="p-4">
        <CardHeader className="p-0 pb-3 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Ultimos movimientos</CardTitle>
            <CardDescription>Los 10 mas recientes</CardDescription>
          </div>
          <Link
            href="/transacciones"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Ver todos
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {(ultimas ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              Aun no hay movimientos.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {(ultimas ?? []).map((t) => (
                <UltimaRow
                  key={t.id}
                  tx={t}
                  cuenta={t.cuenta_id ? cuentaById.get(t.cuenta_id) : undefined}
                  categoria={t.categoria_id ? catById.get(t.categoria_id) : undefined}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function sumMonto(txs: Transaccion[], tipo: "ingreso" | "gasto"): number {
  return txs.filter((t) => t.tipo === tipo).reduce((a, t) => a + Number(t.monto), 0);
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function calcularSaldoTotal(supabase: SupabaseClient, cuentas: Cuenta[]): Promise<number> {
  if (cuentas.length === 0) return 0;

  const { data: tx } = await supabase
    .from("transacciones")
    .select("cuenta_id, tipo, monto, moneda")
    .in("cuenta_id", cuentas.map((c) => c.id))
    .eq("moneda", "MXN")
    .returns<Pick<Transaccion, "cuenta_id" | "tipo" | "monto" | "moneda">[]>();

  const deltaPorCuenta = new Map<string, number>();
  for (const t of tx ?? []) {
    const sign = t.tipo === "ingreso" ? 1 : -1;
    deltaPorCuenta.set(
      t.cuenta_id,
      (deltaPorCuenta.get(t.cuenta_id) ?? 0) + sign * Number(t.monto),
    );
  }

  return cuentas.reduce(
    (acc, c) => acc + Number(c.saldo_inicial) + (deltaPorCuenta.get(c.id) ?? 0),
    0,
  );
}

function KpiCard({
  label,
  valor,
  icon: Icon,
  tint,
}: {
  label: string;
  valor: number;
  icon: typeof Wallet;
  tint: string;
}) {
  return (
    <Card className="px-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className={`size-4 ${tint}`} />
      </div>
      <p className={`tabular text-2xl font-semibold mt-1 ${tint}`}>{formatMoneda(valor)}</p>
    </Card>
  );
}

function UltimaRow({
  tx,
  cuenta,
  categoria,
}: {
  tx: Transaccion;
  cuenta?: Cuenta;
  categoria?: Categoria;
}) {
  const isIngreso = tx.tipo === "ingreso";
  const isTransf = tx.tipo === "transferencia";
  const Icon = isIngreso ? ArrowUpRight : isTransf ? ArrowLeftRight : ArrowDownRight;
  const color = isIngreso
    ? "text-[color:var(--income)]"
    : isTransf
      ? "text-primary"
      : "text-[color:var(--expense)]";
  const sign = isIngreso ? "+" : isTransf ? "" : "-";

  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className={`grid place-items-center size-9 rounded-md bg-white/5 ${color}`}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">
          {tx.comercio || categoria?.nombre || tx.descripcion || "Sin descripcion"}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {formatFechaCorta(parseISO(tx.fecha))} · {cuenta?.nombre ?? "—"}
          {categoria ? ` · ${categoria.nombre}` : ""}
        </p>
      </div>
      <p className={`tabular text-sm font-medium ${color}`}>
        {sign}
        {formatMoneda(tx.monto, tx.moneda)}
      </p>
    </li>
  );
}
