"use client";

import { useActionState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle2 } from "lucide-react";
import { recuperarAction, type RecuperarState } from "./actions";

export function RecuperarForm() {
  const [state, formAction, pending] = useActionState<RecuperarState, FormData>(
    recuperarAction,
    undefined,
  );

  if (state && "success" in state && state.success) {
    return (
      <Card className="w-full p-6 text-center flex flex-col items-center gap-3">
        <CheckCircle2 className="size-10 text-[color:var(--income)]" />
        <p className="font-medium">Listo</p>
        <p className="text-sm text-muted-foreground">
          Si existe una cuenta con ese email, te enviamos un link para
          restablecer tu contrasena. Revisa tu bandeja (y la carpeta de spam).
        </p>
      </Card>
    );
  }

  return (
    <Card className="w-full p-5">
      <form action={formAction} className="flex flex-col gap-4">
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

        {state && "error" in state ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Enviando..." : "Enviar link"}
        </Button>
      </form>
    </Card>
  );
}
