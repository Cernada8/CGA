"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCopiar } from "@/components/ui/PedirPorInstagram";
import { getEquipacion } from "@/lib/equipaciones";
import { EMAIL_CONTACTO, INSTAGRAM_DM_URL } from "@/lib/marca";

/** Quién escribe y lo que suele pedir: a una marca no se le ofrece ropa para su academia */
const QUIEN = {
  academia: { rotulo: "Una academia", frase: "una academia", que: ["Equipación completa", "Ropa para la academia"] },
  equipo: { rotulo: "Un equipo", frase: "un equipo", que: ["Equipación completa", "Ropa para el equipo"] },
  marca: { rotulo: "Una marca", frase: "una marca", que: ["Patrocinio", "Un producto juntos", "Un evento"] },
} as const;
type Quien = keyof typeof QUIEN;

const MAXIMO = 800;
const enLista = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}` : (l[0] ?? ""));
const enFrase = (t: string) => t[0].toLowerCase() + t.slice(1);
/** Termina en punto sin duplicarlo */
const punto = (t: string) => (/[.!?…]$/.test(t) ? t : `${t}.`);

/** Lee ?equipacion=slug (quien viene de una equipación concreta) sin obligar a pintar el formulario en el cliente */
function ModeloDelEnlace({ alLeer }: { alLeer: (nombre: string | null) => void }) {
  const slug = useSearchParams().get("equipacion");
  useEffect(() => alLeer((slug && getEquipacion(slug)?.nombre) || null), [slug, alLeer]);
  return null;
}

/**
 * Redacta el primer mensaje de una colaboración. No envía ni guarda nada: el texto se monta aquí, en el
 * navegador, y sale por el correo o el Instagram de quien escribe. Por eso no hace falta aviso de privacidad.
 */
export function Hablemos() {
  const [quien, setQuien] = useState<Quien | null>(null);
  const [que, setQue] = useState<string[]>([]);
  const [modelo, setModelo] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const [cuantos, setCuantos] = useState("");
  const [cuando, setCuando] = useState("");
  const [detalle, setDetalle] = useState("");
  const { estado, copiar } = useCopiar();

  const opciones: readonly string[] = quien ? QUIEN[quien].que : QUIEN.academia.que;
  const elegidas = opciones.filter((q) => que.includes(q)); // siempre en el mismo orden, no en el de los clics
  const limpio = (t: string) => t.trim().replace(/\s+/g, " ");
  const n = limpio(nombre);
  const mensaje = [
    quien ? punto(`Hola, somos ${QUIEN[quien].frase}${n ? `: ${n}` : ""}`) : n ? punto(`Hola, somos ${n}`) : "Hola, queremos hacer algo con vosotros.",
    elegidas.length ? `Nos interesa: ${enLista(elegidas.map(enFrase))}.` : null,
    modelo ? `Nos gusta esta: ${modelo}.` : null,
    limpio(cuantos) ? punto(`Somos: ${limpio(cuantos)}`) : null,
    limpio(cuando) ? punto(`Lo queremos para: ${limpio(cuando)}`) : null,
    detalle.trim().replace(/\n{3,}/g, "\n\n") || null,
  ]
    .filter(Boolean)
    .join("\n");
  const correo = `mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent(`Colaboración${n ? `: ${n}` : " con CGA"}`)}&body=${encodeURIComponent(mensaje.replace(/\n/g, "\r\n"))}`;
  const quedan = MAXIMO - detalle.length;

  return (
    <section aria-labelledby="hablemos" className="border-t border-gris-oscuro">
      <Suspense fallback={null}>
        <ModeloDelEnlace alLeer={setModelo} />
      </Suspense>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <h2 id="hablemos" className="titulo-seccion scroll-mt-24">
          Cuéntanos qué quieres
        </h2>
        <p className="mt-4 max-w-prose text-lg text-blanco/85">Marca lo que te encaje y te dejamos el mensaje escrito. Nada es obligatorio y aquí no se guarda nada: lo envías tú.</p>

        <div className="hablemos">
          <div className="space-y-8">
            <fieldset>
              <legend className="hablemos__etiqueta">Somos</legend>
              <div className="hablemos__opciones">
                {(Object.keys(QUIEN) as Quien[]).map((q) => (
                  <label key={q} className="opcion">
                    <input type="radio" name="quien" checked={quien === q} onChange={() => setQuien(q)} />
                    <span>{QUIEN[q].rotulo}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="hablemos__etiqueta">Nos interesa</legend>
              <div className="hablemos__opciones">
                {opciones.map((q) => (
                  <label key={q} className="opcion">
                    <input type="checkbox" checked={que.includes(q)} onChange={() => setQue((v) => (v.includes(q) ? v.filter((x) => x !== q) : [...v, q]))} />
                    <span>{q}</span>
                  </label>
                ))}
                {modelo ? (
                  <label className="opcion">
                    <input type="checkbox" checked onChange={() => setModelo(null)} />
                    <span>Una como la {modelo}</span>
                  </label>
                ) : null}
              </div>
            </fieldset>
            <label className="block">
              <span className="hablemos__etiqueta">Cómo os llamáis</span>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} autoComplete="organization" className="hablemos__campo" />
            </label>
            {quien === "marca" ? null : (
              <div className="hablemos__dos">
                <label className="block">
                  <span className="hablemos__etiqueta">Cuántos sois</span>
                  <input type="text" value={cuantos} onChange={(e) => setCuantos(e.target.value)} maxLength={60} className="hablemos__campo" />
                </label>
                <label className="block">
                  <span className="hablemos__etiqueta">Para cuándo</span>
                  <input type="text" value={cuando} onChange={(e) => setCuando(e.target.value)} maxLength={60} className="hablemos__campo" />
                </label>
              </div>
            )}
            <div>
              <label className="block">
                <span className="hablemos__etiqueta">Algo más</span>
                <textarea value={detalle} onChange={(e) => setDetalle(e.target.value)} maxLength={MAXIMO} rows={4} className="hablemos__campo" />
              </label>
              {quedan <= 100 ? <p className="hablemos__ayuda">{quedan === 1 ? "Queda 1 carácter." : `Quedan ${quedan} caracteres.`}</p> : null}
            </div>
          </div>

          <div className="hablemos__salida">
            <h3 className="hablemos__etiqueta" id="hablemos-mensaje">
              Tu mensaje
            </h3>
            <div className="hablemos__mensaje" role="region" aria-labelledby="hablemos-mensaje" tabIndex={0}>
              {mensaje}
            </div>
            <p role="status" className="mb-4 text-blanco/85">
              {estado === "fallo"
                ? "No se ha podido copiar. Selecciona el mensaje de arriba y cópialo tú."
                : estado === "copiado"
                  ? "Mensaje copiado. Pégalo en el chat."
                  : "Por Instagram: se copia, se abre el chat y lo pegas."}
            </p>
            <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="boton-pedir hablemos__boton" onClick={() => copiar(mensaje)}>
              Copiar y abrir Instagram
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </a>
            <a href={correo} className="boton-secundario hablemos__boton mt-3">
              Enviar por email
            </a>
            <button type="button" className="enlace mt-2" onClick={() => copiar(mensaje)}>
              Solo copiar el mensaje
            </button>
            <p className="hablemos__ayuda">
              O escríbenos a{" "}
              <a href={`mailto:${EMAIL_CONTACTO}`} className="font-semibold text-blanco underline underline-offset-4 [overflow-wrap:anywhere]">
                {EMAIL_CONTACTO}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
