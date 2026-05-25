import { ResetPasswordForm } from "./form";

export default function ResetPasswordPage() {
  return (
    <>
      <div className="w-full text-center">
        <h1 className="text-xl font-semibold">Nueva contrasena</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Define una contrasena para tu cuenta
        </p>
      </div>
      <ResetPasswordForm />
    </>
  );
}
