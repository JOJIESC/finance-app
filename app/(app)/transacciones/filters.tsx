"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X } from "lucide-react";
import type { Categoria, Cuenta } from "@/lib/db-types";

type Props = {
  cuentas: Cuenta[];
  categorias: Categoria[];
};

export function Filtros({ cuentas, categorias }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(sp.toString());
    if (value && value !== "__all") params.set(key, value);
    else params.delete(key);
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`));
  }

  function reset() {
    startTransition(() => router.replace(pathname));
  }

  const hayFiltros = Array.from(sp.keys()).some((k) =>
    ["q", "tipo", "cuenta", "categoria", "desde", "hasta"].includes(k),
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Fila 1: busqueda full-width con boton limpiar */}
      <div className="flex gap-2 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Buscar por comercio..."
            defaultValue={sp.get("q") ?? ""}
            onChange={(e) => setParam("q", e.target.value)}
            disabled={pending}
            className="pl-9"
          />
        </div>
        {hayFiltros ? (
          <Button variant="ghost" size="sm" onClick={reset} disabled={pending}>
            <X className="size-4" />
            Limpiar
          </Button>
        ) : null}
      </div>

      {/* Fila 2: 5 filtros alineados — tipo, cuenta, categoria, desde, hasta */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        <Select
          value={sp.get("tipo") ?? "__all"}
          onValueChange={(v) => setParam("tipo", v)}
          disabled={pending}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">Todos los tipos</SelectItem>
            <SelectItem value="ingreso">Ingresos</SelectItem>
            <SelectItem value="gasto">Gastos</SelectItem>
            <SelectItem value="transferencia">Transferencias</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sp.get("cuenta") ?? "__all"}
          onValueChange={(v) => setParam("cuenta", v)}
          disabled={pending}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Cuenta" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">Todas las cuentas</SelectItem>
            {cuentas.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={sp.get("categoria") ?? "__all"}
          onValueChange={(v) => setParam("categoria", v)}
          disabled={pending}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all">Todas las categorias</SelectItem>
            {categorias.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="date"
          aria-label="Desde"
          placeholder="Desde"
          defaultValue={sp.get("desde") ?? ""}
          onChange={(e) => setParam("desde", e.target.value)}
          disabled={pending}
        />
        <Input
          type="date"
          aria-label="Hasta"
          placeholder="Hasta"
          defaultValue={sp.get("hasta") ?? ""}
          onChange={(e) => setParam("hasta", e.target.value)}
          disabled={pending}
        />
      </div>
    </div>
  );
}
