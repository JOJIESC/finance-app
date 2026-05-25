"use client";

import { useActionState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { actualizarPerfilAction, type PerfilState } from "./actions";

export function PerfilForm({ nombre, email }: { nombre: string; email: string }) {
  const [state, formAction, pending] = useActionState<PerfilState, FormData>(
    actualizarPerfilAction,
    undefined,
  );

  useEffect(() => {
    if (state && "ok" in state && state.ok) {
      toast.success("Perfil actualizado");
    }
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} disabled readOnly />
        <p className="text-xs text-muted-foreground">
          Para cambiar tu email contacta soporte (todavia no esta implementado).
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="nombre">Nombre</Label>
        <Input
          id="nombre"
          name="nombre"
          type="text"
          defaultValue={nombre}
          placeholder="Tu nombre"
          required
          maxLength={80}
          disabled={pending}
        />
      </div>

      {state && "error" in state ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Guardando..." : "Guardar"}
        </Button>
      </div>
    </form>
  );
}
