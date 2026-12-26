import "server-only";
import { createHash } from "node:crypto";
import { SAL_VISITAS } from "@/lib/supabase/contador";

// Lo común de los avisos anónimos (/api/visita y /api/evento): de dónde vienen, filtro de robots e
// identificador que cambia cada día. Nunca se guarda la IP ni el navegador.

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|pagespeed|vercel|curl|wget|python|node-fetch|go-http/i;
export const RUTA = /^\/[a-z0-9/_-]*$/;

/** Respuesta única para todo: nunca se cuenta si se ha guardado o no */
export const nada = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Día en Madrid (AAAA-MM-DD): el identificador anónimo cambia cada medianoche española */
const hoyEnMadrid = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

/** Lee el aviso si viene de la propia web y de un navegador de verdad. null = se ignora. */
export async function leerAviso(req: Request): Promise<{ datos: Record<string, unknown>; ua: string; host: string } | null> {
  const origen = req.headers.get("origin");
  const host = req.headers.get("host");
  const ua = req.headers.get("user-agent") ?? "";
  if (!origen || !host || !ua || BOTS.test(ua)) return null;
  try {
    if (new URL(origen).host !== host) return null;
    const texto = await req.text();
    if (texto.length > 500) return null;
    const datos: unknown = JSON.parse(texto);
    return typeof datos === "object" && datos !== null ? { datos: datos as Record<string, unknown>, ua, host } : null;
  } catch {
    return null;
  }
}

/** Ruta pública válida o null (el panel y las pruebas no cuentan) */
export function rutaPublica(valor: unknown): string | null {
  const ruta = typeof valor === "string" ? valor.toLowerCase() : "";
  return RUTA.test(ruta) && ruta.length <= 200 && !ruta.startsWith("/admin") && !ruta.startsWith("/dev") ? ruta : null;
}

export function visitanteDelDia(req: Request, ua: string) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  return createHash("sha256").update(`${ip}|${ua}|${hoyEnMadrid()}|${SAL_VISITAS}`).digest("hex").slice(0, 16);
}
