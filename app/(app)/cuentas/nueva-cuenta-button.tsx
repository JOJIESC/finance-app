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
import { CuentaForm } from "./cuenta-form";

export function NuevaCuentaButton({ variant = "default" }: { variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={variant}>
            <Plus className="size-4" />
            Nueva cuenta
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva cuenta</DialogTitle>
          <DialogDescription>
            Registra una cuenta para empezar a llevar movimientos
          </DialogDescription>
        </DialogHeader>
        <CuentaForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
