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
import type { Categoria, Cuenta } from "@/lib/db-types";
import { TransaccionForm } from "./transaccion-form";

type Props = {
  cuentas: Cuenta[];
  categorias: Categoria[];
  variant?: "default" | "outline";
};

export function NuevaTransaccionButton({ cuentas, categorias, variant = "default" }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={variant}>
            <Plus className="size-4" />
            Nueva transaccion
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva transaccion</DialogTitle>
          <DialogDescription>Registra un movimiento manual</DialogDescription>
        </DialogHeader>
        <TransaccionForm
          cuentas={cuentas}
          categorias={categorias}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
