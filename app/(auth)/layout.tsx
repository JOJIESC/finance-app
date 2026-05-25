import { Sparkles } from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen grid place-items-center px-4 py-8">
      <div className="w-full max-w-sm flex flex-col items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="grid place-items-center size-10 rounded-xl bg-primary/15 ring-1 ring-primary/30">
            <Sparkles className="size-5 text-primary" />
          </div>
          <span className="text-lg font-semibold">Finanzas</span>
        </div>
        {children}
      </div>
    </div>
  );
}
