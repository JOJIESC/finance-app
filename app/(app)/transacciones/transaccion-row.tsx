"use client";

import { useState, useTransition } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowDownRight, ArrowLeftRight, ArrowUpRight, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatFechaCorta, formatMoneda } from "@/lib/formato";
import { getIcono } from "@/lib/category-icons";
import type { Categoria, Cuenta, Transaccion } from "@/lib/db-types";
import { TransaccionForm } from "./transaccion-form";
import { eliminarTransaccionAction } from "./actions";

type Props = {
  transaccion: Transaccion;
  cuenta?: Cuenta;
  categoria?: Categoria;
  // Para el form de edicion
  cuentas: Cuenta[];
  categorias: Categoria[];
};

const TIPO_META = {
  ingreso: { Icon: ArrowUpRight, color: "text-[color:var(--income)]", sign: "+" },
  gasto: { Icon: ArrowDownRight, color: "text-[color:var(--expense)]", sign: "-" },
  transferencia: { Icon: ArrowLeftRight, color: "text-primary", sign: "" },
} as const;

export function TransaccionRow({ transaccion: t, cuenta, categoria, cuentas, categorias }: Props) {
  const { Icon, color, sign } = TIPO_META[t.tipo];
  const CatIcon = getIcono(categoria?.icono);

  const [editando, setEditando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [pending, startTransition] = useTransition();

  function eliminar() {
    startTransition(async () => {
      const r = await eliminarTransaccionAction(t.id);
      if ("error" in r && r.error) toast.error(r.error);
      else {
        toast.success("Transaccion eliminada");
        setBorrando(false);
      }
    });
  }

  return (
    <>
      <TableRow>
        <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
          {formatFechaCorta(t.fecha)}
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-2 min-w-0">
            <Icon className={cn("size-4 shrink-0", color)} />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {t.comercio || t.descripcion || (
                  <span className="text-muted-foreground italic">Sin descripcion</span>
                )}
              </p>
              {t.descripcion && t.comercio ? (
                <p className="text-xs text-muted-foreground truncate">{t.descripcion}</p>
              ) : null}
            </div>
          </div>
        </TableCell>
        <TableCell className="hidden md:table-cell">
          {categoria ? (
            <Badge
              variant="outline"
              className="gap-1 font-normal"
              style={{ borderColor: `${categoria.color ?? "#71717a"}40` }}
            >
              <CatIcon
                className="size-3"
                style={{ color: categoria.color ?? "#a1a1aa" }}
              />
              <span>{categoria.nombre}</span>
            </Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </TableCell>
        <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
          {cuenta?.nombre ?? "—"}
        </TableCell>
        <TableCell className={cn("tabular text-right font-medium", color)}>
          {sign}
          {formatMoneda(t.monto, t.moneda)}
        </TableCell>
        <TableCell className="w-[40px]">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Opciones"
                  className="grid place-items-center size-7 rounded-md hover:bg-white/10 text-muted-foreground"
                />
              }
            >
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditando(true)}>
                <Pencil className="size-4 mr-2" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setBorrando(true)}>
                <Trash2 className="size-4 mr-2" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      </TableRow>

      <Dialog open={editando} onOpenChange={setEditando}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar transaccion</DialogTitle>
            <DialogDescription>Modifica los datos del movimiento</DialogDescription>
          </DialogHeader>
          <TransaccionForm
            transaccion={t}
            cuentas={cuentas}
            categorias={categorias}
            onSuccess={() => setEditando(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={borrando} onOpenChange={setBorrando}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar transaccion?</DialogTitle>
            <DialogDescription>Esta accion no se puede deshacer.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBorrando(false)} disabled={pending}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={eliminar} disabled={pending}>
              {pending ? "Eliminando..." : "Si, eliminar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
