import { Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { createClient } from "@/utils/supabase/server";
import { formatMoneda } from "@/lib/formato";
import type { Cuenta, Transaccion } from "@/lib/db-types";
import { CuentaCard } from "./cuenta-card";
import { NuevaCuentaButton } from "./nueva-cuenta-button";

export const metadata = { title: "Cuentas — Finanzas" };

type CuentaConTx = Cuenta & {
  transacciones: Pick<Transaccion, "tipo" | "monto">[];
};

function calcularSaldo(c: CuentaConTx): number {
  const inicial = Number(c.saldo_inicial) || 0;
  const delta = c.transacciones.reduce((acc, t) => {
    const m = Number(t.monto) || 0;
    if (t.tipo === "ingreso") return acc + m;
    return acc - m; // gasto o transferencia: salida
  }, 0);
  return inicial + delta;
}

export default async function CuentasPage() {
  const supabase = await createClient();

  const { data: cuentas, error } = await supabase
    .from("cuentas")
    .select(`
      *,
      transacciones ( tipo, monto )
    `)
    .order("archivada", { ascending: true })
    .order("creada_en", { ascending: true })
    .returns<CuentaConTx[]>();

  if (error) {
    return (
      <Card className="p-6 text-sm text-destructive">
        Error al cargar cuentas: {error.message}
      </Card>
    );
  }

  const activas = (cuentas ?? []).filter((c) => !c.archivada);
  const archivadas = (cuentas ?? []).filter((c) => c.archivada);

  // Patrimonio = suma de saldos activos en MXN (USD se mostraria aparte; por simplicidad sumamos solo MXN aqui)
  const patrimonioMXN = activas
    .filter((c) => c.moneda === "MXN")
    .reduce((acc, c) => acc + calcularSaldo(c), 0);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Tus cuentas</p>
          <h1 className="text-2xl lg:text-3xl font-semibold mt-1">Cuentas</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Patrimonio activo (MXN):{" "}
            <span className="tabular font-medium text-foreground">
              {formatMoneda(patrimonioMXN)}
            </span>
          </p>
        </div>
        <NuevaCuentaButton />
      </header>

      {activas.length === 0 ? (
        <Card className="p-10 text-center flex flex-col items-center gap-3">
          <div className="grid place-items-center size-12 rounded-full bg-primary/15 text-primary">
            <Wallet className="size-6" />
          </div>
          <p className="font-medium">Aun no tienes cuentas</p>
          <p className="text-sm text-muted-foreground max-w-xs">
            Crea tu primera cuenta para empezar a registrar movimientos.
          </p>
          <div className="pt-2">
            <NuevaCuentaButton variant="outline" />
          </div>
        </Card>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
          {activas.map((c) => (
            <CuentaCard key={c.id} cuenta={c} saldo={calcularSaldo(c)} />
          ))}
        </section>
      )}

      {archivadas.length > 0 ? (
        <section className="mt-4">
          <h2 className="text-sm font-medium text-muted-foreground mb-3">
            Archivadas ({archivadas.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            {archivadas.map((c) => (
              <CuentaCard key={c.id} cuenta={c} saldo={calcularSaldo(c)} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
