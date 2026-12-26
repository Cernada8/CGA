"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { eventoDeEnlace, lugarDe, medir } from "@/lib/medir";

/**
 * Apunta una visita por página vista (también al navegar dentro de la web). Sin cookies ni almacenamiento:
 * un aviso de 100 bytes con la ruta y de dónde viene, que se envía sin esperar respuesta (sendBeacon).
 * No cuenta el panel, las rutas de pruebas ni los navegadores automatizados.
 */
export function ContadorVisitas() {
  const ruta = usePathname();
  useEffect(() => {
    if (!ruta || ruta.startsWith("/admin") || ruta.startsWith("/dev") || navigator.webdriver) return;
    const datos = JSON.stringify({ ruta, referente: document.referrer || null });
    try {
      navigator.sendBeacon("/api/visita", new Blob([datos], { type: "application/json" }));
    } catch {
      // sin sendBeacon: no pasa nada, es solo estadística
    }
  }, [ruta]);

  // El objetivo de la web: cuántos van a Instagram, escriben o mandan un correo, y desde dónde.
  // Un solo oyente para todos los enlaces, presentes y futuros.
  useEffect(() => {
    const alPulsar = (e: MouseEvent) => {
      const enlace = (e.target as Element | null)?.closest?.("a[href]");
      const evento = enlace && !location.pathname.startsWith("/admin") ? eventoDeEnlace((enlace as HTMLAnchorElement).href) : null;
      if (enlace && evento) medir(evento, lugarDe(enlace));
    };
    addEventListener("click", alPulsar, { capture: true, passive: true });
    return () => removeEventListener("click", alPulsar, { capture: true });
  }, []);
  return null;
}
