import type { Univers } from "@/lib/schemas/produit";

/** Un objet du catalogue tel que la vitrine le montre (calculé au build). */
export type ObjetVitrine = {
  slug: string;
  nom: string;
  /** Prix formaté, « 129 DH » avec espace insécable. */
  prix: string;
  univers: Univers;
  libelleUnivers: string;
  /** Lien vers la fiche produit. */
  href: string;
  /** Image fixe (WebP de l'Atelier, ou silhouette SVG provisoire). */
  image: string;
  imageSrcSet: string | null;
  /** true si l'image est un rendu (WebP) et non une silhouette. */
  rendu: boolean;
  /** Modèle 3D publié (GLB), ou null. */
  glb: string | null;
  /** Hauteur réelle de l'objet, en millimètres. */
  hauteurMm: number;
  /** Matière(s) d'impression, « PLA », « ASA »… */
  matiere: string;
  /** Couleurs de filament proposées (en stock), pour les pastilles. */
  couleurs: { nom: string; hex: string }[];
  personnalisable: boolean;
};

/** Humeur d'émail d'un objet : zellige pour Enfants, bleu nuit pour Auto & Moto. */
export function humeur(u: Univers): "zellige" | "nuit" {
  return u === "auto-moto" ? "nuit" : "zellige";
}
