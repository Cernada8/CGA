import type { Grupo } from "@/lib/categorias";
import type { Producto } from "@/lib/drops";

/** Atajos a cada familia de prendas (Camisetas, Sudaderas…). Solo si hay varias: con una o dos no hacen falta. */
export function AtajosGrupos({ seccion, nombreSeccion, grupos }: { seccion: string; nombreSeccion: string; grupos: Grupo[] }) {
  if (grupos.length < 3) return null;
  return (
    <nav aria-label={`Familias de «${nombreSeccion}»`} className="mt-10">
      <ul className="atajos-grupos">
        {grupos.map((g) => (
          <li key={g.id}>
            <a href={`#${seccion}-${g.id}`}>{g.nombre}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Cabecera de una familia: nombre y una línea que separa del grupo anterior */
export function TituloGrupo({ seccion, grupo }: { seccion: string; grupo: Grupo }) {
  return (
    <h3 id={`${seccion}-${grupo.id}`} className="grupo-prendas__titulo">
      {grupo.nombre}
    </h3>
  );
}

/**
 * Proporción (ancho / alto) de la foto principal, para la rejilla «justificada»: cada ficha recibe un ancho
 * proporcional a su foto, así todas las fotos de una fila miden exactamente lo mismo de alto y la fila llena
 * todo el ancho. Las fotos no se recortan ni se tocan: solo se colocan.
 */
function proporcion(producto: Producto): number {
  const foto = producto.imagenes[0];
  return foto?.ruta && foto.ancho && foto.alto ? foto.ancho / foto.alto : 0.8;
}

export function proporcionFoto(producto: Producto): React.CSSProperties {
  return { "--r": proporcion(producto).toFixed(4) } as React.CSSProperties;
}

/** Suma de proporciones que se busca en cada fila: cuanto más baja, más grandes salen las fotos */
export type Objetivos = { m: number; t: number; d: number };
/** «Lo nuevo»: fotos grandes (2 por fila en el móvil, unas 3–4 en escritorio) */
const GRANDES: Objetivos = { m: 1.5, t: 2.3, d: 3.2 };
/** «Ya no hay»: archivo compacto, siempre más pequeño que lo que sí se puede pedir */
export const COMPACTAS: Objetivos = { m: 1.5, t: 5, d: 8 };

/**
 * Reparte en filas, en orden, de forma que todas queden lo más cerca posible del objetivo (programación
 * dinámica: mínimo de la suma de desviaciones al cuadrado). Así no quedan prendas sueltas ni filas a medias.
 */
function repartir(productos: Producto[], objetivo: number): Producto[][] {
  const n = productos.length;
  const coste = [0];
  const corte = [0];
  for (let fin = 1; fin <= n; fin++) {
    let suma = 0;
    coste[fin] = Infinity;
    for (let ini = fin - 1; ini >= 0; ini--) {
      suma += proporcion(productos[ini]);
      const c = coste[ini] + (suma - objetivo) ** 2;
      if (c < coste[fin]) {
        coste[fin] = c;
        corte[fin] = ini;
      }
    }
  }
  const filas: Producto[][] = [];
  for (let fin = n; fin > 0; fin = corte[fin]) filas.unshift(productos.slice(corte[fin], fin));
  return filas;
}

/**
 * Filas «justificadas» calculadas en el servidor, como Google Fotos: en cada fila, cada prenda recibe un ancho
 * proporcional a su foto (ancho / alto), así TODAS las fotos de la fila miden lo mismo de alto y la fila va de
 * lado a lado. Las fotos no se recortan ni se tocan: solo se colocan. Una disposición por tamaño de pantalla.
 * Devuelve, por prenda, las variables CSS de cada pantalla (parte de la fila y prendas en la fila).
 */
export function filasJustificadas(productos: Producto[], objetivos: Objetivos = GRANDES): Map<string, React.CSSProperties> {
  const estilos = new Map<string, Record<string, string | number>>(productos.map((p) => [p.id, {}]));
  for (const [pantalla, objetivo] of Object.entries(objetivos)) {
    for (const fila of repartir(productos, objetivo)) {
      // Una sola prenda estrecha no se estira a todo el ancho: se queda a la altura de una fila normal
      const suma = Math.max(fila.reduce((t, p) => t + proporcion(p), 0), objetivo * 0.6);
      for (const p of fila) {
        const e = estilos.get(p.id)!;
        // Redondeo siempre hacia abajo: la suma de una fila nunca pasa del 100 % (si pasara, saltaría de línea)
        e[`--cuota-${pantalla}`] = (Math.floor((proporcion(p) / suma) * 1e6) / 1e6).toString();
        e[`--n-${pantalla}`] = fila.length;
      }
    }
  }
  return estilos as Map<string, React.CSSProperties>;
}
