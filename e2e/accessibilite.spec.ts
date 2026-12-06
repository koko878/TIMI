import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { aller, attendreFicheFermee, ficheOuverte, ouvrirFiche, remplirCoordonnees } from "./aide";

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]["page"];

/**
 * Accessibilité : axe (WCAG 2 A et AA) sur chaque écran du lot 1, et navigation
 * au clavier sur l'étagère. Toute violation « serious » ou « critical » échoue,
 * avec le détail des nœuds dans le message.
 */

async function auditer(page: Page, ecran: string, inclure?: string) {
  // @axe-core/playwright est typé sur le playwright-core hoisté (1.65), @playwright/test sur 1.63 :
  // les deux Page sont identiques à l'exécution, seul le type diffère.
  let axe = new AxeBuilder({ page: page as unknown as AxePage }).withTags(["wcag2a", "wcag2aa"]);
  if (inclure) axe = axe.include(inclure);
  const { violations } = await axe.analyze();
  const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const detail = graves
    .map(
      (v) =>
        `[${v.impact}] ${v.id} : ${v.help}\n` +
        v.nodes
          .slice(0, 8)
          .map((n) => `    ${n.target.join(" ")}\n      ${n.failureSummary?.replace(/\n/g, " | ")}`)
          .join("\n"),
    )
    .join("\n");
  expect(graves, `Violations axe sur ${ecran} :\n${detail}`).toEqual([]);
}

/** Laisse finir les animations d'entrée (opacité, transformations) avant de mesurer les contrastes. */
async function stabiliser(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

test.describe("axe WCAG 2 AA", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [ecran, chemin] of [
    ["accueil", "./"],
    ["univers Enfants", "enfants/"],
    ["univers Auto & Moto", "auto-moto/"],
    ["étagère Enfants", "enfants/etagere/"],
    ["étagère Auto & Moto", "auto-moto/etagere/"],
    ["commande (panier vide)", "commande/"],
    ["comment ça marche", "comment-ca-marche/"],
  ] as const) {
    test(ecran, async ({ page }) => {
      await aller(page, chemin);
      await stabiliser(page);
      await auditer(page, ecran);
    });
  }

  test("fiche ouverte (Enfants et Auto & Moto)", async ({ page }) => {
    await aller(page, "enfants/etagere/");
    await ouvrirFiche(page, "dragon-articule");
    await stabiliser(page);
    await auditer(page, "fiche Enfants", '[data-testid="fiche-produit"]');
    await aller(page, "auto-moto/etagere/");
    await ouvrirFiche(page, "support-telephone-guidon");
    await stabiliser(page);
    await auditer(page, "fiche Auto & Moto", '[data-testid="fiche-produit"]');
  });

  test("tiroir du panier ouvert, commande remplie, reçu", async ({ page }) => {
    await aller(page, "enfants/etagere/");
    await ouvrirFiche(page, "veilleuse-lune");
    await page.getByTestId("ajouter-panier").click();
    await page.getByTestId("fermer-fiche").click();
    await attendreFicheFermee(page);
    await page.getByTestId("bouton-panier").click();
    const tiroir = page.getByTestId("tiroir-panier");
    await expect.poll(() => tiroir.evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
    await stabiliser(page);
    await auditer(page, "tiroir du panier", '[data-testid="tiroir-panier"]');

    await tiroir.getByTestId("aller-commande").click();
    await expect(page.getByTestId("formulaire-commande")).toBeVisible();
    await stabiliser(page);
    await auditer(page, "commande avec articles");

    // Erreurs de validation affichées.
    await page.getByTestId("envoyer-demande").click();
    await expect(page.getByTestId("resume-erreurs")).toBeVisible();
    await stabiliser(page);
    await auditer(page, "commande avec erreurs");

    await remplirCoordonnees(page);
    await page.getByTestId("envoyer-demande").click();
    await expect(page.getByTestId("recu")).toBeVisible();
    await stabiliser(page);
    await auditer(page, "reçu");
  });
});

test.describe("Clavier", () => {
  test("Tab jusqu'à un objet, Entrée ouvre la fiche, Échap rend le focus", async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "Navigation au clavier testée sur desktop");
    await aller(page, "enfants/etagere/");

    let objet: string | null = null;
    for (let i = 0; i < 30 && !objet; i++) {
      await page.keyboard.press("Tab");
      objet = await page.evaluate(() => document.activeElement?.getAttribute("data-objet") ?? null);
    }
    expect(objet, "aucun objet de l'étagère atteint en 30 Tab").not.toBeNull();

    // Le focus est visible sur l'objet.
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!);
      return { style: s.outlineStyle, largeur: parseFloat(s.outlineWidth) };
    });
    expect(outline.style !== "none" && outline.largeur > 0, `focus invisible : ${JSON.stringify(outline)}`).toBe(true);

    await page.keyboard.press("Enter");
    await expect.poll(() => ficheOuverte(page)).toBe(true);
    await expect(page).toHaveURL(new RegExp(`produit=${objet}`));
    await expect
      .poll(() => page.evaluate(() => !!document.activeElement?.closest('dialog[open][data-testid="fiche-produit"]')))
      .toBe(true);

    // Le focus reste piégé dans la fiche.
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const dedans = await page.evaluate(
        () => !!document.activeElement?.closest('[data-testid="fiche-produit"]') || document.activeElement === document.body,
      );
      expect(dedans, `focus sorti de la fiche au Tab n° ${i + 1}`).toBe(true);
    }

    await page.keyboard.press("Escape");
    await attendreFicheFermee(page);
    await expect(page).not.toHaveURL(/produit=/);
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("data-objet") ?? null)).toBe(objet);
  });
});
