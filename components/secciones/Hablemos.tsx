"use client";

import { useState } from "react";
import { EMAIL_CONTACTO, INSTAGRAM_DM_URL } from "@/lib/marca";

const QUIEN = ["una academia", "un equipo", "una marca"] as const;
const QUE = ["Equipación completa", "Ropa para la academia", "Un proyecto con la marca"] as const;

/**
 * Redacta el primer mensaje de una colaboración. No envía ni guarda nada: el texto se monta aquí, en el
 * navegador, y sale por el correo o el Instagram de quien escribe. Por eso no hace falta aviso de privacidad.
 */
export function Hablemos() {
  const [quien, setQuien] = useState<(typeof QUIEN)[number]>(QUIEN[0]);
  const [que, setQue] = useState<string[]>([]);
  const [nombre, setNombre] = useState("");
  const [detalle, setDetalle] = useState("");
  const [copiado, setCopiado] = useState(false);

  const mensaje = [
    `Hola, somos ${quien}${nombre.trim() ? `: ${nombre.trim()}` : ""}.`,
    que.length ? `Nos interesa: ${que.map((q) => q.toLowerCase()).join(", ")}.` : null,
    detalle.trim() || null,
  ]
    .filter(Boolean)
    .join("\n");
  const correo = `mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent(`Colaboración${nombre.trim() ? `: ${nombre.trim()}` : " con CGA"}`)}&body=${encodeURIComponent(mensaje)}`;

  return (
    <section aria-labelledby="hablemos" className="mx-auto max-w-4xl px-4 pt-16 pb-8 sm:px-6 lg:pt-24">
      <h2 id="hablemos" className="font-sello text-3xl leading-none sm:text-4xl">
        Cuéntanos qué quieres
      </h2>
      <p className="mt-4 max-w-prose text-lg text-blanco/85">Marca lo que te encaje y te dejamos el mensaje escrito. Tú solo lo envías.</p>

      <div className="hablemos">
        <div className="space-y-8">
          <fieldset>
            <legend className="hablemos__etiqueta">Somos</legend>
            <div className="hablemos__opciones">
              {QUIEN.map((q) => (
                <label key={q} className="opcion">
                  <input type="radio" name="quien" checked={quien === q} onChange={() => setQuien(q)} />
                  <span>{q[0].toUpperCase() + q.slice(1)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="hablemos__etiqueta">Nos interesa</legend>
            <div className="hablemos__opciones">
              {QUE.map((q) => (
                <label key={q} className="opcion">
                  <input type="checkbox" checked={que.includes(q)} onChange={() => setQue((v) => (v.includes(q) ? v.filter((x) => x !== q) : [...v, q]))} />
                  <span>{q}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="hablemos__etiqueta">Cómo os llamáis</span>
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={80} autoComplete="organization" className="hablemos__campo" />
          </label>
          <label className="block">
            <span className="hablemos__etiqueta">Algo más (si quieres)</span>
            <textarea value={detalle} onChange={(e) => setDetalle(e.target.value)} maxLength={800} rows={4} className="hablemos__campo" />
          </label>
        </div>

        <div className="hablemos__salida">
          <p className="hablemos__etiqueta" id="hablemos-mensaje">
            Tu mensaje
          </p>
          <p className="hablemos__mensaje" aria-labelledby="hablemos-mensaje">
            {mensaje}
          </p>
          <a
            href={INSTAGRAM_DM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="boton-pedir hablemos__boton"
            onClick={() => {
              navigator.clipboard?.writeText(mensaje).then(() => setCopiado(true)).catch(() => {});
            }}
          >
            Copiar y abrir Instagram
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
          <a href={correo} className="boton-secundario hablemos__boton mt-3">
            Enviar por email
          </a>
          <p role="status" className="mt-3 min-h-6 text-center text-sm text-blanco/80">
            {copiado ? "Mensaje copiado. Pégalo en el chat." : null}
          </p>
        </div>
      </div>
    </section>
  );
}
