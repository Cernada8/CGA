import type { Metadata } from "next";
import Link from "next/link";
import { Perchero } from "@/components/coleccion/Perchero";
import { Pieza } from "@/components/coleccion/Pieza";
import { Embajadores } from "@/components/secciones/Embajadores";
import { Hablemos } from "@/components/secciones/Hablemos";
import { Pie } from "@/components/secciones/Pie";
import { Cabecera } from "@/components/ui/Cabecera";
import { COLECCION } from "@/lib/coleccion";
import { EQUIPACION_DESTACADA } from "@/lib/equipaciones";
import { OG_BASE } from "@/lib/seo";
import "@/components/coleccion/equipacion.css";

export const metadata: Metadata = {
  title: "Colaboraciones",
  description: "Academias, equipos y marcas: equipaciones, ropa para tu academia o un proyecto juntos con CGA Training Hard.",
  alternates: { canonical: "/colaboraciones" },
  openGraph: { ...OG_BASE, url: "/colaboraciones" },
};

// Esta ruta nunca muestra el laberinto (CLAUDE.md): es la entrada directa para patrocinadores y academias.
export default function PaginaColaboraciones() {
  return (
    <>
      <Cabecera discreta />
      <main id="contenido" className="grano overflow-x-clip">
        <div className="portada-colab">
          <h1 className="font-grito text-[clamp(3rem,9.5vw,8rem)] leading-[1]">Hagamos algo juntos</h1>
          <div>
            <p className="max-w-prose text-lg text-blanco/90 lg:text-xl">
              CGA nace en el tatami: Constancia, Ganas y Actitud. Hacemos equipaciones para equipos, ropa para academias y proyectos con marcas que entienden lo que es entrenar.
            </p>
            <a href="#hablemos" className="boton-pedir mt-8">
              Cuéntanos qué quieres
            </a>
          </div>
          {EQUIPACION_DESTACADA ? (
            <Link href={`/colaboraciones/${EQUIPACION_DESTACADA.slug}`} className="portada-colab__pieza">
              <Pieza prenda={EQUIPACION_DESTACADA.piezas[0]} cara="delante" sizes="(min-width: 900px) 45vw, 95vw" prioridad decorativa />
              <Pieza prenda={EQUIPACION_DESTACADA.piezas[0]} cara="detras" sizes="(min-width: 900px) 45vw, 95vw" prioridad decorativa />
              <span className="sr-only">Equipación {EQUIPACION_DESTACADA.nombre}</span>
            </Link>
          ) : null}
        </div>

        {/* Perchero: equipaciones hechas con academias. Un enlace con ?prenda=slug abre una directamente. */}
        {COLECCION.length > 0 ? (
          <section aria-labelledby="equipaciones" className="border-t border-gris-oscuro pt-14 pb-14 lg:pt-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <h2 id="equipaciones" className="titulo-seccion scroll-mt-24">
                Equipaciones que ya hemos hecho
              </h2>
              <p className="mt-4 max-w-prose text-lg text-blanco/85">Con academias y luchadores. Elige una para verla de cerca, por delante y por detrás.</p>
            </div>
            <div className="mt-8 md:mt-10">
              <Perchero prendas={COLECCION} />
            </div>
          </section>
        ) : null}

        <Hablemos />
        <Embajadores />
      </main>
      <Pie />
    </>
  );
}
