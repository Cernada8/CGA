"use client";

import { useEffect, useRef } from "react";

/** Lista que en el móvil se desliza de lado: recuerda por dónde ibas al volver de una prenda (en esta pestaña). */
export function FilaDeslizable({ clave, className, children }: { clave: string; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    return recordarScroll(ul, clave);
  }, [clave]);
  return (
    <ul ref={ref} className={className}>
      {children}
    </ul>
  );
}

/** Restaura y va guardando el desplazamiento lateral de un elemento */
export function recordarScroll(el: HTMLElement, clave: string) {
  const id = `cga:fila:${clave}`;
  try {
    const x = Number(sessionStorage.getItem(id));
    if (x > 0) el.scrollLeft = x;
  } catch {
    // sin almacenamiento: empieza por el principio
  }
  let t = 0;
  const guardar = () => {
    window.clearTimeout(t);
    t = window.setTimeout(() => {
      try {
        sessionStorage.setItem(id, String(Math.round(el.scrollLeft)));
      } catch {
        // nada
      }
    }, 120);
  };
  el.addEventListener("scroll", guardar, { passive: true });
  return () => {
    window.clearTimeout(t);
    el.removeEventListener("scroll", guardar);
  };
}
