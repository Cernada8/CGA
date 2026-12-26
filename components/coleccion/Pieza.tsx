import Image from "next/image";
import { ALTO_IMAGEN, ANCHO_IMAGEN, type PrendaColeccion } from "@/lib/coleccion";

/**
 * Una cara de una prenda, entera y sin retocar: solo se descuenta el margen transparente de la imagen.
 * El ancho va en proporción a la caja (--ancho-pieza), así rashguard y short se ven a su tamaño real entre sí.
 */
export function Pieza({
  prenda,
  cara,
  sizes,
  decorativa = false,
  prioridad = false,
}: {
  prenda: PrendaColeccion;
  cara: "delante" | "detras";
  sizes: string;
  decorativa?: boolean;
  prioridad?: boolean;
}) {
  const [x0, y0, x1, y1] = prenda.caja;
  const [ancho, alto] = [x1 - x0, y1 - y0];
  return (
    <span className="pieza" style={{ "--ancho-pieza": ancho, aspectRatio: `${ancho} / ${alto}` } as React.CSSProperties}>
      <Image
        src={prenda[cara].src}
        alt={decorativa ? "" : prenda[cara].alt}
        width={ANCHO_IMAGEN}
        height={ALTO_IMAGEN}
        sizes={sizes}
        loading={prioridad ? "eager" : "lazy"}
        fetchPriority={prioridad ? "high" : undefined}
        style={{
          width: `${(ANCHO_IMAGEN / ancho) * 100}%`,
          left: `${(-x0 / ancho) * 100}%`,
          top: `${(-y0 / alto) * 100}%`,
        }}
      />
    </span>
  );
}
