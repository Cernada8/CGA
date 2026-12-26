"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useCapaConAtras } from "@/hooks/useCapaConAtras";

export type FotoLupa = { src: string; alt: string; ancho: number; alto: number };

const AUMENTO = 2.4;

/**
 * Foto a pantalla completa, entera. Un toque (o los botones, o + y −) la aumenta y se recorre deslizando,
 * arrastrando con el ratón o con las flechas. Con varias fotos se pasa de una a otra. «Atrás» y Esc cierran.
 */
export function Lupa({ fotos, inicial = 0, onCerrar }: { fotos: FotoLupa[]; inicial?: number; onCerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(inicial);
  const [aumentada, setAumentada] = useState(false);
  const arrastre = useRef<{ x: number; y: number; sx: number; sy: number; movido: boolean } | null>(null);
  const foto = fotos[i];

  const cerrarDialogo = useCallback(() => dialogo.current?.close(), []);
  const { alAbrir, alCerrar } = useCapaConAtras(cerrarDialogo);
  useEffect(() => {
    const d = dialogo.current;
    const yaBloqueado = document.documentElement.classList.contains("sin-scroll");
    if (d && !d.open) d.showModal();
    document.documentElement.classList.add("sin-scroll");
    alAbrir();
    return () => {
      if (!yaBloqueado) document.documentElement.classList.remove("sin-scroll");
    };
  }, [alAbrir]);

  /** Aumenta dejando en el centro el punto tocado (0–1 dentro de la foto) */
  function alternar(px = 0.5, py = 0.5) {
    const m = marco.current;
    const nueva = !aumentada;
    setAumentada(nueva);
    if (!nueva || !m) return;
    requestAnimationFrame(() => m.scrollTo({ left: m.scrollWidth * px - m.clientWidth / 2, top: m.scrollHeight * py - m.clientHeight / 2, behavior: "instant" }));
  }
  function pasar(sentido: 1 | -1) {
    setAumentada(false);
    setI((v) => (v + sentido + fotos.length) % fotos.length);
  }

  return (
    <dialog
      ref={dialogo}
      className="lupa"
      aria-label="Foto ampliada"
      onClose={() => {
        alCerrar();
        onCerrar();
      }}
      onKeyDown={(e) => {
        if (e.key === "+" || e.key === "-") {
          e.preventDefault();
          if ((e.key === "+") !== aumentada) alternar();
        } else if (!aumentada && fotos.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
          e.preventDefault();
          pasar(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        ref={marco}
        className="lupa__marco"
        data-aumentada={aumentada || undefined}
        tabIndex={aumentada ? 0 : -1}
        role="group"
        aria-label={aumentada ? "Foto aumentada: muévete con las flechas" : undefined}
        onPointerDown={(e) => {
          const m = e.currentTarget;
          arrastre.current = { x: e.clientX, y: e.clientY, sx: m.scrollLeft, sy: m.scrollTop, movido: false };
        }}
        onPointerMove={(e) => {
          const a = arrastre.current;
          if (!a) return;
          if (Math.hypot(e.clientX - a.x, e.clientY - a.y) > 8) a.movido = true;
          if (a.movido && aumentada && e.pointerType === "mouse") e.currentTarget.scrollTo({ left: a.sx - (e.clientX - a.x), top: a.sy - (e.clientY - a.y), behavior: "instant" });
        }}
        onPointerUp={(e) => {
          const a = arrastre.current;
          if (a && !aumentada && fotos.length > 1 && e.pointerType !== "mouse") {
            const dx = e.clientX - a.x;
            if (Math.abs(dx) > 50) pasar(dx < 0 ? 1 : -1);
          }
        }}
        onClick={(e) => {
          const a = arrastre.current;
          arrastre.current = null;
          if (a?.movido) return;
          if (!(e.target instanceof HTMLImageElement)) return void cerrarDialogo();
          const r = e.target.getBoundingClientRect();
          alternar((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- la foto original del cliente, tal cual */}
        <img
          key={foto.src}
          src={foto.src}
          alt={foto.alt}
          width={foto.ancho}
          height={foto.alto}
          draggable={false}
          style={{ "--r": foto.ancho / foto.alto, "--aumento": aumentada ? AUMENTO : 1 } as React.CSSProperties}
        />
      </div>
      <div className="lupa__botones">
        {fotos.length > 1 ? (
          <>
            <button type="button" onClick={() => pasar(-1)} aria-label="Foto anterior">
              <Icono d="M15 5l-7 7 7 7" />
            </button>
            <span aria-live="polite">
              {i + 1} de {fotos.length}
            </span>
            <button type="button" onClick={() => pasar(1)} aria-label="Foto siguiente">
              <Icono d="M9 5l7 7-7 7" />
            </button>
          </>
        ) : null}
        <button type="button" onClick={() => alternar()} aria-label={aumentada ? "Ver entera" : "Aumentar"}>
          <Icono d={aumentada ? "M5 12h14" : "M12 5v14M5 12h14"} />
        </button>
      </div>
      <button type="button" className="lupa__cerrar" onClick={cerrarDialogo} aria-label="Cerrar">
        <Icono d="M6 6l12 12M18 6L6 18" />
      </button>
    </dialog>
  );
}

function Icono({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d={d} />
    </svg>
  );
}

/** Envuelve una foto para poder ampliarla. La foto de dentro se pinta en el servidor, como siempre. */
export function FotoAmpliable({ fotos, indice = 0, className = "", children }: { fotos: FotoLupa[]; indice?: number; className?: string; children: React.ReactNode }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button type="button" className={`ampliable ${className}`} aria-haspopup="dialog" onClick={() => setAbierta(true)}>
        {children}
        <span className="ampliable__pista" aria-hidden="true">
          <Icono d="M12 5v14M5 12h14" />
        </span>
        <span className="sr-only">. Ampliar</span>
      </button>
      {abierta ? <Lupa fotos={fotos} inicial={indice} onCerrar={() => setAbierta(false)} /> : null}
    </>
  );
}
