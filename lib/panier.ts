import { z } from "zod";
import { materiauSchema, type Materiau } from "./schemas/settings";
import { universSchema, type Univers } from "./schemas/produit";

/**
 * Panier (SPEC § 1.6). Fonctions pures, sans I/O : le stockage
 * (localStorage["timi:panier:v1"]) est géré par le composant client.
 * Les prix sont indicatifs : ils sont toujours recalculés à partir du
 * catalogue avant de confirmer une commande (règle 8).
 */

export interface LignePanier {
  slug: string;
  univers: Univers;
  nom: string;
  /** Prix catalogue au moment de l'ajout (indicatif). */
  prix_unitaire_dh: number;
  /** 1..QUANTITE_MAX */
  quantite: number;
  couleur: { slug: string; nom: string; hex: string };
  materiau: Materiau;
  /**
   * Photo de l'objet (nom de fichier de medias.photos dans public/products/<slug>/,
   * « photo-2.webp ») ; la vignette en tire la variante voulue.
   */
  image: string;
  /**
   * Vrai quand `image` montre l'objet dans la couleur choisie. Sinon, la vignette
   * montre une pastille du filament, jamais l'objet d'une autre couleur (règle 2).
   */
  image_en_couleur?: boolean;
}

export const QUANTITE_MAX = 9;
export const CLE_PANIER = "timi:panier:v1";

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const lignePanierSchema = z.object({
  slug: z.string().max(60).regex(kebab),
  univers: universSchema,
  nom: z.string().trim().min(1).max(80),
  prix_unitaire_dh: z.number().int().nonnegative().max(100_000),
  quantite: z.number().int().min(1).max(QUANTITE_MAX),
  couleur: z.object({
    slug: z.string().max(40).regex(kebab),
    nom: z.string().trim().min(1).max(40),
    hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  }),
  materiau: materiauSchema,
  image: z.string().max(120).regex(/^[a-z0-9][a-z0-9._-]*\.[a-z0-9]+$/),
  image_en_couleur: z.boolean().optional(),
});

/** Pour relire le localStorage sans lui faire confiance. */
export const panierSchema: z.ZodType<LignePanier[]> = z.array(lignePanierSchema).max(50);

/**
 * Ce que le catalogue publié dit de chaque produit, pour revoir un panier relu du
 * navigateur (règle 8) : prix, nom, couleurs par matériau, photo de chaque couleur.
 */
export type ReferencePanier = Record<
  string,
  {
    univers: Univers;
    nom: string;
    prix_dh: number;
    /** Couleurs proposées dans chaque matériau. */
    materiaux: Partial<Record<Materiau, { slug: string; nom: string; hex: string }[]>>;
    /** Photo (« photo-2.webp ») qui montre l'objet dans une couleur. */
    photos_couleur: Record<string, string>;
    /** Photo principale, quand aucune ne montre la couleur choisie. */
    photo: string;
  }
>;

/**
 * Remet un panier relu du navigateur d'accord avec le catalogue : le prix, le nom,
 * l'univers, la couleur et la photo viennent du catalogue, jamais du stockage. Une
 * ligne dont le produit n'est plus publié, ou dont le matériau ou la couleur n'est
 * plus proposé, est retirée. Renvoie le même tableau si rien ne change.
 */
export function reconcilier(lignes: LignePanier[], ref: ReferencePanier): LignePanier[] {
  let change = false;
  const sortie: LignePanier[] = [];
  for (const l of lignes) {
    const p = ref[l.slug];
    const couleur = p?.materiaux[l.materiau]?.find((c) => c.slug === l.couleur.slug);
    if (!p || !couleur) {
      change = true;
      continue;
    }
    const photo = p.photos_couleur[couleur.slug];
    const juste: LignePanier = {
      slug: l.slug,
      univers: p.univers,
      nom: p.nom,
      prix_unitaire_dh: p.prix_dh,
      quantite: l.quantite,
      couleur: { slug: couleur.slug, nom: couleur.nom, hex: couleur.hex },
      materiau: l.materiau,
      image: photo ?? p.photo,
      image_en_couleur: photo !== undefined,
    };
    if (
      juste.univers !== l.univers ||
      juste.nom !== l.nom ||
      juste.prix_unitaire_dh !== l.prix_unitaire_dh ||
      juste.couleur.nom !== l.couleur.nom ||
      juste.couleur.hex !== l.couleur.hex ||
      juste.image !== l.image ||
      juste.image_en_couleur !== l.image_en_couleur
    ) {
      change = true;
    }
    sortie.push(juste);
  }
  return change ? sortie : lignes;
}

function borner(q: number): number {
  if (!Number.isFinite(q)) return 0;
  return Math.min(QUANTITE_MAX, Math.trunc(q));
}

export function cleLigne(l: Pick<LignePanier, "slug" | "couleur" | "materiau">): string {
  return `${l.slug}|${l.couleur.slug}|${l.materiau}`;
}

/** Ajoute une ligne ; si la même clé existe, additionne les quantités (plafond 9). */
export function ajouter(lignes: LignePanier[], l: LignePanier): LignePanier[] {
  const cle = cleLigne(l);
  const q = borner(l.quantite);
  if (q <= 0) return lignes;
  const existe = lignes.some((x) => cleLigne(x) === cle);
  if (!existe) return [...lignes, { ...l, quantite: q }];
  return lignes.map((x) => (cleLigne(x) === cle ? { ...x, quantite: borner(x.quantite + q) } : x));
}

/** Fixe la quantité d'une ligne ; q <= 0 la retire, q > 9 est ramené à 9. */
export function changerQuantite(lignes: LignePanier[], cle: string, q: number): LignePanier[] {
  const n = borner(q);
  if (n <= 0) return retirer(lignes, cle);
  return lignes.map((x) => (cleLigne(x) === cle ? { ...x, quantite: n } : x));
}

export function retirer(lignes: LignePanier[], cle: string): LignePanier[] {
  return lignes.filter((x) => cleLigne(x) !== cle);
}

export function nombreArticles(lignes: LignePanier[]): number {
  return lignes.reduce((n, l) => n + l.quantite, 0);
}

/** Totaux indicatifs en DH. La livraison vaut 0 si le panier est vide. */
export function totaux(
  lignes: LignePanier[],
  livraison_dh: number,
): { sous_total: number; livraison: number; total: number } {
  const sous_total = lignes.reduce((s, l) => s + l.prix_unitaire_dh * l.quantite, 0);
  const livraison = lignes.length === 0 ? 0 : livraison_dh;
  return { sous_total, livraison, total: sous_total + livraison };
}
