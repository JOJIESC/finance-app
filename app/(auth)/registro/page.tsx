import Link from "next/link";
import { RegistroForm } from "./form";

export default function RegistroPage() {
  return (
    <>
      <div className="w-full text-center">
        <h1 className="text-xl font-semibold">Crea tu cuenta</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Empieza a registrar tus finanzas en segundos
        </p>
      </div>

      <RegistroForm />

      <p className="text-center text-sm text-muted-foreground">
        Ya tienes cuenta?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Inicia sesion
        </Link>
      </p>
    </>
  );
}
