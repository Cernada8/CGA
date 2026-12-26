// Eventos que dicen si la web cumple su objetivo: seguir en Instagram, escribir y pasar la puerta.
// Mismo criterio que el contador de visitas: sin cookies, sin terceros y sin nada que identifique a nadie.

export const EVENTOS = [
  "instagram", // va al perfil
  "mensaje", // abre el chat
  "email",
  "compartir",
  "puerta-vista",
  "puerta-empieza",
  "puerta-constancia",
  "puerta-ganas",
  "puerta-actitud",
  "puerta-entra",
] as const;
export type Evento = (typeof EVENTOS)[number];

/** Envía un aviso sin esperar respuesta. Si falla no pasa nada: solo es estadística. */
export function medir(evento: Evento, lugar = "") {
  if (navigator.webdriver) return;
  try {
    const datos = JSON.stringify({ evento, lugar, ruta: location.pathname });
    navigator.sendBeacon("/api/evento", new Blob([datos], { type: "application/json" }));
  } catch {
    // sin sendBeacon
  }
}

/** Qué mide un enlace, por su destino. null si no interesa. */
export function eventoDeEnlace(href: string): Evento | null {
  if (href.startsWith("mailto:")) return "email";
  if (/^https:\/\/ig\.me\//.test(href)) return "mensaje";
  if (/^https:\/\/(www\.)?instagram\.com\//.test(href)) return "instagram";
  return null;
}

/** Dónde está el enlace: cabecera, pie, puerta o el id de su sección */
export function lugarDe(el: Element): string {
  if (el.closest("#puerta")) return "puerta";
  if (el.closest("header.fixed")) return "cabecera";
  if (el.closest("footer")) return "pie";
  if (el.closest("dialog")) return "equipacion-ampliada";
  return el.closest("section[aria-labelledby]")?.getAttribute("aria-labelledby")?.slice(0, 60) ?? "pagina";
}
