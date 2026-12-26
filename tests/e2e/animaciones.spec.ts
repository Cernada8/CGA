import { expect, test } from "@playwright/test";

const visibles = async (page: import("@playwright/test").Page) =>
  page.evaluate(() =>
    // La barra de aviso de móvil se oculta a propósito (portada y «Lo próximo» a la vista): no cuenta.
    // La pista de teclado del perchero solo aparece al llegar con el teclado
    [...document.querySelectorAll("main h1, main h2, main h3, main p, main a, main button")].filter((e) => !e.closest("[data-oculta], .aviso-drop--barra, .perchero__ayuda")).filter((e) => {
      const s = getComputedStyle(e);
      return s.visibility === "hidden" || Number(s.opacity) < 0.99;
    }).length,
  );

test.describe("animaciones", () => {
  test("con movimiento reducido todo el contenido está visible y no se oculta nada", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/(^|\s)anim(\s|$)/);
    await page.waitForTimeout(800);
    expect(await visibles(page)).toBe(0);
    await ctx.close();
  });

  test("la portada termina visible y sin estilos en línea", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-gsap", "listo");
    // La portada es el logotipo en grande: se ve entero en la primera pantalla y acaba sin estilos en línea
    const logo = page.locator('[data-anim="logo"]');
    await expect(logo).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("heading", { level: 1, name: "CGA Training Hard" })).toBeVisible();
    await page.waitForTimeout(2200);
    await expect(page.locator("html")).not.toHaveClass(/(^|\s)anim(\s|$)/);
    expect(await logo.getAttribute("style")).toBeFalsy();
  });

  test("portada: logo y equipación enteros, sin pisarse, en cualquier pantalla", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // se mide la posición final, no la entrada
    for (const [width, height] of [[390, 844], [390, 664], [320, 568], [844, 390], [768, 1024], [1024, 768], [1440, 900], [2560, 1300]]) {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const cajas = await page.evaluate(() =>
        ["header", ".portada-logo", ".portada-equipo__fotos", ".portada-equipo__texto"].map((q) => {
          const r = document.querySelector(q)!.getBoundingClientRect();
          return { q, x: r.x, y: r.y, d: r.right, b: r.bottom };
        }),
      );
      const talla = `${width}x${height}`;
      for (const c of cajas) {
        expect(c.x, `${talla} ${c.q}`).toBeGreaterThanOrEqual(0);
        expect(c.d, `${talla} ${c.q}`).toBeLessThanOrEqual(width);
        expect(c.b, `${talla} ${c.q}`).toBeLessThanOrEqual(height);
      }
      cajas.forEach((a, i) =>
        cajas.slice(i + 1).forEach((b) => {
          const pisan = a.x < b.d - 1 && b.x < a.d - 1 && a.y < b.b - 1 && b.y < a.b - 1;
          expect(pisan, `${talla}: ${a.q} y ${b.q}`).toBe(false);
        }),
      );
    }
    await page.getByRole("link", { name: "S23 Machine 2.0, ya disponible" }).click();
    await expect(page).toHaveURL(/\/colaboraciones\/s23-machine$/);
  });

  test("al recorrer la página entera no queda nada oculto ni hay saltos de diseño", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/");
    await page.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
    const alto = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= alto; y += 400) {
      await page.evaluate((v) => scrollTo(0, v), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(1500);
    expect(await visibles(page)).toBe(0);
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.1);
  });

  test("sin JavaScript se ve todo", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/");
    expect(await visibles(page)).toBe(0);
    await expect(page.locator("h1")).toBeVisible();
    await ctx.close();
  });
});
