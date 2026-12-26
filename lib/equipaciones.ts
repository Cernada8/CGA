import { COLECCION, type PrendaColeccion } from "./coleccion";
import type { TemaDrop } from "./tema";

// Equipaciones completas (rashguard + short) para su página propia: /colaboraciones/<equipacion>.
// Todo sale de lib/coleccion-datos.json; aquí solo se añade lo que ha confirmado el cliente.

export type Equipacion = {
  slug: string;
  nombre: string;
  piezas: PrendaColeccion[];
  /** De quién es, si es la equipación de una persona */
  de: string | null;
  /** Con quién se hizo, si fue para una academia o un club */
  con: string | null;
  /** Número de versión, si la tiene: sale en grande detrás de las prendas */
  version: string | null;
  /** true: se puede pedir ya. Las demás se hicieron para su equipo y se enseñan como ejemplo */
  disponible: boolean;
  /** Acento propio de su página (los colores de la equipación). Sin él, el de la web */
  acento: Pick<TemaDrop, "acento" | "textoSobreAcento"> | null;
};

/** Datos confirmados por el cliente (campaña de nov. 2026) o que se leen en la propia equipación. No añadir nada que no haya confirmado. */
const CONFIRMADO: Record<string, Partial<Omit<Equipacion, "slug" | "piezas">>> = {
  "s23-machine": {
    nombre: "S23 Machine 2.0",
    de: "Shido Boris Esperança",
    version: "2.0",
    disponible: true,
    acento: { acento: "#F2B705", textoSobreAcento: "#0A0A0A" }, // oro de la guía: 10,9:1 sobre el negro
  },
  "infames-blanco": { con: "Infames" },
  "infames-negro": { con: "Infames" },
  "fight-club-aranda": { con: "Fight Club Aranda" },
};

export const EQUIPACIONES: Equipacion[] = [...new Set(COLECCION.map((p) => p.equipacion).filter((e): e is string => e !== null))].map((slug) => {
  const piezas = COLECCION.filter((p) => p.equipacion === slug);
  const deLaPrenda = piezas[0].nombre?.replace(/^(Rashguard|Camiseta|Short)\s+/i, "") ?? slug;
  return { slug, nombre: deLaPrenda, piezas, de: null, con: null, version: null, disponible: false, acento: null, ...CONFIRMADO[slug] };
});

export const getEquipacion = (slug: string) => EQUIPACIONES.find((e) => e.slug === slug) ?? null;

/** La que se anuncia en la portada: la primera que se puede pedir */
export const EQUIPACION_DESTACADA = EQUIPACIONES.find((e) => e.disponible) ?? null;
