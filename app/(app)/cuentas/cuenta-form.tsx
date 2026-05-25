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
import { cn } from "@/lib/utils";
import { COLORES_CUENTA, TIPO_CUENTA_LABEL, type Cuenta } from "@/lib/db-types";
import {
  crearCuentaAction,
  editarCuentaAction,
  type CuentaState,
} from "./actions";

type Props = {
  cuenta?: Cuenta;
  onSuccess?: () => void;
};

export function CuentaForm({ cuenta, onSuccess }: Props) {
  const accion = cuenta ? editarCuentaAction : crearCuentaAction;
  const [state, formAction, pending] = useActionState<CuentaState, FormData>(
    accion,
    undefined,
  );
  const [color, setColor] = useState(cuenta?.color ?? COLORES_CUENTA[0]);

  useEffect(() => {
    if (state && "ok" in state && state.ok) {
      onSuccess?.();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {cuenta ? <input type="hidden" name="id" value={cuenta.id} /> : null}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input
          id="nombre"
          name="nombre"
          type="text"
          defaultValue={cuenta?.nombre}
          placeholder="Ej. BBVA Debito, Efectivo"
          required
          maxLength={80}
          disabled={pending}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tipo">Tipo</Label>
          <Select name="tipo" defaultValue={cuenta?.tipo ?? "debito"} disabled={pending}>
            <SelectTrigger id="tipo">
              <SelectValue placeholder="Selecciona tipo" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(TIPO_CUENTA_LABEL).map(([v, label]) => (
                <SelectItem key={v} value={v}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="moneda">Moneda</Label>
          <Select name="moneda" defaultValue={cuenta?.moneda ?? "MXN"} disabled={pending}>
            <SelectTrigger id="moneda">
              <SelectValue placeholder="MXN" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MXN">MXN — Pesos mexicanos</SelectItem>
              <SelectItem value="USD">USD — Dolares</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="saldo_inicial">
          Saldo inicial
          <span className="text-muted-foreground text-xs ml-1">(0 si vas a registrar transacciones desde cero)</span>
        </Label>
        <Input
          id="saldo_inicial"
          name="saldo_inicial"
          type="number"
          step="0.01"
          inputMode="decimal"
          defaultValue={cuenta?.saldo_inicial ?? 0}
          placeholder="0.00"
          required
          disabled={pending}
          className="tabular"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Color</Label>
        <input type="hidden" name="color" value={color} />
        <div className="flex flex-wrap gap-2">
          {COLORES_CUENTA.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              className={cn(
                "size-7 rounded-full transition-all ring-offset-background",
                color === c
                  ? "ring-2 ring-foreground ring-offset-2 scale-110"
                  : "ring-1 ring-white/10 hover:scale-105",
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {state && "error" in state ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Guardando..." : cuenta ? "Guardar cambios" : "Crear cuenta"}
        </Button>
      </div>
    </form>
  );
}
