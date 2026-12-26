"use client";

import Image from "next/image";
import { useRef } from "react";
import { useCapaConAtras } from "@/hooks/useCapaConAtras";

// Portada del vídeo de la historia de CGA + reproductor en una ventana modal (<dialog> nativo:
// foco atrapado, Esc para cerrar). El vídeo no descarga nada hasta que se pulsa (preload="none").
// Vídeo de 1024×576 recodificado: WebM 7,9 MB y MP4 9,9 MB (el original pesaba 13 MB).
const DURACION = "1:47";

export function VideoHistoria() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const capa = useCapaConAtras(() => dialogo.current?.close());

  function abrir() {
    dialogo.current?.showModal();
    capa.alAbrir();
    document.documentElement.classList.add("sin-scroll");
    void video.current?.play().catch(() => {});
  }

  function cerrar() {
    dialogo.current?.close();
  }

  function alCerrar() {
    capa.alCerrar();
    video.current?.pause();
    document.documentElement.classList.remove("sin-scroll");
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className="video-portada group w-full text-left"
      >
        <span className="video-portada__marco">
          <Image
            src="/video/historia-portada.webp"
            alt=""
            fill
            sizes="(min-width: 768px) 38vw, 100vw"
            data-anim-escala
            className="object-cover"
          />
        </span>
        <span className="video-portada__texto">
          <span aria-hidden="true" className="video-portada__play">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
            </svg>
          </span>
          <span className="block">
            <span className="block text-[clamp(1.75rem,4vw,3.5rem)] leading-[0.95] font-black [font-stretch:80%]">Caes. Te levantas. Sigues.</span>
            <span className="mt-2 block text-base text-blanco/85 sm:text-lg">Mira la historia de CGA ({DURACION}, con sonido)</span>
          </span>
        </span>
      </button>

      <dialog
        ref={dialogo}
        onClose={alCerrar}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        aria-label="Vídeo: la historia de CGA"
        className="video-modal"
      >
        <div className="relative mx-auto w-[min(92vw,1100px,calc(var(--alto-video)*16/9))]">
          <button
            type="button"
            onClick={cerrar}
            className="absolute -top-14 right-0 inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold text-blanco hover:text-acento"
          >
            Cerrar
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <video
            ref={video}
            controls
            playsInline
            preload="none"
            className="aspect-video w-full bg-negro"
          >
            {/* WebM (VP9) pesa un 20 % menos; Safari antiguo tira del MP4 (H.264) */}
            <source src="/video/historia-cga.webm" type="video/webm" />
            <source src="/video/historia-cga.mp4" type="video/mp4" />
          </video>
        </div>
      </dialog>
    </>
  );
}
