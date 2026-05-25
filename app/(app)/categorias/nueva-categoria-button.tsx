"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import type { Categoria } from "@/lib/db-types";
import { CategoriaForm } from "./categoria-form";

type Props = {
  padres: Categoria[];
  tipoDefault?: "ingreso" | "gasto";
  variant?: "default" | "outline";
};

export function NuevaCategoriaButton({ padres, tipoDefault, variant = "default" }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={variant}>
            <Plus className="size-4" />
            Nueva categoria
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva categoria</DialogTitle>
          <DialogDescription>Organiza mejor tus movimientos</DialogDescription>
        </DialogHeader>
        <CategoriaForm
          padres={padres}
          tipoDefault={tipoDefault}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
