import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pie } from "@/components/secciones/Pie";
import { BotonInstagram } from "@/components/ui/BotonInstagram";
import { Cabecera } from "@/components/ui/Cabecera";
import { Compartir } from "@/components/ui/Compartir";
import { FotoPrenda } from "@/components/ui/FotoPrenda";
import { FotoAmpliable } from "@/components/ui/Lupa";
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
  // Solo datos que añaden algo al nombre (la categoría ya va en él)
  const datos = [producto.gramajeG ? `Tejido de ${producto.gramajeG} g/m²` : null, linea].filter((d): d is string => d !== null);
  const fotos = producto.imagenes.filter((f) => f.ruta).map((f) => ({ src: f.ruta!, alt: f.alt, ancho: f.ancho ?? 1600, alto: f.alto ?? 1600 }));

  return (
    <>
      <Cabecera discreta />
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
        <article className="producto" style={{ "--foto": (producto.imagenes[0]?.ancho ?? 1) / (producto.imagenes[0]?.alto ?? 1) } as React.CSSProperties}>
          <nav aria-label="Migas de pan" className="producto__migas">
            <Link href={`/#${producto.slug}`} className="volver">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M15 5l-7 7 7 7" />
              </svg>
              Volver a «{seccion.nombre}»
            </Link>
            <Compartir titulo={`${nombre} · CGA Training Hard`} ruta={`/prenda/${producto.slug}`} />
          </nav>

          {/* Nombre antes de la foto: en el móvil es lo primero que se lee (y lo primero que oye un lector de pantalla) */}
          <header className="producto__cabeza">
            <h1 className="producto__nombre">{nombre}</h1>
            {datos.length > 0 ? <p className="mt-2 text-lg text-blanco/80">{datos.join(". ")}.</p> : null}
          </header>

          <div className="producto__fotos">
            {producto.imagenes.map((imagen, i) => (
              <figure key={imagen.ruta ?? i} className={`producto__foto ${agotada ? "ficha--agotada" : ""}`} style={{ "--r": (imagen.ancho ?? 1) / (imagen.alto ?? 1) } as React.CSSProperties}>
                <FotoAmpliable fotos={fotos} indice={i}>
                  <FotoPrenda imagen={imagen} alt={nombre} sizes="(min-width: 768px) 56vw, 100vw" prioridad={i === 0} />
                </FotoAmpliable>
                {agotada && i === 0 ? <span className="sello-agotado">Agotado</span> : null}
              </figure>
            ))}
          </div>

          <div className="producto__info">
            {producto.descripcion ? <p className="mb-8 max-w-prose text-lg text-blanco/90">{producto.descripcion}</p> : null}
            {agotada ? (
              <div>
                <p className="max-w-md text-lg text-blanco/90">Salió una vez y no vuelve. Lo próximo se anuncia en Instagram.</p>
                <div className="mt-6">
                  <BotonInstagram />
                </div>
              </div>
            ) : (
              <PedirPorInstagram
                mensaje={mensajePedir(nombre)}
                ayuda="¿Dudas con la talla? Te ayudamos. El precio te lo decimos en el chat y lo enviamos a toda España. Sale una vez: cuando se acaba, se acaba."
              />
            )}

            {/* Solo entre lo que se puede pedir: recorrer agotadas una a una no lleva a ninguna parte */}
            {!agotada && (anterior || siguiente) ? (
              <nav aria-label={`Más prendas de «${seccion.nombre}»`} className="prenda__mas">
                {anterior ? <Vecina producto={anterior} sentido="Anterior" /> : null}
                {siguiente ? <Vecina producto={siguiente} sentido="Siguiente" /> : null}
              </nav>
            ) : null}
          </div>
        </article>
        <Relacionadas producto={producto} disponibles={disponibles} agotada={agotada} excluir={[anterior?.slug, siguiente?.slug]} />
      </main>
      <Pie />
    </>
  );
}

function Vecina({ producto, sentido }: { producto: Producto; sentido: "Anterior" | "Siguiente" }) {
  const foto = producto.imagenes[0];
  return (
    <Link href={`/prenda/${producto.slug}`} className={`prenda__vecina prenda__vecina--${sentido.toLowerCase()}`}>
      {foto?.ruta ? (
        // eslint-disable-next-line @next/next/no-img-element -- miniatura propia ya optimizada
        <img src={foto.rutaMini ?? foto.rutaPequena ?? foto.ruta} alt="" width={foto.ancho} height={foto.alto} loading="lazy" />
      ) : null}
      <span>
        <span className="prenda__vecina-etiqueta">{sentido}</span>
        <span className="prenda__vecina-nombre">{producto.nombre ?? "Prenda"}</span>
      </span>
    </Link>
  );
}
