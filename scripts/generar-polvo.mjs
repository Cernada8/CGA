// Imágenes fijas del polvo de la portada con el color de la equipación que se anuncia (lib/equipaciones.ts).
// Son el primer fotograma del polvo vivo: se ven desde el primer pintado y se funden con él sin que se note.
//   public/hero/polvo-movil-<slug>.webp y public/hero/polvo-escritorio-<slug>.webp
//
// Uso (con la web arrancada):  npm run polvo -- http://localhost:3100
// Con una equipación nueva: añade también sus dos reglas junto a .portada-poster en app/globals.css.
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
// WebGL por software: vale para una imagen fija aunque el ordenador no tenga tarjeta gráfica
const navegador = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
for (const [nombre, width, height, ancho, alto] of [
  ["movil", 390, 844, 390, 844],
  ["escritorio", 1440, 900, 960, 600],
]) {
  const pagina = await navegador.newPage({ viewport: { width, height } });
  await pagina.addInitScript(() => (window.__polvoPoster = true)); // el motor deja el reloj quieto
  await pagina.goto(`${base}/?entrar=directo`);
  const slug = await pagina.locator(".portada").getAttribute("data-equipo");
  if (!slug) throw new Error("No hay ninguna equipación con color propio en la portada");
  const lienzo = pagina.locator(".portada-polvo[data-lista]");
  await lienzo.waitFor({ state: "attached" });
  // Solo el polvo sobre el negro de base
  await pagina.addStyleTag({
    content: "body *{visibility:hidden!important}.portada-polvo{visibility:visible!important}.portada::before,.portada::after{display:none!important}html,body{background:#0a0a0a!important}",
  });
  await pagina.waitForTimeout(1200); // termina el fundido de entrada
  const destino = `public/hero/polvo-${nombre}-${slug}.webp`;
  const { size } = await sharp(await pagina.screenshot()).resize(ancho, alto).webp({ quality: 60 }).toFile(destino);
  console.log(`${destino} (${Math.round(size / 1024)} KB)`);
  await pagina.close();
}
await navegador.close();
