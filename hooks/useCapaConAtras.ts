"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

/**
 * «Atrás» cierra la capa abierta (menú, foto ampliada, vídeo, prenda) en vez de salir de la página.
 * Al abrir se añade una entrada al historial con la misma URL; al cerrar a mano, se retira.
 */
export function useCapaConAtras(cerrar: () => void) {
  const abierta = useRef(false);
  const alVolver = useRef(cerrar);
  useEffect(() => {
    alVolver.current = cerrar;
  });

  const escuchar = useCallback(() => {
    if (!abierta.current) return;
    abierta.current = false;
    alVolver.current();
  }, []);
  useEffect(() => {
    addEventListener("popstate", escuchar);
    return () => removeEventListener("popstate", escuchar);
  }, [escuchar]);

  const alAbrir = useCallback(() => {
    if (abierta.current) return;
    abierta.current = true;
    history.pushState(null, "", location.href);
  }, []);
  /** `navegando`: se cierra porque se ha pulsado un enlace; el historial lo mueve la navegación */
  const alCerrar = useCallback((navegando = false) => {
    if (!abierta.current) return;
    abierta.current = false;
    if (!navegando) history.back();
  }, []);
  // Siempre el mismo objeto: va en dependencias de efectos
  return useMemo(() => ({ alAbrir, alCerrar }), [alAbrir, alCerrar]);
}
