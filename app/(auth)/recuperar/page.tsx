import Link from "next/link";
import { RecuperarForm } from "./form";

export default function RecuperarPage() {
  return (
    <>
      <div className="w-full text-center">
        <h1 className="text-xl font-semibold">Recuperar contrasena</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Te enviaremos un link para restablecerla
        </p>
      </div>

      <RecuperarForm />

      <p className="text-center text-sm text-muted-foreground">
        <Link href="/login" className="text-primary hover:underline">
          Volver a iniciar sesion
        </Link>
      </p>
    </>
  );
}
