import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pieza } from "@/components/coleccion/Pieza";
import { Pie } from "@/components/secciones/Pie";
import { Cabecera } from "@/components/ui/Cabecera";
import { Compartir } from "@/components/ui/Compartir";
import { FotoAmpliable } from "@/components/ui/Lupa";
import { PedirPorInstagram } from "@/components/ui/PedirPorInstagram";
import { ALTO_IMAGEN, ANCHO_IMAGEN } from "@/lib/coleccion";
import { ALTO_EMBAJADOR, ANCHO_EMBAJADOR, EMBAJADORES } from "@/lib/embajadores";
import { EQUIPACIONES, getEquipacion, type Equipacion } from "@/lib/equipaciones";
import { SITIO_URL } from "@/lib/marca";
import { mensajeEquipacion } from "@/lib/mensajes";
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
  const embajador = EMBAJADORES.find((m) => m.nombre === e.de) ?? null;
  const fotos = e.piezas.flatMap((p) => (["delante", "detras"] as const).map((cara) => ({ src: p[cara].src, alt: p[cara].alt, ancho: ANCHO_IMAGEN, alto: ALTO_IMAGEN })));
  const tema = e.acento
    ? ({ "--cga-acento": e.acento.acento, "--cga-texto-sobre-acento": e.acento.textoSobreAcento } as React.CSSProperties)
    : undefined;

  return (
    <>
      <Cabecera discreta />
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
        {/* Mismo esqueleto que las prendas: fotos a un lado y, al otro, el nombre y cómo se pide */}
        <article style={tema} className="producto">
          <nav aria-label="Migas de pan" className="producto__migas">
            <Link href="/colaboraciones#equipaciones" className="volver">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Volver a «Colaboraciones»
            </Link>
            <Compartir titulo={`Equipación ${e.nombre} · CGA Training Hard`} ruta={`/colaboraciones/${e.slug}`} />
          </nav>

          <header className="producto__cabeza">
            {e.disponible ? <p className="font-bold text-acento">Ya disponible</p> : null}
            <h1 className="producto__nombre">
              {e.version ? e.nombre.replace(e.version, "") : e.nombre}
              {e.version ? <span className="text-acento">{e.version}</span> : null}
            </h1>
            <p className="mt-2 text-lg text-blanco/80">
              Rashguard y short.{" "}
              {e.de ? (
                <>
                  La equipación de <a href="#de-quien-es">{e.de}</a>.
                </>
              ) : e.con ? (
                `Hecha con ${e.con}.`
              ) : null}
            </p>
          </header>

          {/* Cada prenda por delante y por detrás, a la misma escala: guardan su tamaño real entre sí */}
          <div className="producto__fotos equipacion__escena">
            {e.version ? (
              <span className="equipacion__version" aria-hidden="true">
                {e.version}
              </span>
            ) : null}
            {e.piezas.map((p, i) =>
              (["delante", "detras"] as const).map((cara, j) => (
                <FotoAmpliable key={p.slug + cara} fotos={fotos} indice={i * 2 + j} className="equipacion__pieza">
                  <Pieza prenda={p} cara={cara} sizes="(min-width: 768px) 52vw, 82vw" prioridad={p.tipo === "camiseta"} />
                </FotoAmpliable>
              )),
            )}
          </div>

          <div className="producto__info">
            {e.disponible ? (
              <>
                <PedirPorInstagram
                  mensaje={mensajeEquipacion(e.nombre)}
                  rotulo={`Pide la ${e.nombre}`}
                  ayuda="¿Dudas con la talla? Te ayudamos. El precio te lo decimos en el chat y la enviamos a toda España."
                />
                <p className="mt-6">
                  ¿Quieres una para tu academia?{" "}
                  <Link href={`/colaboraciones?equipacion=${e.slug}#hablemos`} className="enlace">
                    Cuéntanoslo
                  </Link>
                </p>
              </>
            ) : (
              <>
                <p className="max-w-md text-lg text-blanco/90">Esta la hicimos para su equipo. La tuya puede llevar vuestros colores, vuestro escudo y vuestro nombre.</p>
                <Link href={`/colaboraciones?equipacion=${e.slug}#hablemos`} className="boton-pedir mt-6">
                  Quiero una así para mi equipo
                </Link>
              </>
            )}
          </div>
        </article>

        {embajador ? (
          <section aria-labelledby="de-quien-es" data-fin-pedir className="mt-16 border-t border-gris-oscuro lg:mt-24">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-end lg:py-20">
              <div>
                <h2 id="de-quien-es" className="titulo-seccion scroll-mt-24">
                  {embajador.nombre}
                </h2>
                <p className="mt-4 max-w-md text-lg text-blanco/90">Entrena con CGA y la lleva puesta. Esta es su equipación.</p>
                <Link href="/colaboraciones#embajadores" className="enlace mt-4">
                  Ver a los embajadores
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                {embajador.fotos.map((f) =>
                  f ? (
                    // eslint-disable-next-line @next/next/no-img-element -- fotos propias ya optimizadas en dos tamaños
                    <img
                      key={f.ruta}
                      src={f.rutaPequena}
                      srcSet={`${f.rutaPequena} ${ANCHO_EMBAJADOR / 2}w, ${f.ruta} ${ANCHO_EMBAJADOR}w`}
                      sizes="(min-width: 768px) 30vw, 50vw"
                      width={ANCHO_EMBAJADOR}
                      height={ALTO_EMBAJADOR}
                      alt={f.alt}
                      loading="lazy"
                      className="h-auto w-full"
                    />
                  ) : null,
                )}
              </div>
            </div>
          </section>
        ) : null}

        <section aria-labelledby="otras-equipaciones" data-fin-pedir className="mt-16 border-t border-gris-oscuro">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
            <h2 id="otras-equipaciones" className="titulo-seccion">
              Otras que hemos hecho
            </h2>
            <ul className="equipacion__otras">
              {otras.map((o) => (
                <li key={o.slug}>
                  <Link href={`/colaboraciones/${o.slug}`} className="equipacion__otra">
                    <span className="equipacion__otra-fotos">
                      {o.piezas.map((p) => (
                        <Pieza key={p.slug} prenda={p} cara="delante" sizes="(min-width: 1024px) 42vw, 85vw" decorativa />
                      ))}
                    </span>
                    <span className="equipacion__otra-nombre">{o.nombre}</span>
                    {o.disponible ? <span className="block text-center font-bold text-acento">Ya disponible</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Pie />
    </>
  );
}
