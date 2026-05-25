export type TipoCuenta = "efectivo" | "debito" | "credito" | "inversion" | "ahorro";
export type TipoTransaccion = "ingreso" | "gasto" | "transferencia";
export type TipoCategoria = "ingreso" | "gasto";

export type Cuenta = {
  id: string;
  user_id: string;
  nombre: string;
  tipo: TipoCuenta;
  saldo_inicial: number;
  moneda: string;
  color: string;
  archivada: boolean;
  creada_en: string;
};

export type Categoria = {
  id: string;
  user_id: string;
  nombre: string;
  tipo: TipoCategoria;
  parent_id: string | null;
  icono: string | null;
  color: string | null;
  creada_en: string;
};

export type Transaccion = {
  id: string;
  user_id: string;
  cuenta_id: string;
  categoria_id: string | null;
  tipo: TipoTransaccion;
  monto: number;
  moneda: string;
  fecha: string;
  comercio: string | null;
  descripcion: string | null;
  ticket_url: string | null;
  metadata: Record<string, unknown> | null;
  creada_en: string;
};

export const TIPO_CUENTA_LABEL: Record<TipoCuenta, string> = {
  efectivo: "Efectivo",
  debito: "Debito",
  credito: "Credito",
  inversion: "Inversion",
  ahorro: "Ahorro",
};

export const COLORES_CUENTA = [
  "#6366f1", // indigo
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#3b82f6", // blue
  "#a855f7", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#14b8a6", // teal
  "#71717a", // zinc
];
