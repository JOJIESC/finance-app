"use client";

import { useState, useTransition } from "react";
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
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getIcono } from "@/lib/category-icons";
import type { Categoria } from "@/lib/db-types";
import { CategoriaForm } from "./categoria-form";
import { eliminarCategoriaAction } from "./actions";

type Props = {
  categoria: Categoria;
  padres: Categoria[];
  esHijo?: boolean;
};

export function CategoriaRow({ categoria, padres, esHijo = false }: Props) {
  const Icono = getIcono(categoria.icono);
  const [editando, setEditando] = useState(false);
  const [creandoHijo, setCreandoHijo] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [pending, startTransition] = useTransition();

  function eliminar() {
    startTransition(async () => {
      const r = await eliminarCategoriaAction(categoria.id);
      if ("error" in r && r.error) toast.error(r.error);
      else {
        toast.success("Categoria eliminada");
        setBorrando(false);
      }
    });
  }

  return (
    <>
      <div
        className={cn(
          "group flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/5 transition-colors",
          esHijo && "ml-7",
        )}
      >
        <div
          className="grid place-items-center size-8 rounded-md shrink-0"
          style={{
            backgroundColor: `${categoria.color ?? "#71717a"}22`,
            color: categoria.color ?? "#a1a1aa",
          }}
        >
          <Icono className="size-4" />
        </div>
        <span className="flex-1 text-sm">{categoria.nombre}</span>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={`Opciones de ${categoria.nombre}`}
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 grid place-items-center size-7 rounded-md hover:bg-white/10 text-muted-foreground transition-opacity"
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
            {!esHijo ? (
              <DropdownMenuItem onClick={() => setCreandoHijo(true)}>
                <Plus className="size-4 mr-2" />
                Agregar subcategoria
              </DropdownMenuItem>
            ) : null}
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

      <Dialog open={editando} onOpenChange={setEditando}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar categoria</DialogTitle>
            <DialogDescription>Modifica {categoria.nombre}</DialogDescription>
          </DialogHeader>
          <CategoriaForm
            categoria={categoria}
            padres={padres}
            onSuccess={() => setEditando(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={creandoHijo} onOpenChange={setCreandoHijo}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nueva subcategoria de {categoria.nombre}</DialogTitle>
            <DialogDescription>
              Se creara como hija de {categoria.nombre}
            </DialogDescription>
          </DialogHeader>
          <CategoriaForm
            padres={padres}
            tipoDefault={categoria.tipo}
            categoria={{
              // prefill parent + tipo via un categoria sintetico (no se envia id)
              id: "",
              user_id: "",
              nombre: "",
              tipo: categoria.tipo,
              parent_id: categoria.id,
              icono: "Tag",
              color: categoria.color ?? "#71717a",
              creada_en: "",
            }}
            onSuccess={() => setCreandoHijo(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={borrando} onOpenChange={setBorrando}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar &quot;{categoria.nombre}&quot;?</DialogTitle>
            <DialogDescription>
              Las transacciones con esta categoria quedaran sin categoria
              asignada (no se borran). Las subcategorias quedaran como
              principales.
            </DialogDescription>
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
