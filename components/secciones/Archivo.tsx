import Link from "next/link";
import { Cinta } from "@/components/ui/Cinta";
import { FotoPrenda } from "@/components/ui/FotoPrenda";
import { FilaDeslizable } from "@/components/ui/FilaDeslizable";
import { COMPACTAS, filasJustificadas, proporcionFoto } from "@/components/ui/GruposPrendas";
import { agrupar } from "@/lib/categorias";
import type { PrendaAgotada } from "@/lib/drops";

/**
 * Prendas que ya no hay: un archivo compacto, siempre más pequeño que «Lo nuevo». Todas seguidas (ordenadas por
 * familias, sin títulos) en filas justificadas; en el móvil, una sola fila que se desliza.
 */
export function Archivo({ prendas }: { prendas: PrendaAgotada[] }) {
  const items = agrupar(prendas, (p) => p.producto).flatMap((g) => g.items);
  const filas = filasJustificadas(items.map((i) => i.producto), COMPACTAS);
  return (
    <section aria-labelledby="ya-no-hay" className="border-t border-gris-oscuro bg-negro">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <Cinta id="ya-no-hay" entradilla="Lo que salió y no vuelve. Quien lo tiene, lo tiene.">
          Ya no hay
        </Cinta>
        <FilaDeslizable clave="ya-no-hay" className="grupo-prendas__rejilla grupo-prendas__rejilla--carril grupo-prendas__rejilla--compacta">
          {items.map(({ producto }) => (
            <li key={producto.id} id={producto.slug} style={{ ...proporcionFoto(producto), ...filas.get(producto.id) }} className="scroll-mt-24">
              <article className="ficha ficha--agotada">
                <Link href={`/prenda/${producto.slug}`} tabIndex={-1} aria-hidden="true" className="ficha__foto-enlace ficha__foto relative">
                  <FotoPrenda
                    imagen={producto.imagenes[0]}
                    alt={producto.nombre ?? "Prenda de CGA que ya no está disponible"}
                    sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 70vw"
                  />
                  <span className="sello-agotado">Agotado</span>
                </Link>
                <h3 className="ficha__nombre mt-3 leading-snug font-bold [font-stretch:90%]">
                  <Link href={`/prenda/${producto.slug}`} className="ficha__enlace">
                    {producto.nombre ?? <span className="pendiente">[NOMBRE PRENDA]</span>}
                  </Link>
                </h3>
              </article>
            </li>
          ))}
        </FilaDeslizable>
      </div>
    </section>
  );
}
