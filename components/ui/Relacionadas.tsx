import Link from "next/link";
import { Pieza } from "@/components/coleccion/Pieza";
import { FotoPrenda } from "@/components/ui/FotoPrenda";
import { grupoDe } from "@/lib/categorias";
import type { Producto } from "@/lib/drops";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import "@/components/coleccion/equipacion.css";

const MAXIMO = 4;

/**
 * Para seguir mirando: primero lo más parecido (misma categoría, luego misma familia, luego el resto) y, al
 * final, la equipación que se puede pedir. En una prenda agotada es la salida natural: lo que sí hay.
 * Fotos enteras, todas a la misma altura.
 */
export function Relacionadas({ producto, disponibles, agotada, excluir = [] }: { producto: Producto; disponibles: Producto[]; agotada: boolean; excluir?: (string | undefined)[] }) {
  const familia = grupoDe(producto).id;
  const cercania = (p: Producto) => (p.categoria === producto.categoria ? 0 : grupoDe(p).id === familia ? 1 : 2);
  const elegidas = disponibles
    .filter((p) => p.slug !== producto.slug && !excluir.includes(p.slug) && p.imagenes[0]?.ruta)
    .map((p, i) => ({ p, i }))
    .sort((a, b) => cercania(a.p) - cercania(b.p) || a.i - b.i)
    .map(({ p }) => p)
    .slice(0, EQUIPACION_DESTACADA ? MAXIMO - 1 : MAXIMO);
  if (elegidas.length === 0) return null;
  const e = EQUIPACION_DESTACADA;
  const caja = e?.piezas[0].caja;
  return (
    <section aria-labelledby="relacionadas" data-fin-pedir className="mt-14 border-t border-gris-oscuro lg:mt-20">
      <div className="mx-auto max-w-7xl py-12 lg:px-6 lg:py-16">
        <h2 id="relacionadas" className="titulo-seccion px-4 sm:px-6 lg:px-0">
          {agotada ? "Lo que sí hay" : "Sigue mirando"}
        </h2>
        <ul className="relacionadas">
          {elegidas.map((p) => {
            const foto = p.imagenes[0];
            return (
              <li key={p.slug} style={{ "--r": (foto.ancho ?? 1) / (foto.alto ?? 1) } as React.CSSProperties}>
                <Link href={`/prenda/${p.slug}`} className="relacionada">
                  {/* Decorativa: el nombre del enlace es el de la prenda, sin leer antes la descripción de la foto */}
                  <FotoPrenda imagen={{ ...foto, alt: "" }} alt="" sizes="(min-width: 1024px) 28vw, 70vw" />
                  <span className="relacionada__nombre">{p.nombre ?? "Prenda de CGA"}</span>
                </Link>
              </li>
            );
          })}
          {e && caja ? (
            <li style={{ "--r": (caja[2] - caja[0]) / (caja[3] - caja[1]) } as React.CSSProperties}>
              <Link href={`/colaboraciones/${e.slug}`} className="relacionada">
                <Pieza prenda={e.piezas[0]} cara="detras" sizes="(min-width: 1024px) 45vw, 100vw" decorativa />
                <span className="relacionada__nombre">Equipación {e.nombre}</span>
              </Link>
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
