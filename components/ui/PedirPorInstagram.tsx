"use client";

import { useEffect, useState } from "react";
import { INSTAGRAM_DM_URL } from "@/lib/marca";

type Estado = "listo" | "copiado" | "fallo";

/** Copia un mensaje sin esperar (el enlace al chat se abre a la vez) y dice si se ha podido */
export function useCopiar() {
  const [estado, setEstado] = useState<Estado>("listo");
  useEffect(() => {
    if (estado !== "copiado") return;
    const t = window.setTimeout(() => setEstado("listo"), 6000);
    return () => window.clearTimeout(t);
  }, [estado]);
  const copiar = (mensaje: string) => {
    if (!navigator.clipboard) return setEstado("fallo");
    navigator.clipboard.writeText(mensaje).then(
      () => setEstado("copiado"),
      () => setEstado("fallo"),
    );
  };
  return { estado, copiar };
}

/**
 * Pedir una prenda: el mensaje a la vista y un botón que lo copia y abre el chat (Instagram no deja abrirlo ya
 * escrito). En el móvil el botón va fijo abajo y se retira al llegar a lo que ya no es esta prenda ([data-fin-pedir]).
 */
export function PedirPorInstagram({ mensaje, rotulo = "Pídela por Instagram", ayuda }: { mensaje: string; rotulo?: string; ayuda: React.ReactNode }) {
  const { estado, copiar } = useCopiar();
  const [fuera, setFuera] = useState(false);

  useEffect(() => {
    const fin = document.querySelectorAll("[data-fin-pedir], footer");
    const vistos = new Set<Element>();
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) vistos.add(e.target);
        else vistos.delete(e.target);
      }
      setFuera(vistos.size > 0);
    });
    fin.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="pedir">
      <div className="pedir__barra" data-oculta={fuera || undefined}>
        <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="boton-pedir" onClick={() => copiar(mensaje)}>
          {estado === "copiado" ? "Mensaje copiado: pégalo" : rotulo}
          <span className="sr-only"> (copia el mensaje y abre el chat en una pestaña nueva)</span>
        </a>
      </div>
      <div className="pedir__mensaje">
        <p className="burbuja select-all">{mensaje.trim()} …</p>
        <p role="status" className="mt-3 max-w-md text-blanco/80">
          {estado === "fallo"
            ? "No se ha podido copiar. Selecciona el mensaje de arriba, cópialo y pégalo en el chat."
            : estado === "copiado"
              ? "Mensaje copiado. Pégalo en el chat y añade tu talla."
              : "El botón copia este mensaje y abre el chat: pégalo y añade tu talla."}
        </p>
        <p className="mt-2 max-w-md text-blanco/80">{ayuda}</p>
      </div>
    </div>
  );
}
