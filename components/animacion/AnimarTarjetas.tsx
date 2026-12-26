"use client";

import { useRef } from "react";
import { useAnimacion } from "@/hooks/useAnimacion";
import { CURVA, DURACION } from "@/lib/motion";

/**
 * Las fotos se asientan (escala 1,04 → 1) al entrar en pantalla, una vez. Nada se oculta: antes las fichas
 * esperaban invisibles al scroll y dejaban huecos negros, y al volver atrás se repetía el fundido.
 */
export function AnimarTarjetas({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useAnimacion(ref, ({ gsap, ScrollTrigger }, { reducido, movil }, raiz) => {
    if (reducido || movil) return;
    // Solo lo que todavía está por debajo de la pantalla: lo que ya se ve no se toca
    const fotos = gsap.utils.toArray<HTMLElement>("[data-anim-escala]", raiz).filter((f) => f.getBoundingClientRect().top > innerHeight);
    if (!fotos.length) return;
    gsap.set(fotos, { scale: 1.04 });
    ScrollTrigger.batch(fotos, {
      start: "top 95%",
      once: true,
      onEnter: (lote) => gsap.to(lote, { scale: 1, duration: DURACION.lenta, ease: CURVA.entrada, clearProps: "transform" }),
    });
  });
  return <div ref={ref}>{children}</div>;
}
