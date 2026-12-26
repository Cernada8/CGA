import { Cinta } from "@/components/ui/Cinta";
import { INSTAGRAM_DM_URL } from "@/lib/marca";
import { mensajePedir } from "@/lib/mensajes";

const PASOS = [
  { titulo: "Escríbenos por Instagram.", detalle: "En cada prenda hay un botón que copia el mensaje por ti: solo tienes que pegarlo." },
  { titulo: "Dinos modelo y talla.", detalle: "Si dudas con la talla, te ayudamos. El precio te lo decimos en el chat." },
  { titulo: "Te lo mandamos a casa.", detalle: "Envíos a toda España." },
] as const;

export function ComoConseguirlo() {
  return (
    <section aria-labelledby="como-conseguirlo" className="border-t border-gris-oscuro">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <Cinta id="como-conseguirlo" entradilla="No tenemos tienda online: nos escribes y te atendemos nosotros.">
          Cómo conseguirlo
        </Cinta>
        <ol className="pasos mt-12 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-8">
          {PASOS.map(({ titulo, detalle }, i) => (
            <li key={titulo} className="paso">
              <span aria-hidden="true" className="paso__numero">
                {i + 1}
              </span>
              <div className="paso__texto">
                <p className="text-2xl leading-tight font-bold [font-stretch:90%]">{titulo}</p>
                <p className="mt-2 max-w-sm text-base text-blanco/80">{detalle}</p>
                {i === 1 ? <p className="burbuja mt-4">{mensajePedir("camiseta oversize Gorila")}L</p> : null}
              </div>
            </li>
          ))}
        </ol>
        <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="boton-secundario mt-12">
          Escríbenos por Instagram
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
}
