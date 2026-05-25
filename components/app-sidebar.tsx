"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { navItems, settingsItems } from "./nav-config";

export function AppSidebar({ nombre }: { nombre?: string | null }) {
  const pathname = usePathname();

  return (
    <aside
      className="hidden lg:flex fixed left-0 top-0 h-screen w-64 flex-col gap-1 border-r border-border/60 bg-sidebar/40 backdrop-blur-xl px-4 py-6"
      aria-label="Navegacion principal"
    >
      <div className="flex items-center gap-2 px-2 pb-4">
        <div className="grid place-items-center size-9 rounded-xl bg-primary/15 ring-1 ring-primary/30">
          <Sparkles className="size-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-tight">Finanzas</p>
          {nombre ? (
            <p className="text-xs text-muted-foreground leading-tight truncate">{nombre}</p>
          ) : null}
        </div>
      </div>

      <Separator className="my-2 bg-border/60" />

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/15 text-primary ring-1 ring-primary/20"
                  : "text-foreground/80 hover:bg-white/5 hover:text-foreground",
              )}
            >
              <item.icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Separator className="my-3 bg-border/60" />

      <nav className="flex flex-col gap-1">
        {settingsItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-white/5 text-foreground"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
              )}
            >
              <item.icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-3 text-[11px] text-muted-foreground/70">
        v0.1 · Fase 1
      </div>
    </aside>
  );
}
