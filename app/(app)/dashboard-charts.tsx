"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { formatMoneda } from "@/lib/formato";

export type SerieMensual = { mes: string; ingresos: number; gastos: number };
export type SliceCategoria = { nombre: string; monto: number; color: string };

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "rgba(15, 15, 21, 0.92)",
  backdropFilter: "blur(12px)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8,
  fontSize: 12,
  padding: "8px 10px",
};

export function BarrasIngresoEgreso({ data }: { data: SerieMensual[] }) {
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={256} minHeight={200}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <XAxis
            dataKey="mes"
            tick={{ fill: "#a1a1aa", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fill: "#a1a1aa", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) =>
              v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`
            }
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            formatter={(value, name) => [
              formatMoneda(Number(value)),
              name === "ingresos" ? "Ingresos" : "Gastos",
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "#a1a1aa" }}
            iconType="circle"
            iconSize={8}
            formatter={(v) => (v === "ingresos" ? "Ingresos" : "Gastos")}
          />
          <Bar dataKey="ingresos" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} />
          <Bar dataKey="gastos" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PastelGastosCategoria({ data }: { data: SliceCategoria[] }) {
  if (data.length === 0) {
    return (
      <div className="h-64 grid place-items-center text-sm text-muted-foreground">
        Sin gastos este mes
      </div>
    );
  }

  const total = data.reduce((acc, s) => acc + s.monto, 0);

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={256} minHeight={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="monto"
            nameKey="nombre"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={88}
            paddingAngle={2}
            stroke="rgba(10, 10, 15, 0.8)"
            strokeWidth={2}
          >
            {data.map((s, i) => (
              <Cell key={i} fill={s.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value, name) => {
              const n = Number(value);
              const pct = total > 0 ? ((n / total) * 100).toFixed(1) : "0";
              return [`${formatMoneda(n)} (${pct}%)`, String(name)];
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 11, color: "#a1a1aa" }}
            iconType="circle"
            iconSize={8}
            layout="vertical"
            verticalAlign="middle"
            align="right"
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
