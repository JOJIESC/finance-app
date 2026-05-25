"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Archive, ArchiveRestore, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatMoneda } from "@/lib/formato";
import { TIPO_CUENTA_LABEL, type Cuenta } from "@/lib/db-types";
import { CuentaForm } from "./cuenta-form";
import { archivarCuentaAction, eliminarCuentaAction } from "./actions";

type Props = {
  cuenta: Cuenta;
  saldo: number;
};

export function CuentaCard({ cuenta, saldo }: Props) {
  const [editando, setEditando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggleArchivar() {
    startTransition(async () => {
      const r = await archivarCuentaAction(cuenta.id, !cuenta.archivada);
      if ("error" in r && r.error) toast.error(r.error);
      else toast.success(cuenta.archivada ? "Cuenta restaurada" : "Cuenta archivada");
    });
  }

  function confirmarEliminar() {
    startTransition(async () => {
      const r = await eliminarCuentaAction(cuenta.id);
      if ("error" in r && r.error) {
        toast.error(r.error);
      } else {
        toast.success("Cuenta eliminada");
        setBorrando(false);
      }
    });
  }

  return (
    <>
      <Card
        className="px-4 relative overflow-hidden"
        style={{
          boxShadow: `inset 4px 0 0 ${cuenta.color}`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-medium leading-tight truncate">{cuenta.nombre}</h3>
              {cuenta.archivada ? (
                <Badge variant="secondary" className="text-[10px]">Archivada</Badge>
              ) : null}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {TIPO_CUENTA_LABEL[cuenta.tipo]} · {cuenta.moneda}
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Opciones de cuenta"
                  className="grid place-items-center size-8 rounded-md hover:bg-white/5 text-muted-foreground"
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
              <DropdownMenuItem onClick={toggleArchivar} disabled={pending}>
                {cuenta.archivada ? (
                  <>
                    <ArchiveRestore className="size-4 mr-2" />
                    Restaurar
                  </>
                ) : (
                  <>
                    <Archive className="size-4 mr-2" />
                    Archivar
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setBorrando(true)}
              >
                <Trash2 className="size-4 mr-2" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Saldo</p>
          <p className="tabular text-2xl font-semibold mt-0.5">
            {formatMoneda(saldo, cuenta.moneda)}
          </p>
        </div>
      </Card>

      {/* Dialog: editar */}
      <Dialog open={editando} onOpenChange={setEditando}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar cuenta</DialogTitle>
            <DialogDescription>Modifica los datos de {cuenta.nombre}</DialogDescription>
          </DialogHeader>
          <CuentaForm cuenta={cuenta} onSuccess={() => setEditando(false)} />
        </DialogContent>
      </Dialog>

      {/* Dialog: confirmar eliminar */}
      <Dialog open={borrando} onOpenChange={setBorrando}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar cuenta?</DialogTitle>
            <DialogDescription>
              Esta accion no se puede deshacer. Si la cuenta tiene transacciones,
              no podras eliminarla — usa &quot;Archivar&quot; en su lugar.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBorrando(false)} disabled={pending}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmarEliminar} disabled={pending}>
              {pending ? "Eliminando..." : "Si, eliminar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
