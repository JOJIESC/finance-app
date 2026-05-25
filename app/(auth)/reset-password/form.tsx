"use client";

import { useActionState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { resetPasswordAction, type ResetState } from "./actions";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<ResetState, FormData>(
    resetPasswordAction,
    undefined,
  );

  return (
    <Card className="w-full p-5">
      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="password">Nueva contrasena</Label>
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

        {state?.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {pending ? "Guardando..." : "Guardar contrasena"}
        </Button>
      </form>
    </Card>
  );
}
