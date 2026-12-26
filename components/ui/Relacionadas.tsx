import Link from "next/link";
import { FotoPrenda } from "@/components/ui/FotoPrenda";
import { grupoDe } from "@/lib/categorias";
import type { Producto } from "@/lib/drops";

const MAXIMO = 4;

/**
 * Prendas de «Lo nuevo» para seguir mirando: primero las de la misma familia y, si faltan, el resto.
 * En una prenda agotada es la salida natural: lo que sí hay. Fotos enteras, todas a la misma altura.
 */
export function Relacionadas({ producto, disponibles, agotada }: { producto: Producto; disponibles: Producto[]; agotada: boolean }) {
  const otras = disponibles.filter((p) => p.slug !== producto.slug && p.imagenes[0]?.ruta);
  const familia = grupoDe(producto).id;
  const elegidas = [...otras.filter((p) => grupoDe(p).id === familia), ...otras.filter((p) => grupoDe(p).id !== familia)].slice(0, MAXIMO);
  if (elegidas.length === 0) return null;
  return (
    <section aria-labelledby="relacionadas" className="mt-16 border-t border-gris-oscuro lg:mt-24">
      <div className="mx-auto max-w-7xl py-14 lg:px-6 lg:py-20">
        <h2 id="relacionadas" className="px-4 text-3xl font-black [font-stretch:80%] sm:px-6 sm:text-4xl lg:px-0">
          {agotada ? "Lo que sí hay" : "Sigue mirando"}
        </h2>
        <ul className="relacionadas">
          {elegidas.map((p) => {
            const foto = p.imagenes[0];
            const r = (foto.ancho ?? 1) / (foto.alto ?? 1);
            return (
              <li key={p.slug} style={{ "--r": r } as React.CSSProperties}>
                <Link href={`/prenda/${p.slug}`} className="relacionada">
                  <FotoPrenda imagen={foto} alt={p.nombre ?? "Prenda"} sizes="(min-width: 1024px) 24vw, 60vw" />
                  <span className="relacionada__nombre">{p.nombre ?? "Prenda de CGA"}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
