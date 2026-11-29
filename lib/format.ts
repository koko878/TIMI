import type { Univers } from "./schemas/produit";

// fr-FR : espace fine entre milliers (fr-MA utilise un point).
const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 1500 → « 1 500 DH » (espace fine insécable entre milliers et devise). */
export function formatPrix(dh: number): string {
  return `${nombre.format(dh)} DH`;
}

/** [120, 80, 45] → « 120 × 80 × 45 mm ». */
export function formatDimensions([l, p, h]: readonly [number, number, number]): string {
  return `${nombre.format(l)} × ${nombre.format(p)} × ${nombre.format(h)} mm`;
}

export const LIBELLE_UNIVERS: Record<Univers, string> = {
  enfants: "Enfants",
  "auto-moto": "Auto & Moto",
};

export const LIBELLE_CATEGORIE: Record<string, string> = {
  jouets: "Jouets",
  "deco-chambre": "Déco chambre",
  rangement: "Rangement",
  veilleuses: "Veilleuses",
  supports: "Supports",
  organiseurs: "Organiseurs",
  "clips-agrafes": "Clips et agrafes",
  boitiers: "Boîtiers",
  accessoires: "Accessoires",
};

export const LIBELLE_VEHICULE: Record<string, string> = {
  moto: "Moto",
  scooter: "Scooter",
  voiture: "Voiture",
};
