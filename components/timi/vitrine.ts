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
  /** Photo principale détourée (photo-1-800.webp), posée sur l'émail. */
  image: string;
  /** Ses deux tailles (800 et 1600 px). */
  imageSrcSet: string;
  /** Photo provisoire (tirée d'un aperçu, pas de l'objet imprimé) : une mention le dit. */
  provisoire: boolean;
  /** Hauteur réelle de l'objet, en millimètres. */
  hauteurMm: number;
  /** Matière(s) d'impression, « PLA », « ASA »… */
  matiere: string;
  /** Couleurs de filament proposées (en stock), pour les pastilles. */
  couleurs: { nom: string; hex: string }[];
  personnalisable: boolean;
  /** Taille relative de l'objet dans son univers (0,4 à 1), d'après ses cotes. */
  echelle: number;
  /** Vrai quand l'objet est montré plus grand que son échelle réelle (petite pièce). */
  agrandi: boolean;
};

/** Humeur d'émail d'un objet : zellige pour Enfants, bleu nuit pour Auto & Moto. */
export function humeur(u: Univers): "zellige" | "nuit" {
  return u === "auto-moto" ? "nuit" : "zellige";
}
