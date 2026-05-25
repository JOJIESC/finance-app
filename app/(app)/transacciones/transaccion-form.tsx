"use client";

import { useActionState, useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { hoyISO } from "@/lib/formato";
import type { Categoria, Cuenta, Transaccion } from "@/lib/db-types";
import {
  crearTransaccionAction,
  editarTransaccionAction,
  type TransaccionState,
} from "./actions";

type Props = {
  transaccion?: Transaccion;
  cuentas: Cuenta[];
  categorias: Categoria[];
  onSuccess?: () => void;
};

export function TransaccionForm({ transaccion, cuentas, categorias, onSuccess }: Props) {
  const accion = transaccion ? editarTransaccionAction : crearTransaccionAction;
  const [state, formAction, pending] = useActionState<TransaccionState, FormData>(
    accion,
    undefined,
  );

  const [tipo, setTipo] = useState<"ingreso" | "gasto" | "transferencia">(
    transaccion?.tipo ?? "gasto",
  );

  useEffect(() => {
    if (state && "ok" in state && state.ok) onSuccess?.();
  }, [state, onSuccess]);

  const cuentasActivas = cuentas.filter((c) => !c.archivada);
  const categoriasFiltradas = categorias.filter(
    (c) => tipo === "transferencia" || c.tipo === tipo,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {transaccion ? <input type="hidden" name="id" value={transaccion.id} /> : null}
      <input type="hidden" name="tipo" value={tipo} />

      <div className="flex gap-2">
        {(["gasto", "ingreso", "transferencia"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTipo(t)}
            disabled={pending}
            className={[
              "flex-1 rounded-md py-2 text-xs font-medium transition-colors capitalize",
              tipo === t
                ? t === "gasto"
                  ? "bg-[color:var(--expense)]/15 text-[color:var(--expense)] ring-1 ring-[color:var(--expense)]/30"
                  : t === "ingreso"
                    ? "bg-[color:var(--income)]/15 text-[color:var(--income)] ring-1 ring-[color:var(--income)]/30"
                    : "bg-primary/15 text-primary ring-1 ring-primary/30"
                : "bg-white/5 text-muted-foreground hover:bg-white/10",
            ].join(" ")}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="monto">Monto</Label>
          <Input
            id="monto"
            name="monto"
            type="number"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            defaultValue={transaccion?.monto ?? ""}
            placeholder="0.00"
            required
            disabled={pending}
            className="tabular text-lg"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fecha">Fecha</Label>
          <Input
            id="fecha"
            name="fecha"
            type="date"
            defaultValue={transaccion?.fecha ?? hoyISO()}
            required
            disabled={pending}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cuenta_id">Cuenta</Label>
        <Select
          name="cuenta_id"
          defaultValue={transaccion?.cuenta_id ?? cuentasActivas[0]?.id ?? ""}
          disabled={pending || cuentasActivas.length === 0}
        >
          <SelectTrigger id="cuenta_id">
            <SelectValue placeholder={cuentasActivas.length ? "Selecciona cuenta" : "Sin cuentas — crea una primero"} />
          </SelectTrigger>
          <SelectContent>
            {cuentasActivas.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nombre} <span className="text-muted-foreground ml-1">· {c.moneda}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tipo !== "transferencia" ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="categoria_id">Categoria (opcional)</Label>
          <Select
            name="categoria_id"
            defaultValue={transaccion?.categoria_id ?? "__none"}
            disabled={pending}
          >
            <SelectTrigger id="categoria_id">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none">Sin categoria</SelectItem>
              {categoriasFiltradas.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="comercio">Comercio (opcional)</Label>
        <Input
          id="comercio"
          name="comercio"
          type="text"
          defaultValue={transaccion?.comercio ?? ""}
          placeholder="Ej. OXXO, Walmart, BBVA"
          maxLength={120}
          disabled={pending}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="descripcion">Notas (opcional)</Label>
        <Input
          id="descripcion"
          name="descripcion"
          type="text"
          defaultValue={transaccion?.descripcion ?? ""}
          placeholder="Detalle adicional"
          maxLength={500}
          disabled={pending}
        />
      </div>

      <input type="hidden" name="moneda" value={transaccion?.moneda ?? "MXN"} />

      {state && "error" in state ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={pending || cuentasActivas.length === 0}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Guardando..." : transaccion ? "Guardar cambios" : "Registrar"}
        </Button>
      </div>
    </form>
  );
}
