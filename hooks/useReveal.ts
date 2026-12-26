"use client";

import type { RefObject } from "react";
import { CURVA, DURACION } from "@/lib/motion";
import { useAnimacion } from "./useAnimacion";

/** Un bloque con foto se asienta (escala → 1) al entrar en pantalla, una sola vez. Nunca se oculta nada. */
export function useReveal(scope: RefObject<HTMLElement | null>, { escala = 1.04 }: { escala?: number } = {}) {
  useAnimacion(scope, ({ gsap }, { reducido, movil }, raiz) => {
    const interior = raiz.querySelector<HTMLElement>("[data-anim-escala]");
    if (reducido || movil || !interior || raiz.getBoundingClientRect().top < innerHeight) return;
    gsap.from(interior, { scale: escala, duration: DURACION.lenta, ease: CURVA.entrada, clearProps: "transform", scrollTrigger: { trigger: raiz, start: "top 90%", once: true } });
  });
}
