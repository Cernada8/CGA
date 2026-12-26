import Link from "next/link";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import { Pieza } from "./Pieza";
import "./equipacion.css";

/** La equipación que se puede pedir ahora, abriendo «Lo nuevo». Si no hay ninguna, no sale nada. */
export function AnuncioEquipacion() {
  const e = EQUIPACION_DESTACADA;
  if (!e) return null;
  const [camiseta] = e.piezas;
  return (
    <div className="anuncio-equipacion">
      {/* Decorativas: el nombre y el enlace ya lo dicen, y en su página están descritas una a una */}
      <div className="anuncio-equipacion__fotos" aria-hidden="true">
        <Pieza prenda={camiseta} cara="delante" sizes="(min-width: 1024px) 40vw, 80vw" decorativa />
        <Pieza prenda={camiseta} cara="detras" sizes="(min-width: 1024px) 40vw, 80vw" decorativa />
      </div>
      <div>
        <h3 className="text-[clamp(2.4rem,6vw,4.25rem)] leading-[0.95] font-black [font-stretch:78%]">{e.nombre}</h3>
        <p className="mt-4 max-w-md text-lg text-blanco/85 sm:text-xl">Ya disponible.{e.de ? ` La equipación de ${e.de}.` : null}</p>
        <Link href={`/colaboraciones/${e.slug}`} className="boton-secundario mt-7">
          Ver la equipación
        </Link>
      </div>
    </div>
  );
}
