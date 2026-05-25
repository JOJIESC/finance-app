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
import { IconPicker } from "@/components/icon-picker";
import { COLORES_CATEGORIA } from "@/lib/category-icons";
import type { Categoria } from "@/lib/db-types";
import {
  crearCategoriaAction,
  editarCategoriaAction,
  type CategoriaState,
} from "./actions";

type Props = {
  categoria?: Categoria;
  /** Categorias padre disponibles (top-level del mismo tipo) */
  padres: Categoria[];
  /** Tipo por defecto si es nueva */
  tipoDefault?: "ingreso" | "gasto";
  onSuccess?: () => void;
};

export function CategoriaForm({ categoria, padres, tipoDefault, onSuccess }: Props) {
  const accion = categoria ? editarCategoriaAction : crearCategoriaAction;
  const [state, formAction, pending] = useActionState<CategoriaState, FormData>(
    accion,
    undefined,
  );

  const [tipo, setTipo] = useState<"ingreso" | "gasto">(
    categoria?.tipo ?? tipoDefault ?? "gasto",
  );
  const [icono, setIcono] = useState(categoria?.icono ?? "Tag");
  const [color, setColor] = useState(categoria?.color ?? COLORES_CATEGORIA[0]);

  useEffect(() => {
    if (state && "ok" in state && state.ok) onSuccess?.();
  }, [state, onSuccess]);

  // padres del tipo seleccionado, excluyendo la categoria que se edita
  const padresFiltrados = padres.filter(
    (p) => p.tipo === tipo && p.id !== categoria?.id,
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {categoria ? <input type="hidden" name="id" value={categoria.id} /> : null}
      <input type="hidden" name="icono" value={icono} />
      <input type="hidden" name="color" value={color} />
      <input type="hidden" name="tipo" value={tipo} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input
          id="nombre"
          name="nombre"
          type="text"
          defaultValue={categoria?.nombre}
          placeholder="Ej. Supermercado, Gasolina"
          required
          maxLength={60}
          disabled={pending}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>Tipo</Label>
          <Select
            value={tipo}
            onValueChange={(v) => setTipo(v as "ingreso" | "gasto")}
            disabled={pending}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gasto">Gasto</SelectItem>
              <SelectItem value="ingreso">Ingreso</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="parent_id">Padre (opcional)</Label>
          <Select
            name="parent_id"
            defaultValue={categoria?.parent_id ?? "__none"}
            disabled={pending || padresFiltrados.length === 0}
          >
            <SelectTrigger id="parent_id">
              <SelectValue placeholder={padresFiltrados.length ? "Ninguno" : "Sin padres disponibles"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none">Sin padre (categoria principal)</SelectItem>
              {padresFiltrados.map((p) => (
                <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Icono</Label>
        <IconPicker value={icono} onChange={setIcono} color={color} />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Color</Label>
        <div className="flex flex-wrap gap-2">
          {COLORES_CATEGORIA.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Color ${c}`}
              aria-pressed={color === c}
              className={cn(
                "size-7 rounded-full transition-all",
                color === c
                  ? "ring-2 ring-foreground ring-offset-2 ring-offset-background scale-110"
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
          {pending ? "Guardando..." : categoria ? "Guardar cambios" : "Crear categoria"}
        </Button>
      </div>
    </form>
  );
}
