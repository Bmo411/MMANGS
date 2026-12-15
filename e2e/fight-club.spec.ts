import { test, expect } from "@playwright/test";
import { event, fights, fighters } from "../api/src/event";
test("countdown uses Guadalajara time and stops at zero", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-19T01:59:57Z") });
  await page.goto("/");
  const clock = page.getByRole("timer", { name: "Tiempo restante" });
  await expect(page.locator(".event-clock-date")).toContainText("18 DIC / 2026");
  await expect(page.locator(".event-clock-date")).toContainText("8:00 P. M.");
  await expect(clock.locator("b").last()).toHaveText("03");
  await page.clock.runFor(4000);
  await expect(page.getByText("LA NOCHE HA LLEGADO", { exact: true })).toBeVisible();
  await expect(clock.locator("b")).toHaveText(["00", "00", "00", "00"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("ten picks persist, changes replace one ballot, and insights show real support", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  for (const fight of fights) {
    const name = fighters.find((f) => f.id === fight.red)!.name;
    const other = fighters.find((f) => f.id === fight.blue)!.name;
    await page
      .getByRole("group", {
        name: `Favorito: ${name} vs ${other}`,
        exact: true,
      })
      .getByRole("button", { name: `VOY CON ${name}`, exact: true })
      .click();
  }
  await page.getByLabel("QUE SE SEPA QUIÉN LO DIJO").fill("La banda");
  await page.getByRole("button", { name: "GUARDAR MI QUINIELA" }).click();
  await expect(
    page.getByRole("button", { name: "QUINIELA GUARDADA" }),
  ).toBeVisible();
  const before = await (await page.request.get("/api/results")).json();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "QUINIELA GUARDADA" }),
  ).toBeVisible();
  await page
    .getByRole("group", { name: "Favorito: San vs Bmo", exact: true })
    .getByRole("button", { name: "VOY CON Bmo", exact: true })
    .click();
  await page.getByRole("button", { name: "GUARDAR MI QUINIELA" }).click();
  await expect(
    page.getByRole("button", { name: "QUINIELA GUARDADA" }),
  ).toBeVisible();
  const after = await (await page.request.get("/api/results")).json();
  expect(after.ballots).toBe(before.ballots);
  expect(after.results["san-bmo"].blue).toBe(
    before.results["san-bmo"].blue + 1,
  );
  expect(JSON.stringify(after)).not.toContain("La banda");
  await page
    .getByRole("group", { name: "Elegir expediente de peleador" })
    .getByRole("button", { name: "Bmo", exact: true })
    .click();
  await expect(page.locator(".dossier-stats")).toContainText(
    "APOYO EN SUS PELEAS",
  );
  const expectedSupport =
    after.results["san-bmo"].blue + after.results["david-bmo"].blue;
  const expectedTotal =
    after.results["san-bmo"].total + after.results["david-bmo"].total;
  await expect(page.locator(".dossier-stats")).toContainText(
    `${Math.round((expectedSupport / expectedTotal) * 100)}%`,
  );
  expect(errors).toEqual([]);
});
test("three main events, ten generated posters, all intros, profiles and mobile navigation", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".featured-card")).toHaveCount(3);
  await expect(page.locator(".fight-card")).toHaveCount(10);
  const artSources = await page
    .locator("img")
    .evaluateAll((images) => images.map((img) => img.getAttribute("src")));
  expect(artSources.every((src) => src?.startsWith("/images/posters/") || src?.startsWith("/images/offring/"))).toBe(
    true,
  );
  await page
    .getByRole("group", { name: "Los tres main events" })
    .getByRole("button", { name: /ESTELAR 02/ })
    .click();
  await expect(page.locator(".hero-event-label")).toContainText("DAVID");
  await page
    .getByRole("button", { name: "VER CARA A CARA", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluate((video) => (video as HTMLVideoElement).readyState),
    )
    .toBeGreaterThan(1);
  await expect(
    page.getByRole("link", { name: "DESCARGAR TEASER" }),
  ).toHaveAttribute("href", `/videos/david-bmo.webm?v=${event.startsAt.slice(0, 10)}`);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "CÓMO SE JUEGA" }).click();
  await expect(
    page.getByText("Es una quiniela entre amigos.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "VER EL PULSO", exact: true }).click();
  await expect(page.locator(".result-row")).toHaveCount(10);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "VER A TODOS" }).click();
  await expect(page.locator(".fighter-card")).toHaveCount(10);
  await page
    .getByRole("group", { name: "Elegir expediente de peleador" })
    .getByRole("button", { name: "Alan", exact: true })
    .click();
  await expect(page.locator(".dossier-name h3")).toHaveText("Alan");
  await expect(page.locator(".dossier-schedule button")).toHaveCount(2);
  await expect(page.locator(".dossier-schedule")).toContainText("Sergio");
  await expect(page.locator(".dossier-schedule")).toContainText("Paul");
  await expect(page.locator(".editorial-note")).toContainText(
    "no son datos deportivos verificados",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  for (const fight of fights) {
    const r = await page.request.get(`/videos/${fight.id}.webm`);
    expect(r.ok()).toBe(true);
    expect(r.headers()["content-type"]).toContain("video/webm");
  }
  await expect(page.locator(".offring-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Fotos siguientes", exact: true }).click();
  await expect.poll(() => page.locator(".offring-rail").evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  for (const section of [".fight-card", ".fighter-card", ".offring-card"])
    for (const item of await page.locator(section).all())
      await item.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator("img")
        .evaluateAll((images) =>
          images.every(
            (img) => img.complete && (img as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Ver foto generada de Bmo", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "FUERA DEL RING / BMO" })).toBeVisible();
  await expect(page.getByRole("link", { name: "DESCARGAR FOTO" })).toHaveAttribute("href", "/images/offring/bmo.webp?v=offring-1");
  await page.keyboard.press("Escape");
  await page.locator(".offring-section").screenshot({ path: `artifacts/${info.project.name}-offring.png` });
  await page
    .locator("#insights")
    .screenshot({ path: `artifacts/${info.project.name}-insights.png` });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({
    path: `artifacts/${info.project.name}-campaign.png`,
  });
  if (info.project.name === "mobile") {
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.getByRole("link", { name: "INSIGHTS", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Abrir menú" }),
    ).toBeVisible();
  }
});
