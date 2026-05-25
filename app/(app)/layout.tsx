import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { BottomNav } from "@/components/bottom-nav";
import { UserMenu } from "@/components/user-menu";
import { createClient } from "@/utils/supabase/server";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Red de seguridad: middleware ya deberia haber redirigido
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nombre")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="min-h-screen">
      <AppSidebar nombre={profile?.nombre} />

      <div
        className="fixed right-4 lg:right-6 z-50"
        style={{ top: "max(1rem, env(safe-area-inset-top))" }}
      >
        <UserMenu email={user.email ?? ""} nombre={profile?.nombre} />
      </div>

      <main
        className="lg:pl-64 pb-24 lg:pb-8"
        style={{ paddingBottom: "max(6rem, calc(6rem + env(safe-area-inset-bottom)))" }}
      >
        <div
          className="mx-auto max-w-6xl px-4 lg:px-8 lg:pt-10"
          style={{ paddingTop: "max(1.5rem, calc(1.5rem + env(safe-area-inset-top)))" }}
        >
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
