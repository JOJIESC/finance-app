"use client";

import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CATEGORIA_ICONOS, NOMBRES_ICONOS, getIcono } from "@/lib/category-icons";

type Props = {
  value: string;
  onChange: (nombre: string) => void;
  color?: string;
};

export function IconPicker({ value, onChange, color }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtrados = query
    ? NOMBRES_ICONOS.filter((n) => n.toLowerCase().includes(query.toLowerCase()))
    : NOMBRES_ICONOS;

  const Selected = getIcono(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button type="button" variant="outline" className="w-full justify-start">
            <Selected className="size-4" style={color ? { color } : undefined} />
            <span className="text-sm">{value || "Selecciona icono"}</span>
          </Button>
        }
      />
      <PopoverContent className="w-72 p-3">
        <Input
          placeholder="Buscar icono..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-2"
        />
        <div className="grid grid-cols-7 gap-1 max-h-60 overflow-y-auto">
          {filtrados.map((nombre) => {
            const Icon = CATEGORIA_ICONOS[nombre];
            const active = nombre === value;
            return (
              <button
                key={nombre}
                type="button"
                title={nombre}
                onClick={() => {
                  onChange(nombre);
                  setOpen(false);
                }}
                className={cn(
                  "grid place-items-center size-9 rounded-md transition-colors",
                  active
                    ? "bg-primary/20 text-primary ring-1 ring-primary/40"
                    : "text-foreground/70 hover:bg-white/5 hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
              </button>
            );
          })}
        </div>
        {filtrados.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">
            Sin resultados para &quot;{query}&quot;
          </p>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
