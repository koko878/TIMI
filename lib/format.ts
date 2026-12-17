import type { Univers } from "./schemas/produit";

// fr-FR : espace fine entre milliers (fr-MA utilise un point).
const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 1500 → « 1 500 DH » (espace fine insécable entre milliers et devise). */
export function formatPrix(dh: number): string {
  return `${nombre.format(dh)} DH`;
}

const centimetres = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/**
 * La plus grande cote d'un objet, en centimètres, avec son sens :
 * [220, 70, 35] → « 22 cm de long », [95, 95, 180] → « 18 cm de haut ».
 * À égalité, la hauteur l'emporte, puis la longueur.
 */
export function formatTaille([l, p, h]: readonly [number, number, number]): string {
  const [mm, sens] = h >= l && h >= p ? [h, "de haut"] : l >= p ? [l, "de long"] : [p, "de large"];
  return `${centimetres.format(mm / 10)} cm ${sens}`;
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
