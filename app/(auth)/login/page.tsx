import Link from "next/link";
import { LoginForm } from "./form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <>
      <div className="w-full text-center">
        <h1 className="text-xl font-semibold">Bienvenido de vuelta</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Entra a tu cuenta para ver tus finanzas
        </p>
      </div>

      <LoginForm next={next} />

      <div className="text-center text-sm text-muted-foreground space-y-2">
        <p>
          <Link href="/recuperar" className="text-primary hover:underline">
            Olvide mi contrasena
          </Link>
        </p>
        <p>
          No tienes cuenta?{" "}
          <Link href="/registro" className="text-primary hover:underline">
            Registrate
          </Link>
        </p>
      </div>
    </>
  );
}
