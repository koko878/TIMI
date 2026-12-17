import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ReferencePanier } from "./panier";
import { photoDeCouleur, produitSchema, type Produit, type Univers } from "./schemas/produit";
import { settingsSchema, type Settings } from "./schemas/settings";

/**
 * Lecture du catalogue au moment du build (export statique).
 * Un JSON invalide fait échouer le build : rien de cassé n'arrive en ligne.
 */
const CONTENT = path.join(process.cwd(), "content");

let cacheProduits: Produit[] | null = null;
let cacheSettings: Settings | null = null;

export function lireSettings(): Settings {
  if (!cacheSettings) {
    const brut = JSON.parse(fs.readFileSync(path.join(CONTENT, "settings.json"), "utf8"));
    cacheSettings = settingsSchema.parse(brut);
  }
  return cacheSettings;
}

export function lireProduits(): Produit[] {
  if (!cacheProduits) {
    const dir = path.join(CONTENT, "products");
    const fichiers = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
    cacheProduits = fichiers.map((f) => {
      const res = produitSchema.safeParse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
      if (!res.success) throw new Error(`content/products/${f} invalide :\n${res.error.message}`);
      if (res.data.slug !== f.replace(/\.json$/, "")) throw new Error(`content/products/${f} : le slug doit correspondre au nom du fichier`);
      return res.data;
    });
  }
  return cacheProduits;
}

export function produitsPublies(univers?: Univers): Produit[] {
  return lireProduits().filter((p) => p.publie && (!univers || p.univers === univers));
}

export function trouverProduit(univers: Univers, slug: string): Produit | undefined {
  return produitsPublies(univers).find((p) => p.slug === slug);
}

/** Le catalogue publié tel que le panier le consulte pour se remettre à jour (lib/panier.ts). */
export function referencePanier(): ReferencePanier {
  const filaments = lireSettings().filaments;
  return Object.fromEntries(
    produitsPublies().map((p) => [
      p.slug,
      {
        univers: p.univers,
        nom: p.nom,
        prix_dh: p.prix_dh,
        materiaux: Object.fromEntries(
          p.materiaux.map((m) => [
            m,
            (filaments[m]?.couleurs ?? [])
              .filter((c) => p.couleurs.includes(c.slug))
              .map((c) => ({ slug: c.slug, nom: c.nom, hex: c.hex })),
          ]),
        ),
        photos_couleur: Object.fromEntries(
          p.couleurs.flatMap((c) => {
            const f = photoDeCouleur(p, c);
            return f ? [[c, f]] : [];
          }),
        ),
        photo: p.medias.photos[0],
      },
    ]),
  );
}
