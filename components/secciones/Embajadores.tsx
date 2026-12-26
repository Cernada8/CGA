import Link from "next/link";
import { AnimarTarjetas } from "@/components/animacion/AnimarTarjetas";
import { Cinta } from "@/components/ui/Cinta";
import { EQUIPACIONES } from "@/lib/equipaciones";
import { ALTO_EMBAJADOR, ANCHO_EMBAJADOR, EMBAJADORES, type FotoEmbajador } from "@/lib/embajadores";

// Móvil: retrato principal al 75 % del ancho y la segunda foto, pegada encima, al 42 %
const SIZES = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 75vw";
const SIZES_SEGUNDA = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 42vw";

/** Orden en móvil (en escritorio, el de lib/embajadores.ts) */
const ORDEN_MOVIL = ["shido-boris-esperanca", "enrique-mourinho", "chamo", "nayanesh-ayman"];

/** Gente que entrena con CGA y la lleva puesta. Retratos grandes, nombre encima y, si tiene equipación propia, el enlace.
 *  Escritorio: fila de 4 retratos; la segunda foto aparece al pasar el ratón.
 *  Móvil: uno por fila, alternando lado, con la segunda foto pegada encima como en un muro (allí no hay ratón). */
export function Embajadores() {
  return (
    <section aria-labelledby="embajadores" className="grano relative border-t border-gris-oscuro bg-negro">
      <div className="mx-auto max-w-7xl px-4 pt-20 pb-20 sm:px-6 lg:py-24">
        <Cinta id="embajadores" entradilla="Entrenan duro y visten CGA, dentro y fuera del tatami.">
          Embajadores
        </Cinta>
        <AnimarTarjetas>
          <ul className="embajadores mt-12 grid grid-cols-1 gap-16 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {EMBAJADORES.map((e) => (
              <li
                key={e.slug}
                // Móvil: su puesto y su lado (alterna: retrato a la izquierda, a la derecha…)
                data-lado-movil={ORDEN_MOVIL.indexOf(e.slug) % 2 ? "derecha" : undefined}
                style={{ "--orden-movil": ORDEN_MOVIL.indexOf(e.slug) } as React.CSSProperties}
              >
                <figure className="embajador">
                  <div data-anim-escala>
                    <Foto foto={e.fotos[0]} />
                    {e.fotos[1] ? <Foto foto={e.fotos[1]} segunda /> : null}
                  </div>
                  <figcaption className="embajador__nombre">{e.nombre}</figcaption>
                </figure>
                {(() => {
                  const suya = EQUIPACIONES.find((q) => q.de === e.nombre);
                  return suya ? (
                    <Link href={`/colaboraciones/${suya.slug}`} className="embajador__enlace">
                      Su equipación: {suya.nombre}
                    </Link>
                  ) : null;
                })()}
              </li>
            ))}
          </ul>
        </AnimarTarjetas>
      </div>
    </section>
  );
}

function Foto({ foto, segunda = false }: { foto: FotoEmbajador; segunda?: boolean }) {
  return (
    // Fotos propias ya optimizadas en dos tamaños
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={foto.rutaPequena}
      srcSet={`${foto.rutaPequena} ${ANCHO_EMBAJADOR / 2}w, ${foto.ruta} ${ANCHO_EMBAJADOR}w`}
      sizes={segunda ? SIZES_SEGUNDA : SIZES}
      width={ANCHO_EMBAJADOR}
      height={ALTO_EMBAJADOR}
      alt={foto.alt}
      loading="lazy"
      decoding="async"
      className={segunda ? "embajador__segunda" : undefined}
    />
  );
}
