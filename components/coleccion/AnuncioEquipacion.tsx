import Link from "next/link";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import { Pieza } from "./Pieza";
import "./equipacion.css";

/** La equipación que se puede pedir ahora, abriendo «Lo nuevo». Si no hay ninguna, no sale nada. */
export function AnuncioEquipacion() {
  const e = EQUIPACION_DESTACADA;
  if (!e) return null;
  const [camiseta, short] = e.piezas;
  return (
    <div className="anuncio-equipacion" style={e.acento ? ({ "--cga-acento": e.acento.acento, "--cga-texto-sobre-acento": e.acento.textoSobreAcento } as React.CSSProperties) : undefined}>
      {/* Las fotos llevan al mismo sitio que el botón; para el teclado y los lectores ya está el botón */}
      <Link href={`/colaboraciones/${e.slug}`} tabIndex={-1} aria-hidden="true" className="anuncio-equipacion__fotos">
        {e.version ? <span className="equipacion__version">{e.version}</span> : null}
        <Pieza prenda={camiseta} cara="delante" sizes="(min-width: 1024px) 40vw, 85vw" decorativa />
        <Pieza prenda={camiseta} cara="detras" sizes="(min-width: 1024px) 40vw, 85vw" decorativa />
        <Pieza prenda={short} cara="delante" sizes="(min-width: 1024px) 40vw, 85vw" decorativa />
      </Link>
      <div>
        <p className="font-bold text-acento">Ya disponible</p>
        <h3 className="mt-1 text-[clamp(2.4rem,6vw,4.25rem)] leading-[0.95] font-black [font-stretch:80%]">{e.nombre}</h3>
        <p className="mt-4 max-w-md text-lg text-blanco/85">Rashguard y short.{e.de ? ` La equipación de ${e.de}.` : null}</p>
        <Link href={`/colaboraciones/${e.slug}`} className="boton-pedir mt-6">
          Ver la equipación
        </Link>
      </div>
    </div>
  );
}
