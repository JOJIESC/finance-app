"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { registroAction, type RegistroState } from "./actions";

export function RegistroForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<RegistroState, FormData>(
    registroAction,
    undefined,
  );

  useEffect(() => {
    if (state && "success" in state && state.success) {
      if (state.confirmacionRequerida) {
        toast.success("Cuenta creada. Revisa tu email para confirmarla.");
      } else {
        toast.success("Cuenta creada. Ya puedes iniciar sesion.");
      }
      router.push("/login");
    }
  }, [state, router]);

  return (
    <Card className="w-full p-5">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nombre">Nombre</Label>
          <Input
            id="nombre"
            name="nombre"
            type="text"
            placeholder="Tu nombre"
            autoComplete="given-name"
            required
            disabled={pending}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="tu@email.com"
            autoComplete="email"
            required
            disabled={pending}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Contrasena</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Minimo 6 caracteres"
            autoComplete="new-password"
            required
            minLength={6}
            disabled={pending}
          />
        </div>

        {state && "error" in state ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Creando..." : "Crear cuenta"}
        </Button>
      </form>
    </Card>
  );
}
