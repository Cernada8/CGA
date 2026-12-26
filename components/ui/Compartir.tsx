"use client";

import { useState } from "react";
import { medir } from "@/lib/medir";

/** Comparte la página con el menú del móvil (WhatsApp, Instagram…) o, si no lo hay, copia el enlace. */
export function Compartir({ titulo, ruta }: { titulo: string; ruta: string }) {
  const [copiado, setCopiado] = useState(false);

  async function compartir() {
    medir("compartir", "pagina");
    const url = new URL(ruta, location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: titulo, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
        window.setTimeout(() => setCopiado(false), 2500);
      }
    } catch {
      // Cerró el menú de compartir: nada que hacer
    }
  }

  return (
    <>
      <button type="button" className="compartir" onClick={compartir}>
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 15V4M7.5 8L12 3.5 16.5 8M5 13v6.5h14V13" />
        </svg>
        {copiado ? "Enlace copiado" : "Compartir"}
      </button>
      {/* El aviso va fuera del botón: si no, el lector de pantalla se queda sin el nombre del botón */}
      <span role="status" className="sr-only">
        {copiado ? "Enlace copiado" : null}
      </span>
    </>
  );
}
