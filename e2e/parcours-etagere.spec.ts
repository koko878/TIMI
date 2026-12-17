import { expect, test } from "@playwright/test";
import { CONTACT } from "../lib/contact";
import {
  CLIENT,
  LIVRAISON_DH,
  aller,
  attendreFicheFermee,
  decoderWhatsApp,
  ficheOuverte,
  filtrer,
  intercepterOuvertures,
  ouvertures,
  ouvrirFiche,
  prix,
  remplirCoordonnees,
} from "./aide";

/**
 * Parcours « sur étagère » (SPEC § 7) sur le build statique, en mode démo
 * (aucun NEXT_PUBLIC_SUPABASE_URL au build) : la demande n'appelle aucun réseau.
 */

test.describe("Parcours étagère Enfants", () => {
  test("accueil → étagère → fiche → panier → demande → reçu", async ({ page }) => {
    const erreursJs: string[] = [];
    page.on("pageerror", (e) => erreursJs.push(e.message));

    // Accueil → univers Enfants → étagère
    await aller(page, "./");
    // Sur mobile, les rubriques de l'en-tête sont repliées dans le menu : on prend le premier lien visible.
    await page.locator('a[href$="/enfants/"]:visible').first().click();
    await expect(page).toHaveURL(/\/enfants\/$/);
    await page.locator('a[href$="/enfants/etagere/"]').first().click();
    await expect(page).toHaveURL(/\/enfants\/etagere\/$/);
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("etagere")).toBeVisible();

    // Filtre « Jouets » : le dragon reste, la veilleuse disparaît, le compte suit.
    await filtrer(page, "jouets");
    await expect(page.getByTestId("objet-dragon-articule")).toBeVisible();
    await expect(page.getByTestId("objet-veilleuse-lune")).toHaveCount(0);
    const visibles = await page.locator("[data-objet]").count();
    await expect(page.getByTestId("compte-etagere")).toHaveText(`${visibles} objet${visibles > 1 ? "s" : ""}`);

    // Filtre sans produit : état vide, puis « Tout ».
    await filtrer(page, "rangement");
    await expect(page.getByTestId("etagere-vide")).toBeVisible();
    await expect(page.getByTestId("compte-etagere")).toHaveText("Aucun objet");
    await page.getByRole("button", { name: "Tout", exact: true }).click();
    await expect(page.getByTestId("objet-veilleuse-lune")).toBeVisible();

    // Fiche : URL ?produit=, Échap ferme et nettoie l'URL.
    await ouvrirFiche(page, "dragon-articule");
    await expect(page.getByRole("heading", { name: "Dragon articulé" })).toBeVisible();
    await page.keyboard.press("Escape");
    await attendreFicheFermee(page);
    await expect(page).not.toHaveURL(/produit=/);

    // Retour arrière ferme la fiche.
    await ouvrirFiche(page, "fusee-tirelire");
    await page.goBack();
    await attendreFicheFermee(page);
    await expect(page).not.toHaveURL(/produit=/);
    await expect(page).toHaveURL(/\/enfants\/etagere\/$/);

    // Couleur puis ajout au panier.
    await ouvrirFiche(page, "dragon-articule");
    await expect(page.getByTestId("prix-fiche")).toHaveText(prix(99));
    // Continuité : la fiche s'ouvre sur la couleur de la photo de l'alvéole (le dragon vert).
    await expect(page.getByTestId("couleur-choisie")).toHaveText("Vert");
    const fiche = page.getByTestId("fiche-produit");
    const photoNiche = fiche.getByTestId("visuel-produit").locator(".niche-image");
    await expect(photoNiche).toHaveAttribute("src", /\/photo-1-800\.webp$/);
    // La couleur choisie amène sa photo dans la niche (règle 2).
    await page.getByTestId("couleur-rose-bonbon").click();
    await expect(page.getByTestId("couleur-choisie")).toHaveText("Rose bonbon");
    await expect(photoNiche).toHaveAttribute("src", /\/photo-2-800\.webp$/);
    await expect(fiche.getByTestId("photo-2")).toHaveAttribute("aria-pressed", "true");
    // Et la miniature d'une couleur choisit cette couleur.
    await fiche.getByTestId("photo-3").click();
    await expect(page.getByTestId("couleur-choisie")).toHaveText("Bleu");
    await page.getByTestId("couleur-rose-bonbon").click();
    await expect(page.getByTestId("couleur-choisie")).toHaveText("Rose bonbon");
    await page.getByTestId("ajouter-panier").click();
    await expect(page.getByTestId("compteur-panier")).toHaveText("1");
    await expect(page.getByRole("status").filter({ hasText: "ajouté au panier" })).toBeVisible();
    await page.getByTestId("fermer-fiche").click();
    await attendreFicheFermee(page);

    // Tiroir du panier.
    await page.getByTestId("bouton-panier").click();
    const tiroir = page.getByTestId("tiroir-panier");
    await expect.poll(() => tiroir.evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
    const ligne = tiroir.getByTestId("ligne-panier");
    await expect(ligne).toHaveCount(1);
    await expect(ligne).toHaveAttribute("data-cle", "dragon-articule|rose-bonbon|PLA");
    // La vignette montre le dragon rose, pas celui d'une autre couleur.
    await expect(ligne.locator(".vignette-objet")).toHaveAttribute("src", /dragon-articule\/photo-2-600\.webp$/);
    await tiroir.getByTestId("aller-commande").click();
    await expect(page).toHaveURL(/\/commande\/$/);

    // Commande : total = 99 + 20.
    const total = 99 + LIVRAISON_DH;
    await expect(page.getByTestId("total-commande")).toHaveText(prix(total));

    // Envoi à vide : résumé des erreurs (4 champs + consentement), focus sur le résumé.
    await page.getByTestId("envoyer-demande").click();
    const resume = page.getByTestId("resume-erreurs");
    await expect(resume).toBeVisible();
    await expect(resume.getByRole("listitem")).toHaveCount(5);
    await expect(resume).toBeFocused();
    await expect(page).toHaveURL(/\/commande\/$/);

    // Téléphone invalide : seule erreur restante.
    await remplirCoordonnees(page);
    await page.getByLabel("Téléphone WhatsApp").fill("12345");
    await page.getByTestId("envoyer-demande").click();
    await expect(resume.getByRole("listitem")).toHaveCount(1);
    await expect(resume).toContainText("Téléphone WhatsApp");
    await expect(page.getByLabel("Téléphone WhatsApp")).toHaveAttribute("aria-invalid", "true");

    // Saisie correcte, sortie du champ (Tab), puis envoi (mode démo).
    // Le Tab évite le bug du premier clic perdu, couvert par le test dédié plus bas.
    await page.getByLabel("Téléphone WhatsApp").fill(CLIENT.telephone);
    await page.getByLabel("Téléphone WhatsApp").press("Tab");
    await expect(resume).toHaveCount(0);
    await page.getByTestId("envoyer-demande").click();
    await expect(page).toHaveURL(/\/commande\/confirmation\/$/);

    // Reçu.
    const recu = page.getByTestId("recu");
    await expect(recu).toBeVisible();
    await expect(page.getByTestId("total-recu")).toHaveText(prix(total));
    await expect(recu).toContainText("Dragon articulé");
    await expect(recu).toContainText("Rose bonbon");
    await expect(recu).toContainText(CLIENT.nom);
    const stockee = await page.evaluate(() => sessionStorage.getItem("timi:derniere-demande"));
    expect(stockee).not.toBeNull();
    const enregistree = JSON.parse(stockee!);
    expect(enregistree.envoi).toEqual({ mode: "demo" });
    expect(enregistree.demande.client.telephone).toBe(CLIENT.telephoneNormalise);
    expect(enregistree.demande.total_affiche_dh).toBe(total);

    // Panier vidé.
    await expect(page.getByTestId("compteur-panier")).toHaveCount(0);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("timi:panier:v1") ?? "[]").length)).toBe(0);
    await aller(page, "commande/");
    await expect(page.getByTestId("commande-vide")).toBeVisible();

    expect(erreursJs).toEqual([]);
  });

  test("lien direct ?produit= ouvre la fiche, slug inconnu l'ignore", async ({ page }) => {
    await aller(page, "enfants/etagere/?produit=veilleuse-lune");
    await expect.poll(() => ficheOuverte(page)).toBe(true);
    await expect(page.getByRole("heading", { name: "Veilleuse lune", exact: false })).toBeVisible();
    await aller(page, "enfants/etagere/?produit=inexistant");
    await expect(page.getByTestId("etagere")).toBeVisible();
    expect(await ficheOuverte(page)).toBe(false);
  });

  test("corriger le dernier champ en erreur puis cliquer Envoyer : le clic n'est pas perdu", async ({ page }) => {
    await aller(page, "enfants/etagere/");
    await ouvrirFiche(page, "dragon-articule");
    await page.getByTestId("ajouter-panier").click();
    await expect(page.getByTestId("compteur-panier")).toHaveText("1");
    await aller(page, "commande/");
    await remplirCoordonnees(page);
    await page.getByLabel("Téléphone WhatsApp").fill("12345");
    await page.getByTestId("envoyer-demande").click();
    await expect(page.getByTestId("resume-erreurs")).toBeVisible();
    await page.getByLabel("Téléphone WhatsApp").fill(CLIENT.telephone);
    await page.getByTestId("envoyer-demande").click();
    await expect(page).toHaveURL(/\/commande\/confirmation\/$/);
  });

  test("reçu sans demande en session : état vide", async ({ page }) => {
    await aller(page, "commande/confirmation/");
    await expect(page.getByTestId("recu-vide")).toBeVisible();
    await expect(page.getByTestId("recu")).toHaveCount(0);
  });
});

