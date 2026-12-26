"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { medir, type Evento } from "@/lib/medir";
import { CLAVE_PASO, CLAVE_PUERTA, EVENTO_PUERTA_ABIERTA } from "@/lib/puerta";

// Las pruebas (y GSAP) solo se descargan si la puerta está cerrada: nunca entran en el JS inicial.
const cargarJuego = () => import("./PuertaJuego").then((m) => m.PuertaJuego);
const PuertaJuego = dynamic(cargarJuego, {
  ssr: false,
  loading: () => <p className="puerta__cargando text-gris">Preparando el tatami…</p>,
});

const EVENTO_PRUEBA: Evento[] = ["puerta-constancia", "puerta-ganas", "puerta-actitud"];

/** Pruebas superadas en otra visita (0 si no hay nada guardado o el dato no vale) */
function pasoGuardado() {
  try {
    const n = Number(localStorage.getItem(CLAVE_PASO));
    return n === 1 || n === 2 ? n : 0;
  } catch {
    return 0;
  }
}

/** La sección o prenda del enlace con el que se llegó (/#lo-nuevo), si existe dentro de la portada */
function destinoDelEnlace() {
  // Los id de la portada no llevan tildes ni espacios: no hace falta decodificar
  const el = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
  return el?.closest("main") ? el : null;
}

const FONDO = "body > header, body > main, body > footer";

function fijarFase(fase: "intro" | "juego" | "revelando") {
  document.getElementById("puerta")?.setAttribute("data-fase", fase);
}

/** Marca en la barra las letras superadas (C, G, A) y la prueba en curso. */
function pintarLetras(superadas: number) {
  document.querySelectorAll<HTMLElement>("#puerta [data-letra]").forEach((li) => {
    const i = Number(li.dataset.letra);
    li.dataset.estado = i < superadas ? "superada" : i === superadas ? "actual" : "pendiente";
    const texto = li.querySelector("[data-letra-estado]");
    if (texto) texto.textContent = i < superadas ? "superada" : "pendiente";
  });
}

/** Botón «Empezar» y control de la puerta: foco, inert del fondo, secuencia de pruebas y apertura. */
export function PuertaControl() {
  const [destino, setDestino] = useState<HTMLElement | null>(null);
  const [paso, setPaso] = useState(0);
  const superadas = useRef(0);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    // Sin html.con-puerta el CSS la mantiene oculta (display: none) y no se hace nada más
    if (!html.classList.contains("con-puerta")) return;
    html.dataset.puerta = "montada";
    const fondo = document.querySelectorAll<HTMLElement>(FONDO);
    fondo.forEach((el) => (el.inert = true));
    // Con el dedo no se pinta el anillo de foco; al pulsar una tecla vuelve
    const conTeclado = () => delete html.dataset.tactil;
    if (matchMedia("(pointer: coarse)").matches) html.dataset.tactil = "";
    window.addEventListener("keydown", conTeclado, { once: true });
    boton.current?.focus({ preventScroll: true });
    medir("puerta-vista", "puerta");
    superadas.current = pasoGuardado();
    if (superadas.current > 0) {
      pintarLetras(superadas.current);
       
      setPaso(superadas.current);
    }
    // Precarga de las pruebas en cuanto el navegador esté libre: al pulsar «Empezar» ya están
    const ric = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    ric(() => {
      void cargarJuego();
      void import("@/lib/gsap-cliente").then((m) => m.cargarMotor());
    });
    return () => {
      window.removeEventListener("keydown", conTeclado);
      delete html.dataset.tactil;
      fondo.forEach((el) => (el.inert = false));
    };
  }, []);

  function empezar() {
    fijarFase("juego");
    pintarLetras(superadas.current);
    medir("puerta-empieza", "puerta");
    setDestino(document.getElementById("puerta-juego"));
  }

  function superar() {
    medir(EVENTO_PRUEBA[superadas.current], "puerta");
    superadas.current += 1;
    pintarLetras(superadas.current);
    try {
      localStorage.setItem(CLAVE_PASO, String(superadas.current));
    } catch {
      // sin almacenamiento, la próxima vez se empieza de cero
    }
  }

  function abrir() {
    const html = document.documentElement;
    try {
      localStorage.setItem(CLAVE_PUERTA, "1");
      localStorage.removeItem(CLAVE_PASO);
    } catch {
      // Sin almacenamiento la puerta volvería a salir en la próxima visita; no es grave
    }
    document.querySelectorAll<HTMLElement>(FONDO).forEach((el) => (el.inert = false));
    window.scrollTo(0, 0);
    html.classList.remove("con-puerta");
    delete html.dataset.puerta;
    delete html.dataset.tactil;
    setDestino(null);
    medir("puerta-entra", "puerta");
    window.dispatchEvent(new Event(EVENTO_PUERTA_ABIERTA));
    // Red de seguridad: si la animación de la portada no llega, que no se quede nada oculto
    window.setTimeout(() => html.classList.remove("anim"), 2500);
    // Quien llegó con un enlace a una sección o a una prenda aterriza ahí, no al principio
    const destino = destinoDelEnlace();
    if (destino) {
      destino.scrollIntoView({ block: "start" });
      if (destino.tabIndex < 0) destino.setAttribute("tabindex", "-1");
      destino.focus({ preventScroll: true });
    } else {
      document.getElementById("manifiesto-titulo")?.focus({ preventScroll: true });
    }
  }

  return (
    <>
      <button ref={boton} type="button" className="boton-puerta mt-8" onClick={empezar}>
        {paso > 0 ? "Seguir donde lo dejaste" : "Empezar"}
      </button>
      {destino
        ? createPortal(
            <PuertaJuego
              inicial={paso}
              alSuperar={superar}
              alRevelar={() => fijarFase("revelando")}
              alTerminar={abrir}
            />,
            destino,
          )
        : null}
    </>
  );
}
