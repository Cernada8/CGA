import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pie } from "@/components/secciones/Pie";
import { BotonInstagram } from "@/components/ui/BotonInstagram";
import { Cabecera } from "@/components/ui/Cabecera";
import { Compartir } from "@/components/ui/Compartir";
import { FotoPrenda } from "@/components/ui/FotoPrenda";
import { PedirPorInstagram } from "@/components/ui/PedirPorInstagram";
import { Relacionadas } from "@/components/ui/Relacionadas";
import { getPrenda, getPrendas, type Producto } from "@/lib/drops";
import { SITIO_URL } from "@/lib/marca";
import { mensajePedir } from "@/lib/mensajes";
import { jsonLd, OG_BASE } from "@/lib/seo";
import tarjetas from "@/lib/tarjetas.json";
import { variablesDeTema } from "@/lib/tema";

const TARJETAS = new Set<string>(tarjetas);

// Una página por prenda: se generan todas al publicar y, con Supabase, se refrescan como mucho cada minuto.
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getPrendas()).map(({ producto }) => ({ slug: producto.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ficha = await getPrenda((await params).slug);
  if (!ficha) return {};
  const { producto, agotada } = ficha;
  const nombre = producto.nombre ?? "Prenda";
  const foto = producto.imagenes[0];
  // Tarjeta para compartir: la diseñada (scripts/generar-tarjetas.mjs) si existe; si no (prendas nuevas del
  // panel), la foto de la prenda
  const imagen = TARJETAS.has(producto.slug)
    ? { url: `/og/prenda/${producto.slug}.jpg`, width: 1200, height: 630, alt: `${nombre}, de CGA Training Hard` }
    : foto?.ruta
      ? { url: foto.ruta, width: foto.ancho, height: foto.alto, alt: foto.alt }
      : null;
  return {
    title: nombre,
    description: agotada
      ? `${nombre} de CGA Training Hard. Ya no hay: salió una vez y no vuelve.`
      : `${nombre} de CGA Training Hard. Edición limitada, sin reposiciones. Escríbenos por Instagram con el modelo y la talla.`,
    alternates: { canonical: `/prenda/${producto.slug}` },
    openGraph: { ...OG_BASE, url: `/prenda/${producto.slug}`, ...(imagen ? { images: [imagen] } : {}) },
    twitter: { card: "summary_large_image", ...(imagen ? { images: [imagen] } : {}) },
  };
}

const NOMBRE_LINEA: Record<Producto["linea"], string | null> = { general: null, woman: "CGA Woman", kids: "CGA Kids" };

export default async function PaginaPrenda({ params }: Props) {
  const ficha = await getPrenda((await params).slug);
  if (!ficha) notFound();
  const { producto, tema, agotada, anterior, siguiente } = ficha;
  const disponibles = (await getPrendas()).filter((f) => !f.agotada).map((f) => f.producto);
  const nombre = producto.nombre ?? "Prenda de CGA";
  const seccion = agotada ? { id: "ya-no-hay", nombre: "Ya no hay" } : { id: "lo-nuevo", nombre: "Lo nuevo" };
  const linea = NOMBRE_LINEA[producto.linea];
  const datos = [
    producto.categoria ? { clave: "Prenda", valor: producto.categoria } : null,
    producto.gramajeG ? { clave: "Gramaje", valor: `${producto.gramajeG} g` } : null,
    linea ? { clave: "Línea", valor: linea } : null,
  ].filter((d): d is { clave: string; valor: string } => d !== null);

  return (
    <>
      <Cabecera />
      {/* Datos estructurados: Product SIN offers (no hay venta online, CLAUDE.md) y migas de pan */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Product",
              name: nombre,
              url: `${SITIO_URL}/prenda/${producto.slug}`,
              brand: { "@type": "Brand", name: "CGA Training Hard" },
              ...(producto.categoria ? { category: producto.categoria } : {}),
              ...(producto.imagenes.length ? { image: producto.imagenes.filter((i) => i.ruta).map((i) => `${SITIO_URL}${i.ruta}`) } : {}),
              ...(producto.descripcion ? { description: producto.descripcion } : {}),
              ...(producto.gramajeG ? { weight: { "@type": "QuantitativeValue", value: producto.gramajeG, unitCode: "GRM" } } : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: SITIO_URL },
                { "@type": "ListItem", position: 2, name: seccion.nombre, item: `${SITIO_URL}/#${seccion.id}` },
                { "@type": "ListItem", position: 3, name: nombre, item: `${SITIO_URL}/prenda/${producto.slug}` },
              ],
            },
          ],
        })}
      />
      <main id="contenido" style={variablesDeTema(tema)} className="pt-16">
        <article className="mx-auto max-w-7xl lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 lg:px-6 lg:pt-10">
          {/* Volver: lleva justo a la ficha de la que se vino */}
          <nav aria-label="Migas de pan" className="px-4 pt-3 sm:px-6 lg:col-span-2 lg:px-0 lg:pt-0 lg:pb-6">
            <Link href={`/#${producto.slug}`} className="volver">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Volver a «{seccion.nombre}»
            </Link>
          </nav>

          {/* Nombre antes de la foto: en el móvil es lo primero que se lee (y lo primero que oye un lector de pantalla) */}
          <header className="px-4 pt-4 pb-6 sm:px-6 lg:col-start-2 lg:row-start-2 lg:px-0 lg:pt-2 lg:pb-0">
            <p className="font-sello text-xl text-acento sm:text-2xl">{seccion.nombre}</p>
            <h1 className="mt-2 text-[clamp(2.4rem,9vw,4.25rem)] leading-[0.95] font-black [font-stretch:80%] [text-wrap:balance]">{nombre}</h1>
          </header>

          {/* Foto: de lado a lado en el móvil (se puede ampliar con dos dedos), fija al hacer scroll en escritorio */}
          <div className="lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:self-start">
            <figure className={`prenda__foto ${agotada ? "ficha--agotada" : ""}`}>
              <FotoPrenda imagen={producto.imagenes[0]} alt={nombre} sizes="(min-width: 1024px) 58vw, 100vw" prioridad />
              {agotada ? (
                <span className="sello-agotado" aria-hidden="true">
                  Agotado
                </span>
              ) : null}
            </figure>
            {producto.imagenes.slice(1).map((imagen, i) => (
              <figure key={imagen.ruta ?? i} className="prenda__foto mt-3">
                <FotoPrenda imagen={imagen} alt={imagen.alt} sizes="(min-width: 1024px) 58vw, 100vw" />
              </figure>
            ))}
          </div>

          <div className="px-4 pt-2 sm:px-6 lg:col-start-2 lg:row-start-3 lg:px-0">
            {datos.length > 0 ? (
              <dl className="prenda__datos mt-8">
                {datos.map((d) => (
                  <div key={d.clave}>
                    <dt>{d.clave}</dt>
                    <dd>{d.valor}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {producto.descripcion ? <p className="mt-8 max-w-prose text-lg text-blanco/90">{producto.descripcion}</p> : null}

            {agotada ? (
              <div className="mt-10 border-t border-gris-oscuro pt-8">
                <p className="text-2xl font-bold [font-stretch:85%]">Agotado. No vuelve.</p>
                <p className="mt-2 max-w-md text-lg text-blanco/85">Quien lo tiene, lo tiene. Lo próximo se anuncia en Instagram.</p>
                <div className="mt-8">
                  <BotonInstagram />
                </div>
              </div>
            ) : (
              // En el móvil el botón va fijo abajo, a mano del pulgar, desde el primer momento
              <div className="prenda__pedir">
                <PedirPorInstagram
                  mensaje={mensajePedir(nombre)}
                  nota={`Dinos el modelo («${nombre}») y tu talla. Sale una vez: cuando se acaba, se acaba.`}
                />
              </div>
            )}

            <div className="mt-6">
              <Compartir titulo={`${nombre} · CGA Training Hard`} ruta={`/prenda/${producto.slug}`} />
            </div>

            {anterior || siguiente ? (
              <nav aria-label={`Más prendas de «${seccion.nombre}»`} className="prenda__mas">
                {anterior ? (
                  <Link href={`/prenda/${anterior.slug}`} className="prenda__vecina">
                    <span className="prenda__vecina-etiqueta">Anterior</span>
                    <span className="prenda__vecina-nombre">{anterior.nombre ?? "Prenda"}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {siguiente ? (
                  <Link href={`/prenda/${siguiente.slug}`} className="prenda__vecina prenda__vecina--siguiente">
                    <span className="prenda__vecina-etiqueta">Siguiente</span>
                    <span className="prenda__vecina-nombre">{siguiente.nombre ?? "Prenda"}</span>
                  </Link>
                ) : null}
              </nav>
            ) : null}
          </div>
        </article>
        <Relacionadas producto={producto} disponibles={disponibles} agotada={agotada} />
      </main>
      <Pie />
      {/* Hueco para que la barra fija de pedir (móvil) no tape el final del pie */}
      {agotada ? null : <div aria-hidden="true" className="h-36 lg:hidden" />}
    </>
  );
}
