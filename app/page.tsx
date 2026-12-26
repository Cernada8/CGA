import Image from "next/image";
import { Archivo } from "@/components/secciones/Archivo";
import { Colaboraciones } from "@/components/secciones/Colaboraciones";
import { ComoConseguirlo } from "@/components/secciones/ComoConseguirlo";
import { CuentaAtras } from "@/components/secciones/CuentaAtras";
import { DropActual } from "@/components/secciones/DropActual";
import { Embajadores } from "@/components/secciones/Embajadores";
import { Historia } from "@/components/secciones/Historia";
import { Manifiesto } from "@/components/secciones/Manifiesto";
import { Pie } from "@/components/secciones/Pie";
import { Rotura } from "@/components/secciones/Rotura";
import { AnimarRotura } from "@/components/animacion/AnimarRotura";
import { AvisoDrop } from "@/components/ui/AvisoDrop";
import { Cabecera } from "@/components/ui/Cabecera";
import { Puerta } from "@/components/laberinto/Puerta";
import { getArchivo, getDropActivo, getProximoDrop } from "@/lib/drops";
import { TEMA_DESTACADA } from "@/lib/equipaciones";
import { EMAIL_CONTACTO, INSTAGRAM_URL, SITIO_URL } from "@/lib/marca";
import { jsonLd as jsonLdHtml } from "@/lib/seo";

// Con Supabase: la página se regenera como mucho cada minuto (y al momento cuando se guarda algo en el panel).
// Así una prenda programada aparece en «Lo nuevo» en cuanto llega su hora.
export const revalidate = 60;

export default async function Inicio() {
  const [dropActivo, proximo, archivo] = await Promise.all([getDropActivo(), getProximoDrop(), getArchivo()]);

  // Recordatorio de la próxima prenda (cabecera en escritorio, barra abajo en móvil)
  const fechaProxima = proximo?.fechaLanzamiento ?? null;
  const aviso = fechaProxima
    ? {
        fecha: fechaProxima,
        texto: `La próxima sale el ${new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", timeZone: "Europe/Madrid" }).format(new Date(fechaProxima))}`,
      }
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "CGA Training Hard",
    url: SITIO_URL,
    slogan: "Siempre humildes, nunca sumisos",
    description: "Ropa de jiu-jitsu y streetwear en ediciones limitadas, sin reposiciones. Constancia, Ganas y Actitud.",
    email: EMAIL_CONTACTO,
    logo: `${SITIO_URL}/marca/cga-insignia.svg`,
    image: `${SITIO_URL}/opengraph-image.jpg`,
    sameAs: [INSTAGRAM_URL],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <Cabecera
        tema={TEMA_DESTACADA}
        centro={aviso ? <AvisoDrop variante="cabecera" fechaIso={aviso.fecha} textoInicial={aviso.texto} /> : null}
      />
      <main id="contenido" style={TEMA_DESTACADA}>
        <Manifiesto />
        <DropActual drop={dropActivo} hayArchivo={archivo.length > 0} />
        {/* La cuenta atrás solo aparece cuando hay una próxima prenda con fecha anunciada */}
        {proximo?.fechaLanzamiento ? (
          <>
            <AnimarRotura>
              <Rotura
                ancho="min(50vw, 240px)"
                sizes="(max-width: 480px) 50vw, 240px"
                arriba="bg-carbon"
                abajo="bg-negro grano"
                margen="-mt-12 -mb-12 lg:-mt-16 lg:-mb-16"
              />
            </AnimarRotura>
            <CuentaAtras drop={proximo} />
          </>
        ) : null}
        {/* Primero cómo se pide; después, la prueba de lo que hacemos con academias y quién lo lleva puesto.
            Lo agotado, al final: es memoria, no lo que se puede pedir */}
        <ComoConseguirlo />
        <Colaboraciones />
        <Embajadores />
        <Historia />
        {/* «Ya no hay» solo aparece cuando de verdad hay algo agotado: una sección vacía resta, no suma */}
        {archivo.length > 0 ? <Archivo prendas={archivo} /> : null}
        <div className="border-t border-gris-oscuro px-4 py-12">
          <Image
            src="/grafiti/abuso-papa.webp"
            alt="Grafiti con las palabras «Abuso Papa» en letras blancas con contorno rojo"
            width={1390}
            height={980}
            sizes="260px"
            className="mx-auto h-auto w-[min(60vw,260px)]"
          />
        </div>
        {/* Barra fija de móvil: dentro de <main> para que quede inert mientras la puerta está cerrada */}
        {aviso ? <AvisoDrop variante="barra" fechaIso={aviso.fecha} textoInicial={aviso.texto} /> : null}
      </main>
      <Pie tema={TEMA_DESTACADA} />
      <Puerta />
    </>
  );
}
