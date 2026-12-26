import { preload } from "react-dom";
import Link from "next/link";
import { AnimarPortada } from "@/components/animacion/AnimarPortada";
import { Pieza } from "@/components/coleccion/Pieza";
import { PolvoPortada } from "@/components/portada/PolvoPortada";
import { MarcaTexto } from "@/components/ui/Logo";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import "@/components/coleccion/equipacion.css";

// Portada: una pantalla con el polvo de tatami y el logotipo horizontal en grande.
// - Con una equipación que se puede pedir: el polvo toma su color y la equipación sale de él. En el móvil, logo
//   arriba y equipación debajo; en escritorio (y móvil tumbado), logo a la izquierda y equipación a la derecha.
//   Con la siguiente equipación cambia sola: colores y fotos salen de lib/equipaciones.ts.
// - Sin ninguna: el logo solo, en el centro, sobre el polvo caqui.
// El h1 es el propio logo: su nombre accesible («CGA Training Hard») es lo que leen Google y los lectores.
export function Manifiesto() {
  const equipo = EQUIPACION_DESTACADA?.acento ? EQUIPACION_DESTACADA : null;
  // Imagen fija del polvo (unos KB): se pide desde el principio para que el fondo esté desde el primer pintado
  const variante = equipo ? `-${equipo.slug}` : "";
  preload(`/hero/polvo-movil${variante}.webp`, { as: "image", media: "(max-width: 1023px) and (orientation: portrait)" });
  preload(`/hero/polvo-escritorio${variante}.webp`, { as: "image", media: "(min-width: 1024px), (orientation: landscape)" });
  const logo = (
    <h1 id="manifiesto-titulo" tabIndex={-1} className="portada-logo" data-anim="logo">
      {/* Tres capas: la entrada (h1), el alejamiento al hacer scroll y la inclinación hacia el ratón */}
      <span className="portada-logo__scroll">
        <span className="portada-logo__inclinacion" data-profundidad="1">
          <MarcaTexto variante="horizontal" ancho="fluido" />
        </span>
      </span>
    </h1>
  );
  return (
    <section
      aria-labelledby="manifiesto-titulo"
      data-equipo={equipo?.slug}
      className={`portada grano relative h-svh overflow-hidden ${equipo ? "portada--equipo" : ""}`}
    >
      {/* Fondo vivo (solo cliente, en diferido) */}
      <PolvoPortada />
      <AnimarPortada>
        {equipo ? (
          <>
            {logo}
            <Link href={`/colaboraciones/${equipo.slug}`} className="portada-equipo" data-anim="equipo">
              <span className="portada-equipo__fotos" data-profundidad="1.4">
                {equipo.piezas.map((p) => (
                  <span key={p.slug} className={`portada-equipo__${p.tipo}`}>
                    <Pieza prenda={p} cara="detras" sizes="(min-width: 1024px) 50vw, 115vw" prioridad={p.tipo === "camiseta"} decorativa />
                  </span>
                ))}
              </span>
              <span className="portada-equipo__texto">
                <span>{equipo.nombre}, ya disponible</span>
              </span>
            </Link>
          </>
        ) : (
          <div className="portada-centro">
            {/* Luz de fondo: halo oscuro con un borde de luz caqui que respira, como un rótulo iluminado por detrás */}
            <span className="portada-luz" aria-hidden="true" data-profundidad="-1" />
            {logo}
            {/* Niebla por delante: el polvo pasa por encima de la parte baja del logo (sale del humo) */}
            <span className="portada-niebla" aria-hidden="true" data-profundidad="2" />
          </div>
        )}
      </AnimarPortada>
    </section>
  );
}
