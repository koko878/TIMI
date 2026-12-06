import type { Univers } from "@/lib/schemas/produit";
import type { CouleurFilament, Materiau } from "@/lib/schemas/settings";

/**
 * Vue d'un produit pour les composants clients de la boutique : seulement ce
 * qu'il faut afficher, déjà résolu au build (libellés, couleurs par matériau,
 * échelle relative). Construite par vue.server.ts.
 */
export interface MateriauVue {
  materiau: Materiau;
  /** Usage du matériau, pour aider à choisir (« extérieur, anti-UV »). */
  indication: string;
  couleurs: CouleurFilament[];
}

export interface ProduitVue {
  slug: string;
  univers: Univers;
  nom: string;
  prix_dh: number;
  description: string;
  /** Enfants : catégorie ; Auto & Moto : types de véhicule (« Moto · Scooter »). */
  etiquette: string;
  /** Clés de filtre : la catégorie (Enfants) ou les types de véhicule (Auto & Moto). */
  filtres: string[];
  /** « 220 × 70 × 35 mm », ou null si les cotes ne sont pas connues. */
  dimensions: string | null;
  /** Cotes réelles [longueur, largeur, hauteur] en mm, ou null si inconnues. */
  cotes_mm: [number, number, number] | null;
  age_min_ans: number | null;
  /** Véhicules compatibles détaillés (Auto & Moto). */
  vehicules: string[];
  materiaux: MateriauVue[];
  /** Nom de fichier de l'image fixe (medias.rendus[0], sinon apercu.svg). */
  image: string;
  /** Image fixe prête à afficher (URL avec basePath), et ses tailles quand c'est un rendu WebP. */
  visuel: { src: string; srcSet: string | null; rendu: boolean };
  /** Vignette de l'objet dans chaque couleur (slug de couleur → nom de fichier), pour le panier. */
  vignettes: Record<string, string>;
  /** Couleur de filament dans laquelle l'aperçu WebP a été rendu (slug). */
  couleurApercu: string;
  /**
   * Options de personnalisation (prénom gravé…), demandées sur WhatsApp. Une option à
   * choix (« Lumière ») liste ses valeurs, chacune avec son supplément.
   */
  options: { label: string; supplement_dh: number; valeurs: { label: string; supplement_dh: number }[] }[];
  /** URL du GLB (basePath compris), ou null : la visionneuse 3D n'est alors jamais chargée. */
  glb: string | null;
  /** Taille relative sur l'étagère (0,4 à 1), d'après dimensions_mm. */
  echelle: number;
  /** Vrai quand l'objet est affiché plus grand que son échelle réelle (petite pièce). */
  agrandi: boolean;
  personnalisable: boolean;
}

/** Silhouette vectorielle tirée de l'aperçu SVG, recolorable à la couleur choisie. */
export interface Silhouette {
  viewBox: string;
  chemins: string[];
  trait: string;
  epaisseur: number;
  /** Boîte englobante du dessin, en unités du viewBox : [x0, y0, x1, y1]. */
  boite: [number, number, number, number];
}

export type Silhouettes = Record<string, Silhouette>;
