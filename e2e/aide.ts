import { expect, type Page } from "@playwright/test";

/** Coordonnées fictives valides. */
export const CLIENT = {
  nom: "Sara El Amrani",
  telephone: "06 12 34 56 78",
  telephoneNormalise: "+212612345678",
  ville: "Casablanca",
  adresse: "12 rue des Orangers, Maârif",
};

/** Livraison facturée au client (content/settings.json). */
export const LIVRAISON_DH = 20;

/** « 119 DH », tolère les espaces fines et insécables de Intl. */
export function prix(dh: number): RegExp {
  const chiffres = String(dh).replace(/\B(?=(\d{3})+(?!\d))/g, "[\\s\\u202f\\u00a0]?");
  return new RegExp(`^\\s*${chiffres}[\\s\\u202f\\u00a0]DH\\s*$`);
}

/** Navigation relative à baseURL (qui contient le basePath). */
export async function aller(page: Page, chemin: string) {
  await page.goto(chemin.replace(/^\/+/, ""), { waitUntil: "networkidle" });
}

/** Ouvre la fiche d'un objet de l'étagère ; réessaie si l'hydratation n'est pas finie. */
export async function ouvrirFiche(page: Page, slug: string) {
  const fiche = page.getByTestId("fiche-produit");
  await expect(async () => {
    if (!(await fiche.evaluate((d: HTMLDialogElement) => d.open))) await page.getByTestId(`objet-${slug}`).click();
    expect(await fiche.evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
  }).toPass({ timeout: 10_000 });
  await expect(page).toHaveURL(new RegExp(`[?&]produit=${slug}(&|$)`));
}

export async function ficheOuverte(page: Page): Promise<boolean> {
  return page.getByTestId("fiche-produit").evaluate((d: HTMLDialogElement) => d.open);
}

export async function attendreFicheFermee(page: Page) {
  await expect.poll(() => ficheOuverte(page)).toBe(false);
}

/** Clique un filtre jusqu'à ce qu'il soit pressé (le premier clic peut précéder l'hydratation). */
export async function filtrer(page: Page, cle: string) {
  const bouton = page.getByTestId(`filtre-${cle}`);
  await expect(async () => {
    await bouton.click();
    await expect(bouton).toHaveAttribute("aria-pressed", "true", { timeout: 1_000 });
  }).toPass({ timeout: 10_000 });
}

export async function remplirCoordonnees(page: Page) {
  await page.getByLabel("Nom et prénom").fill(CLIENT.nom);
  await page.getByLabel("Téléphone WhatsApp").fill(CLIENT.telephone);
  await page.getByLabel("Ville").fill(CLIENT.ville);
  await page.getByLabel("Adresse de livraison").fill(CLIENT.adresse);
  await page.getByText("J'accepte que TIMI").click();
  await expect(page.getByRole("checkbox")).toBeChecked();
}

/** Intercepte window.open : les URL demandées sont gardées dans window.__ouvertures, rien ne s'ouvre. */
export async function intercepterOuvertures(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __ouvertures: string[] };
    w.__ouvertures = [];
    window.open = ((url?: string | URL) => {
      w.__ouvertures.push(String(url));
      return null;
    }) as typeof window.open;
  });
}

export async function ouvertures(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as unknown as { __ouvertures: string[] }).__ouvertures);
}

/** Décode un lien wa.me et vérifie sa forme. */
export function decoderWhatsApp(lien: string): { numero: string; texte: string } {
  const u = new URL(lien);
  expect(u.protocol).toBe("https:");
  expect(u.host).toBe("wa.me");
  expect(u.pathname).toMatch(/^\/\d{9,15}$/);
  expect(lien).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
  const texte = u.searchParams.get("text");
  expect(texte).not.toBeNull();
  return { numero: u.pathname.slice(1), texte: texte! };
}
