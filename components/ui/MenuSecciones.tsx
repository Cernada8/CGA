"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCapaConAtras } from "@/hooks/useCapaConAtras";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import { INSTAGRAM_DM_URL } from "@/lib/marca";
import { destinoSeccion, SECCIONES } from "@/lib/secciones";

/** Sección en la que se está: en la portada, la que cruza el centro de la pantalla; fuera, la de la página */
function useSeccionActual() {
  const ruta = usePathname();
  const [visible, setVisible] = useState<string | null>(null);
  useEffect(() => {
    if (ruta !== "/") return;
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          const id = e.target.getAttribute("aria-labelledby");
          if (e.isIntersecting) setVisible(id);
          else setVisible((v) => (v === id ? null : v));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("main > section[aria-labelledby]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [ruta]);
  return { ruta, actual: ruta === "/" ? visible : ruta.startsWith("/colaboraciones") ? "colaboraciones" : null };
}

export function NavEscritorio() {
  const { ruta, actual } = useSeccionActual();
  return (
    <nav aria-label="Secciones" className="hidden lg:block">
      <ul className="nav-cabecera">
        {SECCIONES.map((s) => (
          <li key={s.id}>
            <a href={destinoSeccion(s.id, ruta)} aria-current={actual === s.id ? (ruta === "/" ? "true" : "page") : undefined}>
              {s.nombre}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MenuMovil() {
  const { ruta, actual } = useSeccionActual();
  const dialogo = useRef<HTMLDialogElement>(null);
  const capa = useCapaConAtras(() => dialogo.current?.close());

  function abrir() {
    dialogo.current?.showModal();
    document.documentElement.classList.add("sin-scroll");
    capa.alAbrir();
  }
  function cerrar(navegando = false) {
    capa.alCerrar(navegando);
    dialogo.current?.close();
  }

  return (
    <>
      <button type="button" className="menu-boton lg:hidden" aria-haspopup="dialog" onClick={abrir}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M4 8h16M4 16h16" />
        </svg>
        <span className="sr-only">Menú</span>
      </button>
      <dialog
        ref={dialogo}
        className="menu-movil"
        aria-label="Menú"
        onCancel={() => capa.alCerrar()}
        onClose={() => document.documentElement.classList.remove("sin-scroll")}
        // Tocar en cualquier hueco también cierra
        onClick={(e) => !(e.target as Element).closest("a, button") && cerrar()}
      >
        <div className="menu-movil__panel">
          <button type="button" className="menu-movil__cerrar" onClick={() => cerrar()}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
            <span className="sr-only">Cerrar el menú</span>
          </button>
          <nav aria-label="Secciones">
            <ul className="menu-movil__lista">
              {SECCIONES.map((s) => (
                <li key={s.id}>
                  {/* Dentro de la portada se cierra y baja a la sección; desde otra página se queda puesto hasta que llega */}
                  <a href={destinoSeccion(s.id, ruta)} aria-current={actual === s.id ? "true" : undefined} onClick={() => ruta === "/" && cerrar(true)}>
                    {s.nombre}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-movil__pie">
            {EQUIPACION_DESTACADA ? (
              <Link href={`/colaboraciones/${EQUIPACION_DESTACADA.slug}`} className="boton-secundario" onClick={() => cerrar(true)}>
                {EQUIPACION_DESTACADA.nombre}, ya disponible
              </Link>
            ) : null}
            <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="boton-secundario">
              Escríbenos por Instagram
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
