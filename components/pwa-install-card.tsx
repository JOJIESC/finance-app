"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Share, Smartphone } from "lucide-react";

type Plataforma = "ios" | "android" | "desktop" | "unknown";

function detectarPlataforma(): Plataforma {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "desktop";
}

function esStandalone(): boolean {
  if (typeof window === "undefined") return false;
  // iOS expone navigator.standalone, otros usan media query
  // @ts-expect-error -- navigator.standalone es iOS-only y no esta tipado
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

export function PwaInstallCard() {
  const [mounted, setMounted] = useState(false);
  const [plataforma, setPlataforma] = useState<Plataforma>("unknown");
  const [instalada, setInstalada] = useState(false);

  useEffect(() => {
    setMounted(true);
    setPlataforma(detectarPlataforma());
    setInstalada(esStandalone());
  }, []);

  if (!mounted) return null;

  if (instalada) {
    return (
      <Card className="p-5">
        <CardHeader className="p-0">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckCircle2 className="size-4 text-[color:var(--income)]" />
            App instalada
          </CardTitle>
          <CardDescription>
            Estas usando Finanzas como app instalada en tu dispositivo. Vas a recibir actualizaciones automaticas cuando deployemos cambios.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <CardHeader className="p-0 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <CardTitle className="text-base flex items-center gap-2">
            <Smartphone className="size-4 text-primary" />
            Instala en tu telefono
          </CardTitle>
          <Badge variant="outline" className="text-[10px]">PWA</Badge>
        </div>
        <CardDescription>
          Agrega Finanzas a tu pantalla de inicio para abrirla como app — icono propio, sin barra de Safari/Chrome, splash screen al arrancar.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {plataforma === "ios" ? <InstruccionesIOS /> : null}
        {plataforma === "android" ? <InstruccionesAndroid /> : null}
        {(plataforma === "desktop" || plataforma === "unknown") ? <InstruccionesDesktop /> : null}
      </CardContent>
    </Card>
  );
}

function Paso({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 items-start">
      <span className="grid place-items-center size-6 shrink-0 rounded-full bg-primary/15 text-primary text-xs font-semibold ring-1 ring-primary/30">
        {n}
      </span>
      <span className="text-sm pt-0.5">{children}</span>
    </li>
  );
}

function InstruccionesIOS() {
  return (
    <ol className="flex flex-col gap-3">
      <Paso n={1}>Abre esta misma pagina en <strong>Safari</strong> en tu iPhone (no funciona en Chrome).</Paso>
      <Paso n={2}>
        Toca el boton <Share className="inline size-3.5 align-text-bottom" /> <strong>Compartir</strong> en la barra inferior.
      </Paso>
      <Paso n={3}>Desplazate y elige <strong>&quot;Agregar a la pantalla de inicio&quot;</strong>.</Paso>
      <Paso n={4}>Confirma el nombre &quot;Finanzas&quot; y toca <strong>Agregar</strong>.</Paso>
      <Paso n={5}>Listo. Sale a la pantalla de inicio y abre la app desde el nuevo icono.</Paso>
    </ol>
  );
}

function InstruccionesAndroid() {
  return (
    <ol className="flex flex-col gap-3">
      <Paso n={1}>Abre esta pagina en <strong>Chrome</strong> en tu Android.</Paso>
      <Paso n={2}>Toca el menu de 3 puntos arriba a la derecha.</Paso>
      <Paso n={3}>Elige <strong>&quot;Agregar a pantalla de inicio&quot;</strong> o <strong>&quot;Instalar app&quot;</strong>.</Paso>
      <Paso n={4}>Confirma y la app aparece como icono nativo.</Paso>
    </ol>
  );
}

function InstruccionesDesktop() {
  return (
    <ol className="flex flex-col gap-3">
      <Paso n={1}>En Chrome/Edge ve a la barra de direcciones y busca el icono <strong>Instalar</strong> (a la derecha del URL).</Paso>
      <Paso n={2}>Click &quot;Instalar Finanzas&quot;. La app aparece como ventana propia en tu sistema.</Paso>
      <p className="text-xs text-muted-foreground pl-9">
        Tip: para mejor experiencia movil, abre esta URL en tu iPhone o Android y sigue ahi las instrucciones.
      </p>
    </ol>
  );
}
