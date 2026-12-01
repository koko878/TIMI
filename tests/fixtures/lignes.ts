import type { LignePanier } from "@/lib/panier";

export function ligne(partiel: Partial<LignePanier> = {}): LignePanier {
  return {
    slug: "dragon-articule",
    univers: "enfants",
    nom: "Dragon articulé",
    prix_unitaire_dh: 99,
    quantite: 1,
    couleur: { slug: "rose-bonbon", nom: "Rose bonbon", hex: "#FF5DA2" },
    materiau: "PLA",
    image: "rendu-1.webp",
    ...partiel,
  };
}

export const boitier = (q = 1): LignePanier =>
  ligne({
    slug: "boitier-electronique-etanche",
    univers: "auto-moto",
    nom: "Boîtier électronique étanche",
    prix_unitaire_dh: 149,
    quantite: q,
    couleur: { slug: "gris-acier", nom: "Gris acier", hex: "#6B737B" },
    materiau: "ASA",
  });