test.describe("Parcours étagère Auto & Moto", () => {
  test("matériau, quantité, demande WhatsApp et reçu", async ({ page }) => {
    await intercepterOuvertures(page);
    await aller(page, "auto-moto/etagere/");

    await filtrer(page, "voiture");
    await expect(page.getByTestId("objet-boitier-electronique-etanche")).toBeVisible();
    await ouvrirFiche(page, "boitier-electronique-etanche");

    // Le choix de matériau est affiché côté Auto & Moto, ASA coché.
    const fiche = page.getByTestId("fiche-produit");
    const materiau = fiche.getByRole("group", { name: "Matériau" });
    await expect(materiau).toBeVisible();
    await expect(materiau.getByRole("radio", { name: /ASA/ })).toBeChecked();

    await page.getByTestId("couleur-gris-acier").click();
    await expect(page.getByTestId("couleur-choisie")).toHaveText("Gris acier");
    await fiche.getByRole("button", { name: "Ajouter un", exact: true }).click();
    await expect(page.getByTestId("prix-fiche")).toContainText("298");
    await page.getByTestId("ajouter-panier").click();
    await expect(page.getByTestId("compteur-panier")).toHaveText("2");

    // Le lien « Adapter à mon véhicule » est un wa.me prérempli, non ouvert.
    const perso = decoderWhatsApp((await page.getByTestId("lien-personnaliser").getAttribute("href"))!);
    expect(perso.texte).toContain("Boîtier");
    await expect(page.getByTestId("lien-personnaliser")).toHaveAttribute("target", "_blank");

    await page.getByTestId("fermer-fiche").click();
    await attendreFicheFermee(page);
    await page.getByTestId("bouton-panier").click();
    await expect(page.getByTestId("tiroir-panier").getByTestId("ligne-panier")).toHaveAttribute(
      "data-cle",
      "boitier-electronique-etanche|gris-acier|ASA",
    );
    await page.getByTestId("aller-commande").click();
    await expect(page).toHaveURL(/\/commande\/$/);

    const total = 2 * 149 + LIVRAISON_DH;
    await expect(page.getByTestId("total-commande")).toHaveText(prix(total));

    // WhatsApp sans coordonnées : validation, rien n'est ouvert.
    await page.getByTestId("envoyer-whatsapp").click();
    await expect(page.getByTestId("resume-erreurs")).toBeVisible();
    expect(await ouvertures(page)).toEqual([]);

    // WhatsApp avec coordonnées : URL wa.me et contenu décodé.
    await remplirCoordonnees(page);
    await page.getByTestId("envoyer-whatsapp").click();
    await expect.poll(() => ouvertures(page)).toHaveLength(1);
    const [lien] = await ouvertures(page);
    const { numero, texte } = decoderWhatsApp(lien);
    expect(numero).toBe(CONTACT.whatsapp);
    expect(texte).toContain("2 × Boîtier");
    expect(texte).toContain("Gris acier");
    expect(texte).toContain("ASA");
    expect(texte).toMatch(new RegExp(`Total indicatif : ${total}\\s?DH`));
    expect(texte).toContain(CLIENT.nom);
    expect(texte).toContain(CLIENT.telephoneNormalise);
    expect(texte).toContain(CLIENT.ville);
    expect(texte).toContain(CLIENT.adresse);
    await expect(page).toHaveURL(/\/commande\/$/); // le panier n'est pas vidé par WhatsApp

    // Envoi de la demande (mode démo) puis reçu.
    await page.getByTestId("envoyer-demande").click();
    await expect(page).toHaveURL(/\/commande\/confirmation\/$/);
    await expect(page.getByTestId("total-recu")).toHaveText(prix(total));
    await expect(page.getByTestId("recu")).toContainText("ASA");
    await expect(page.getByTestId("compteur-panier")).toHaveCount(0);
  });
});
