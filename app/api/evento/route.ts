import { leerAviso, nada, rutaPublica, visitanteDelDia } from "@/lib/avisos";
import { EVENTOS } from "@/lib/medir";
import { clienteContador, contadorConfigurado } from "@/lib/supabase/contador";

// Apunta si la web cumple su objetivo (ir a Instagram, escribir, pasar la puerta). Mismas reglas que
// /api/visita. Si la tabla «eventos» aún no existe en Supabase, no pasa nada: se ignora en silencio.

const LUGAR = /^[a-z0-9_-]{0,60}$/;

export async function POST(req: Request) {
  if (!contadorConfigurado) return nada();
  const aviso = await leerAviso(req);
  const ruta = rutaPublica(aviso?.datos.ruta);
  const evento = EVENTOS.find((e) => e === aviso?.datos.evento);
  if (!aviso || !ruta || !evento) return nada();
  const lugar = typeof aviso.datos.lugar === "string" && LUGAR.test(aviso.datos.lugar) ? aviso.datos.lugar : "";
  await clienteContador().from("eventos").insert({ evento, lugar, ruta, visitante: visitanteDelDia(req, aviso.ua) });
  return nada();
}
