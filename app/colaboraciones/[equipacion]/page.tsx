import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pieza } from "@/components/coleccion/Pieza";
import { Pie } from "@/components/secciones/Pie";
import { Cabecera } from "@/components/ui/Cabecera";
import { Compartir } from "@/components/ui/Compartir";
import { PedirPorInstagram } from "@/components/ui/PedirPorInstagram";
import { EQUIPACIONES, getEquipacion, type Equipacion } from "@/lib/equipaciones";
import { SITIO_URL } from "@/lib/marca";
import { mensajePedir } from "@/lib/mensajes";
import { jsonLd, OG_BASE } from "@/lib/seo";
import "@/components/coleccion/equipacion.css";

// Una página por equipación, sin puerta de entrada: es la que se comparte y a la que apuntan los anuncios.
// Estática: los datos están en el repositorio.
export const dynamicParams = false;
export const generateStaticParams = () => EQUIPACIONES.map((e) => ({ equipacion: e.slug }));

type Props = { params: Promise<{ equipacion: string }> };

const resumen = (e: Equipacion) =>
  e.disponible
    ? `${e.nombre}${e.de ? `, la equipación de ${e.de}` : ""}. Rashguard y short de CGA Training Hard. Ya disponible: escríbenos por Instagram con tu talla.`
    : `Equipación ${e.nombre}: rashguard y short hechos por CGA Training Hard. Míralos por delante y por detrás.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getEquipacion((await params).equipacion);
  if (!e) return {};
  const ruta = `/colaboraciones/${e.slug}`;
  const imagen = { url: `/og/equipacion/${e.slug}.jpg`, width: 1200, height: 630, alt: `Equipación ${e.nombre}, de CGA Training Hard` };
  return {
    title: `Equipación ${e.nombre}`,
    description: resumen(e),
    alternates: { canonical: ruta },
    openGraph: { ...OG_BASE, url: ruta, images: [imagen] },
    twitter: { card: "summary_large_image", images: [imagen] },
  };
}

export default async function PaginaEquipacion({ params }: Props) {
  const e = getEquipacion((await params).equipacion);
  if (!e) notFound();
  const url = `${SITIO_URL}/colaboraciones/${e.slug}`;
  const otras = EQUIPACIONES.filter((o) => o.slug !== e.slug);
  const tema = e.acento
    ? ({ "--cga-acento": e.acento.acento, "--cga-texto-sobre-acento": e.acento.textoSobreAcento } as React.CSSProperties)
    : undefined;

  return (
    <>
      <Cabecera />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              // Product SIN offers: no hay venta online (CLAUDE.md)
              "@type": "Product",
              name: `Equipación ${e.nombre}`,
              url,
              description: resumen(e),
              brand: { "@type": "Brand", name: "CGA Training Hard" },
              category: "Equipación de grappling",
              image: e.piezas.flatMap((p) => [`${SITIO_URL}${p.delante.src}`, `${SITIO_URL}${p.detras.src}`]),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: SITIO_URL },
                { "@type": "ListItem", position: 2, name: "Colaboraciones", item: `${SITIO_URL}/colaboraciones` },
                { "@type": "ListItem", position: 3, name: e.nombre, item: url },
              ],
            },
          ],
        })}
      />
      <main id="contenido" className="grano overflow-x-clip pt-16">
        <article style={tema} className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Migas de pan" className="pt-3 lg:pt-6">
            <Link href="/colaboraciones" className="volver">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Volver a «Colaboraciones»
            </Link>
          </nav>

          <header className="pt-4 text-center lg:pt-2">
            {e.de ? <p className="text-lg text-blanco/85 sm:text-xl">La equipación de {e.de}</p> : null}
            {/* La versión va en grande detrás de las prendas: aquí solo la oye un lector de pantalla */}
            <h1 className="equipacion__nombre">
              {e.version ? e.nombre.replace(` ${e.version}`, "") : e.nombre}
              {e.version ? <span className="sr-only"> {e.version}</span> : null}
            </h1>
            {e.disponible ? <p className="mt-2 text-xl font-bold text-acento sm:text-2xl">Ya disponible</p> : null}
          </header>

          {/* Las cuatro vistas a la misma escala: el rashguard y el short guardan su tamaño real entre sí */}
          <div className="equipacion__escena">
            {e.version ? (
              <span className="equipacion__version" aria-hidden="true">
                {e.version}
              </span>
            ) : null}
            {e.piezas.map((p) =>
              (["delante", "detras"] as const).map((cara) => (
                <Pieza key={p.slug + cara} prenda={p} cara={cara} sizes="(min-width: 1024px) 34vw, 62vw" prioridad={p.tipo === "camiseta"} />
              )),
            )}
          </div>

          <div className="equipacion__pie">
            {e.disponible ? (
              <div className="prenda__pedir">
                <PedirPorInstagram mensaje={mensajePedir(`equipación ${e.nombre}`)} nota="Dinos tu talla y te la mandamos a casa." />
              </div>
            ) : (
              <>
                <p className="max-w-lg text-3xl leading-tight font-black [font-stretch:80%] [text-wrap:balance] sm:text-4xl">¿Una así para tu academia o tu equipo?</p>
                <Link href="/colaboraciones#hablemos" className="boton-pedir mt-6">
                  Cuéntanos qué quieres
                </Link>
              </>
            )}
            <div className="mt-6">
              <Compartir titulo={`Equipación ${e.nombre} · CGA Training Hard`} ruta={`/colaboraciones/${e.slug}`} />
            </div>
          </div>
        </article>

        <section aria-labelledby="otras-equipaciones" className="mt-20 border-t border-gris-oscuro lg:mt-28">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
            <h2 id="otras-equipaciones" className="text-3xl font-black [font-stretch:80%] sm:text-4xl">
              Otras que hemos hecho
            </h2>
            <ul className="equipacion__otras">
              {otras.map((o) => (
                <li key={o.slug}>
                  <Link href={`/colaboraciones/${o.slug}`} className="equipacion__otra">
                    <span className="equipacion__otra-fotos">
                      {o.piezas.map((p) => (
                        <Pieza key={p.slug} prenda={p} cara="delante" sizes="(min-width: 1024px) 18vw, 40vw" decorativa />
                      ))}
                    </span>
                    <span className="equipacion__otra-nombre">{o.nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Pie />
      {/* Hueco para que la barra fija de pedir (móvil) no tape el final del pie */}
      {e.disponible ? <div aria-hidden="true" className="h-36 lg:hidden" /> : null}
    </>
  );
}
