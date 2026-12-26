"use client";

import { useState } from "react";
import { INSTAGRAM_DM_URL } from "@/lib/marca";

/**
 * Botón de pedir: abre el chat de Instagram y, en el mismo toque, copia el mensaje ya redactado.
 * Es un enlace normal: si el navegador no deja copiar, el chat se abre igual y la nota sigue diciendo qué escribir.
 */
export function PedirPorInstagram({ mensaje, nota, className = "" }: { mensaje: string; nota: React.ReactNode; className?: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <>
      <a
        href={INSTAGRAM_DM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`boton-pedir ${className}`}
        onClick={() => {
          // Sin esperar: el enlace se abre a la vez
          navigator.clipboard?.writeText(mensaje).then(() => setCopiado(true)).catch(() => {});
        }}
      >
        Escríbenos por Instagram
        <span className="sr-only"> (copia el mensaje y se abre en una pestaña nueva)</span>
      </a>
      <p role="status" className="mt-3 text-center text-sm text-blanco/80 lg:text-left lg:text-base">
        {copiado ? "Mensaje copiado. Pégalo en el chat y añade tu talla." : nota}
      </p>
    </>
  );
}
