import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Camera, Database, FileImage } from "lucide-react";
import { startOfMonth, format } from "date-fns";
import { es } from "date-fns/locale";
import { createClient } from "@/utils/supabase/server";
import { PwaInstallCard } from "@/components/pwa-install-card";
import { PerfilForm } from "./perfil-form";

export const metadata = { title: "Configuracion — Finanzas" };

export default async function ConfiguracionPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nombre, moneda_principal, creado_en")
    .eq("id", user.id)
    .maybeSingle();

  // Contador: tickets escaneados este mes (transacciones con ticket_url)
  const inicioMes = format(startOfMonth(new Date()), "yyyy-MM-dd");
  const { count: ticketsMes } = await supabase
    .from("transacciones")
    .select("id", { count: "exact", head: true })
    .not("ticket_url", "is", null)
    .gte("fecha", inicioMes);

  const totales = await Promise.all([
    supabase.from("cuentas").select("id", { count: "exact", head: true }),
    supabase.from("categorias").select("id", { count: "exact", head: true }),
    supabase.from("transacciones").select("id", { count: "exact", head: true }),
  ]);

  const [{ count: nCuentas }, { count: nCats }, { count: nTx }] = totales;

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <header>
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Tu cuenta</p>
        <h1 className="text-2xl lg:text-3xl font-semibold mt-1">Configuracion</h1>
        {profile?.creado_en ? (
          <p className="text-sm text-muted-foreground mt-2">
            Miembro desde {format(new Date(profile.creado_en), "MMMM yyyy", { locale: es })}
          </p>
        ) : null}
      </header>

      <Card className="p-5">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-base">Perfil</CardTitle>
          <CardDescription>Tu nombre se muestra en el sidebar y el menu de usuario</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <PerfilForm nombre={profile?.nombre ?? ""} email={user.email ?? ""} />
        </CardContent>
      </Card>

      <Card className="p-5">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-base">Uso</CardTitle>
          <CardDescription>Resumen de tus datos</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-2 gap-3">
            <UsoKpi label="Cuentas" valor={nCuentas ?? 0} icon={Database} />
            <UsoKpi label="Categorias" valor={nCats ?? 0} icon={Database} />
            <UsoKpi label="Transacciones" valor={nTx ?? 0} icon={Database} />
            <UsoKpi
              label="Tickets este mes"
              valor={ticketsMes ?? 0}
              icon={Camera}
              hint="Procesados con Gemini"
            />
          </div>
        </CardContent>
      </Card>

      <PwaInstallCard />

      <Card className="p-5">
        <CardHeader className="p-0 mb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileImage className="size-4 text-muted-foreground" />
            Sobre el OCR
          </CardTitle>
          <CardDescription>
            Cada ticket usa ~500-2000 tokens de Gemini 2.5 Flash. El free tier
            de Google AI Studio te da 1500 requests/dia, asi que para uso
            personal no deberias preocuparte por el costo.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

function UsoKpi({
  label,
  valor,
  icon: Icon,
  hint,
}: {
  label: string;
  valor: number;
  icon: typeof Database;
  hint?: string;
}) {
  return (
    <div className="rounded-lg bg-white/[0.03] ring-1 ring-white/5 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="size-3.5 text-muted-foreground" />
      </div>
      <p className="tabular text-2xl font-semibold mt-1">{valor.toLocaleString("es-MX")}</p>
      {hint ? <p className="text-[10px] text-muted-foreground mt-0.5">{hint}</p> : null}
    </div>
  );
}
