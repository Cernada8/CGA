import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Lo que acerca la web a su objetivo: páginas de equipación, pedir con el mensaje copiado, redactar una
// colaboración, la puerta que respeta el destino y la medición de clics.
test.use({ reducedMotion: "reduce" });

const graves = async (page: Page) =>
  (await new AxeBuilder({ page }).analyze()).violations.filter((v) => v.impact === "serious" || v.impact === "critical");

/** Los avisos no se envían desde navegadores automatizados: aquí se finge uno normal y se recogen */
async function recogerAvisos(page: Page) {
  const avisos: { evento: string; lugar: string; ruta: string }[] = [];
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  await page.route("**/api/visita", (r) => r.fulfill({ status: 204 }));
  await page.route("**/api/evento", (r) => {
    avisos.push(r.request().postDataJSON());
    return r.fulfill({ status: 204 });
  });
  return avisos;
}

test.describe("páginas de equipación", () => {
  test("S23 Machine 2.0: sin puerta, se puede pedir y el mensaje se copia", async ({ browser }, info) => {
    // Navegador limpio: es quien llega desde un anuncio
    const ctx = await browser.newContext({ ...info.project.use, storageState: undefined, permissions: ["clipboard-read", "clipboard-write"], reducedMotion: "reduce" });
    await ctx.route("https://ig.me/**", (r) => r.fulfill({ body: "ok" }));
    const page = await ctx.newPage();
    await page.goto("/s23");
    await expect(page).toHaveURL(/\/colaboraciones\/s23-machine$/);
    await expect(page.locator("html")).not.toHaveClass(/con-puerta/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/S23 Machine\s+2\.0/);
    await expect(page.locator(".equipacion__escena img")).toHaveCount(4);
    const pedir = page.getByRole("main").getByRole("link", { name: /Pide la S23 Machine 2\.0/ });
    await expect(pedir).toHaveAttribute("href", /ig\.me/);
    await pedir.click();
    await expect(page.getByRole("status").filter({ hasText: "Mensaje copiado." })).toBeAttached();
    await page.bringToFront();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("Hola, quiero la equipación S23 Machine 2.0. Talla de rashguard y de short: ");
    await ctx.close();
  });

  test("todas existen, son accesibles, no se desbordan y tienen su tarjeta para compartir", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const rutas = [...sitemap.matchAll(/\/colaboraciones\/[a-z0-9-]+(?=<\/loc>)/g)].map((m) => m[0]);
    expect(rutas).toHaveLength(5);
    for (const ruta of rutas) {
      await page.goto(ruta);
      expect(await graves(page), ruta).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), ruta).toBe(true);
      await expect(page.locator("h1")).toHaveCount(1);
      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      const r = await request.get(new URL(og!).pathname);
      expect(r.status(), og!).toBe(200);
      expect(r.headers()["cross-origin-resource-policy"]).toBe("cross-origin");
      // Sin tienda: nada de precios ni ofertas en los datos estructurados
      expect(await page.locator('script[type="application/ld+json"]').textContent()).not.toContain('"offers"');
    }
    expect((await request.get("/colaboraciones/no-existe")).status()).toBe(404);
  });
});

test("una prenda agotada enseña lo que sí hay, con las fotos enteras", async ({ page }) => {
  await page.goto("/prenda/sudadera-roja");
  const zona = page.locator("section[aria-labelledby=relacionadas]");
  await zona.scrollIntoViewIfNeeded();
  await expect(zona.getByRole("heading")).toHaveText("Lo que sí hay");
  await expect(zona.locator("li")).toHaveCount(4);
  const primera = zona.locator("img").first();
  await expect.poll(() => primera.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  // La caja tiene la proporción de la foto: no se recorta
  const desvio = await primera.evaluate((i: HTMLImageElement) => Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight));
  expect(desvio).toBeLessThan(0.02);
  expect(await graves(page)).toEqual([]);
});

test("colaboraciones: el mensaje se redacta solo y sale por correo sin guardar nada", async ({ page }) => {
  await page.goto("/colaboraciones");
  const zona = page.locator("section[aria-labelledby=hablemos]");
  // Nada viene marcado: no se da por hecho quién escribe
  await expect(zona.getByRole("radio", { checked: true })).toHaveCount(0);
  await zona.getByRole("radio", { name: "Un equipo" }).check();
  await zona.getByRole("checkbox", { name: "Equipación completa" }).check();
  await zona.getByLabel("Cómo os llamáis").fill("Equipo & Cía.");
  await zona.getByLabel("Para cuándo").fill("marzo");
  await zona.getByLabel(/Algo más/).fill("Somos veinte.");
  await expect(zona.locator(".hablemos__mensaje")).toHaveText("Hola, somos un equipo: Equipo & Cía.\nNos interesa: equipación completa.\nLo queremos para: marzo.\nSomos veinte.");
  const correo = new URL((await zona.getByRole("link", { name: "Enviar por email" }).getAttribute("href"))!);
  expect(correo.searchParams.get("subject")).toBe("Colaboración: Equipo & Cía.");
  expect(correo.searchParams.get("body")).toContain("Nos interesa: equipación completa.");
  expect(await graves(page)).toEqual([]);
});

test("desde una prenda, «Colaboraciones» va a su página y no a la puerta", async ({ page, isMobile }) => {
  await page.goto("/prenda/sudadera-negra");
  if (isMobile) await page.getByRole("button", { name: "Menú" }).click();
  await page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Colaboraciones" }).click();
  await expect(page).toHaveURL(/\/colaboraciones$/);
});

test.describe("medición del objetivo", () => {
  test("apunta los clics a Instagram con su lugar y su página", async ({ page, context }) => {
    await context.route("https://www.instagram.com/**", (r) => r.fulfill({ body: "ok" }));
    const avisos = await recogerAvisos(page);
    await page.goto("/prenda/sudadera-negra");
    await page.locator("header .boton-ig").click();
    await expect.poll(() => avisos).toContainEqual({ evento: "instagram", lugar: "cabecera", ruta: "/prenda/sudadera-negra" });
  });

  test("el servidor responde siempre igual y no deja leer", async ({ request, baseURL }) => {
    for (const data of [{ evento: "instagram", lugar: "pie", ruta: "/" }, { evento: "inventado", ruta: "/" }, { evento: "mensaje", lugar: "<b>", ruta: "/admin" }]) {
      const r = await request.post("/api/evento", { headers: { origin: baseURL! }, data });
      expect(r.status()).toBe(204);
      expect(await r.text()).toBe("");
    }
    expect((await request.get("/api/evento")).status()).toBe(405);
  });
});
