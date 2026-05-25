"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/auth/actions";

export function UserMenu({ email, nombre }: { email: string; nombre?: string | null }) {
  const inicial = (nombre || email).trim().charAt(0).toUpperCase();
  const display = nombre || email.split("@")[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Menu de usuario"
            className="grid place-items-center size-9 rounded-full bg-white/5 hover:bg-white/10 ring-1 ring-border transition-colors"
          />
        }
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary/20 text-primary text-sm font-semibold">
            {inicial}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-56">
        <div className="flex flex-col px-2 py-1.5">
          <span className="text-sm font-medium leading-tight">{display}</span>
          <span className="text-xs text-muted-foreground leading-tight truncate">
            {email}
          </span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => logoutAction()} className="cursor-pointer">
          <LogOut className="size-4 mr-2" />
          Cerrar sesion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
