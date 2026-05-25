import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

const MXN = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const USD = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export function formatMoneda(monto: number | string | null | undefined, moneda: string = "MXN"): string {
  const n = typeof monto === "string" ? Number.parseFloat(monto) : (monto ?? 0);
  if (Number.isNaN(n)) return "—";
  return (moneda === "USD" ? USD : MXN).format(n);
}

export function formatFechaCorta(fecha: string | Date): string {
  const d = typeof fecha === "string" ? parseISO(fecha) : fecha;
  return format(d, "d MMM yyyy", { locale: es });
}

export function formatFechaMesAnio(fecha: string | Date): string {
  const d = typeof fecha === "string" ? parseISO(fecha) : fecha;
  return format(d, "MMMM yyyy", { locale: es });
}

export function hoyISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}
