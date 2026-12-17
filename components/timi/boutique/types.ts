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
  /** Plus grande cote, en cm et avec son sens (« 22 cm de long »), ou null si inconnue. */
  taille: string | null;
  /** Cotes réelles [longueur, largeur, hauteur] en mm, ou null si inconnues. */
  cotes_mm: [number, number, number] | null;
  age_min_ans: number | null;
  /** Véhicules compatibles détaillés (Auto & Moto). */
  vehicules: string[];
  materiaux: MateriauVue[];
  /**
   * Photos du produit, dans l'ordre (la première est la principale) : la photo détourée
   * (800 et 1600 px), la miniature sur fond chaux, et la couleur de filament qu'elle
   * montre quand elle est connue (slug), sinon null.
   */
  photos: PhotoVue[];
  /** Photos tirées d'aperçus provisoires, pas de l'objet imprimé : une mention le dit. */
  provisoire: boolean;
  /**
   * Options de personnalisation (prénom gravé…), demandées sur WhatsApp. Une option à
   * choix (« Lumière ») liste ses valeurs, chacune avec son supplément.
   */
  options: { label: string; supplement_dh: number; valeurs: { label: string; supplement_dh: number }[] }[];
  /** Taille relative sur l'étagère (0,4 à 1), d'après dimensions_mm. */
  echelle: number;
  /** Vrai quand l'objet est affiché plus grand que son échelle réelle (petite pièce). */
  agrandi: boolean;
  personnalisable: boolean;
}

export interface PhotoVue {
  /** Nom du fichier publié (« photo-2.webp »). */
  fichier: string;
  /** Photo détourée, variante légère (800 px), basePath compris. */
  src: string;
  srcSet: string;
  /** Miniature sur fond chaux (600 px), basePath compris. */
  miniature: string;
  /** Couleur de filament montrée par la photo (slug), ou null si elle n'est pas renseignée. */
  couleur: string | null;
}
