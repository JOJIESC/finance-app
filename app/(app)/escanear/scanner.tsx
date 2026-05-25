"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Camera, Loader2, RotateCcw, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { comprimirImagen } from "@/lib/image-compress";
import { createClient } from "@/utils/supabase/client";
import { formatMoneda } from "@/lib/formato";
import type { Categoria, Cuenta } from "@/lib/db-types";
import type { TicketParsed } from "@/lib/ticket-schema";
import {
  crearDesdeTicketAction,
  procesarTicketAction,
  type CrearDesdeTicketState,
} from "./actions";

type Props = {
  userId: string;
  cuentas: Cuenta[];
  categorias: Categoria[];
};

type Etapa = "captura" | "preview" | "procesando" | "revision";

export function Scanner({ userId, cuentas, categorias }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [etapa, setEtapa] = useState<Etapa>("captura");
  const [imagenUrl, setImagenUrl] = useState<string | null>(null);
  const [imagenBlob, setImagenBlob] = useState<Blob | null>(null);
  const [parsed, setParsed] = useState<TicketParsed | null>(null);
  const [ticketPath, setTicketPath] = useState<string | null>(null);
  const [sugerencia, setSugerencia] = useState<string | null>(null);
  const [errorOCR, setErrorOCR] = useState<string | null>(null);

  const [procesando, startProcesar] = useTransition();

  const [crearState, crearAction, creando] = useActionState<CrearDesdeTicketState, FormData>(
    crearDesdeTicketAction,
    undefined,
  );

  useEffect(() => {
    if (crearState && "ok" in crearState && crearState.ok) {
      toast.success("Transaccion creada desde el ticket");
      reset();
    }
  }, [crearState]);

  function reset() {
    if (imagenUrl) URL.revokeObjectURL(imagenUrl);
    setImagenUrl(null);
    setImagenBlob(null);
    setParsed(null);
    setTicketPath(null);
    setSugerencia(null);
    setErrorOCR(null);
    setEtapa("captura");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const blob = await comprimirImagen(file);
      if (imagenUrl) URL.revokeObjectURL(imagenUrl);
      setImagenBlob(blob);
      setImagenUrl(URL.createObjectURL(blob));
      setEtapa("preview");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo procesar la imagen");
    }
  }

  async function procesar() {
    if (!imagenBlob) return;
    setEtapa("procesando");
    setErrorOCR(null);

    const supabase = createClient();
    const filename = `${crypto.randomUUID()}.jpg`;
    const path = `${userId}/${filename}`;

    const { error: upErr } = await supabase.storage
      .from("tickets")
      .upload(path, imagenBlob, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (upErr) {
      setErrorOCR(`Error al subir: ${upErr.message}`);
      setEtapa("preview");
      return;
    }

    startProcesar(async () => {
      const r = await procesarTicketAction(path);
      if ("error" in r) {
        setErrorOCR(r.error);
        setEtapa("preview");
        // limpiar el archivo subido si fallo
        await supabase.storage.from("tickets").remove([path]);
        return;
      }
      setParsed(r.parsed);
      setTicketPath(r.ticket_path);
      setSugerencia(r.sugerencia_categoria_id);
      setEtapa("revision");
    });
  }

  // ─── RENDER ────────────────────────────────────────────────────────────────

  if (etapa === "captura") {
    return (
      <Card className="p-6 flex flex-col items-center gap-4 text-center">
        <div className="grid place-items-center size-16 rounded-full bg-primary/15 text-primary">
          <Camera className="size-8" />
        </div>
        <div>
          <CardTitle className="text-base">Escanea tu ticket</CardTitle>
          <CardDescription className="mt-1">
            Toma una foto clara y bien iluminada. Te sugerimos categoria
            automaticamente.
          </CardDescription>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={onPickFile}
        />

        <div className="flex flex-col gap-2 w-full max-w-xs">
          <Button onClick={() => inputRef.current?.click()} className="w-full">
            <Camera className="size-4" />
            Tomar foto
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (inputRef.current) {
                inputRef.current.removeAttribute("capture");
                inputRef.current.click();
                // restaurar capture para el proximo
                setTimeout(() => inputRef.current?.setAttribute("capture", "environment"), 100);
              }
            }}
            className="w-full"
          >
            <Upload className="size-4" />
            Subir desde galeria
          </Button>
        </div>

        {cuentas.length === 0 ? (
          <Alert>
            <AlertDescription className="text-xs">
              Para guardar la transaccion necesitas al menos una cuenta. Crea una en{" "}
              <a href="/cuentas" className="text-primary underline">Cuentas</a>.
            </AlertDescription>
          </Alert>
        ) : null}
      </Card>
    );
  }

  if (etapa === "preview" || etapa === "procesando") {
    return (
      <Card className="p-4">
        <div className="relative w-full aspect-[3/4] max-h-[60vh] rounded-lg overflow-hidden bg-black/40 mb-4">
          {imagenUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagenUrl}
              alt="Preview del ticket"
              className="absolute inset-0 w-full h-full object-contain"
            />
          ) : null}
          {etapa === "procesando" ? (
            <div className="absolute inset-0 bg-background/60 backdrop-blur-sm grid place-items-center">
              <div className="flex flex-col items-center gap-2 text-sm">
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="font-medium">Procesando con Gemini...</p>
                <p className="text-xs text-muted-foreground">Esto toma 3-8 segundos</p>
              </div>
            </div>
          ) : null}
        </div>

        {errorOCR ? (
          <Alert variant="destructive" className="mb-3">
            <AlertDescription>{errorOCR}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={reset} disabled={etapa === "procesando"}>
            <RotateCcw className="size-4" />
            Otra foto
          </Button>
          <Button onClick={procesar} disabled={etapa === "procesando" || !imagenBlob}>
            {etapa === "procesando" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {etapa === "procesando" ? "Procesando..." : "Procesar ticket"}
          </Button>
        </div>
      </Card>
    );
  }

  // etapa === "revision"
  if (!parsed || !ticketPath) return null;

  const confianzaBaja = parsed.confianza < 0.5;
  const cuentasActivas = cuentas.filter((c) => !c.archivada);
  const categoriasGasto = categorias.filter((c) => c.tipo === "gasto");

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-4">
        <div className="flex items-center gap-2">
          <CardTitle className="text-base">Revisa la informacion</CardTitle>
          <Badge variant={confianzaBaja ? "destructive" : "outline"} className="text-[10px]">
            Confianza {Math.round(parsed.confianza * 100)}%
          </Badge>
        </div>
        <CardDescription>
          Edita lo que necesites antes de guardar. Si algo se ve mal, vuelve a tomar la foto.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <form action={crearAction} className="flex flex-col gap-4">
          <input type="hidden" name="ticket_path" value={ticketPath} />
          <input
            type="hidden"
            name="metadata"
            value={JSON.stringify({
              ocr: {
                comercio: parsed.comercio,
                fecha: parsed.fecha,
                hora: parsed.hora,
                subtotal: parsed.subtotal,
                iva: parsed.iva,
                items: parsed.items,
                metodo_pago: parsed.metodo_pago,
                confianza: parsed.confianza,
              },
            })}
          />
          <input type="hidden" name="moneda" value={parsed.moneda} />

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="monto">Monto total</Label>
              <Input
                id="monto"
                name="monto"
                type="number"
                step="0.01"
                min="0.01"
                defaultValue={parsed.monto_total ?? ""}
                required
                className="tabular text-lg"
              />
              {parsed.monto_total ? (
                <span className="text-xs text-muted-foreground">
                  OCR: {formatMoneda(parsed.monto_total, parsed.moneda)}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fecha">Fecha</Label>
              <Input
                id="fecha"
                name="fecha"
                type="date"
                defaultValue={parsed.fecha ?? ""}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="comercio">Comercio</Label>
            <Input
              id="comercio"
              name="comercio"
              type="text"
              defaultValue={parsed.comercio ?? ""}
              placeholder="Nombre del establecimiento"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cuenta_id">Cuenta de pago</Label>
              <Select
                name="cuenta_id"
                defaultValue={cuentasActivas[0]?.id ?? ""}
                disabled={cuentasActivas.length === 0}
              >
                <SelectTrigger id="cuenta_id">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cuentasActivas.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="categoria_id">
                Categoria
                {sugerencia ? (
                  <Badge variant="outline" className="ml-2 text-[10px]">Sugerida</Badge>
                ) : null}
              </Label>
              <Select
                name="categoria_id"
                defaultValue={sugerencia ?? "__none"}
              >
                <SelectTrigger id="categoria_id">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none">Sin categoria</SelectItem>
                  {categoriasGasto.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="descripcion">Notas</Label>
            <Input
              id="descripcion"
              name="descripcion"
              type="text"
              placeholder="Detalle adicional (opcional)"
              maxLength={500}
              defaultValue={
                parsed.items.length > 0
                  ? `${parsed.items.length} item${parsed.items.length === 1 ? "" : "s"}`
                  : ""
              }
            />
          </div>

          {parsed.items.length > 0 ? (
            <details className="text-xs">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                Ver {parsed.items.length} item{parsed.items.length === 1 ? "" : "s"} detectado{parsed.items.length === 1 ? "" : "s"}
              </summary>
              <ul className="mt-2 space-y-1 pl-2">
                {parsed.items.map((it, i) => (
                  <li key={i} className="flex justify-between gap-2 text-muted-foreground">
                    <span className="truncate">
                      {it.cantidad ? `${it.cantidad}x ` : ""}{it.descripcion}
                    </span>
                    {it.subtotal != null ? (
                      <span className="tabular shrink-0">
                        {formatMoneda(it.subtotal, parsed.moneda)}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {crearState && "error" in crearState ? (
            <Alert variant="destructive">
              <AlertDescription>{crearState.error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={reset} disabled={creando}>
              <RotateCcw className="size-4" />
              Otra foto
            </Button>
            <Button type="submit" disabled={creando || cuentasActivas.length === 0}>
              {creando ? <Loader2 className="size-4 animate-spin" /> : null}
              {creando ? "Guardando..." : "Guardar transaccion"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
