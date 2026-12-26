import { leerAviso, nada, rutaPublica, visitanteDelDia } from "@/lib/avisos";
import { clienteContador, contadorConfigurado } from "@/lib/supabase/contador";

// Contador de visitas propio (sin cookies ni terceros). Lo llama ContadorVisitas desde el navegador.
// No guarda IP ni navegador: solo un identificador anónimo que cambia cada día (ver la migración «visitas»).

const HOST = /^[a-z0-9.-]{1,100}$/;
const sinWww = (h: string) => h.toLowerCase().replace(/^www\./, "");

function dispositivo(ua: string): "movil" | "tableta" | "ordenador" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tableta";
  if (/mobi|iphone|android/i.test(ua)) return "movil";
  return "ordenador";
}

export async function POST(req: Request) {
  if (!contadorConfigurado) return nada();
  const aviso = await leerAviso(req);
  const ruta = rutaPublica(aviso?.datos.ruta);
  if (!aviso || !ruta) return nada();

  // De dónde viene: solo el dominio, y solo si es de fuera (Instagram, Google…).
  // Se compara sin «www.»: antes, las propias páginas de cgatraininghard.com salían como si fueran otra web.
  let referente: string | null = null;
  if (typeof aviso.datos.referente === "string") {
    try {
      const h = sinWww(new URL(aviso.datos.referente).hostname).replace(/^l\./, "");
      if (HOST.test(h) && h !== sinWww(aviso.host.split(":")[0])) referente = h;
    } catch {
      // referente inválido: se ignora
    }
  }

  const pais = (req.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  await clienteContador()
    .from("visitas")
    .insert({
      ruta,
      visitante: visitanteDelDia(req, aviso.ua),
      pais: /^[A-Z]{2}$/.test(pais) ? pais : null,
      dispositivo: dispositivo(aviso.ua),
      origen: referente,
    });
  return nada();
}
