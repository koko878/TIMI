import "server-only";
import { formatTaille, LIBELLE_CATEGORIE, LIBELLE_VEHICULE } from "@/lib/format";
import { mediaProduit, photoDetouree, variantePhoto } from "@/lib/chemins";
import { photoDeCouleur, type CompatVehicule, type Produit } from "@/lib/schemas/produit";
import type { Materiau, Settings } from "@/lib/schemas/settings";
import type { PhotoVue, ProduitVue } from "./types";

const INDICATION: Record<Materiau, string> = {
  PLA: "rigide, mat",
  PETG: "intérieur, robuste",
  ASA: "extérieur, anti-UV",
  TPU: "souple",
};

/** Plus petite taille affichée : en dessous, l'objet ne se lit plus sur la planche. */
const ECHELLE_MIN = 0.4;

function libelleVehicule(v: CompatVehicule): string {
  const base = [LIBELLE_VEHICULE[v.type], v.marque, v.modele].filter(Boolean).join(" ");
  if (v.annee_min && v.annee_max) return `${base} (${v.annee_min} à ${v.annee_max})`;
  if (v.annee_min) return `${base} (depuis ${v.annee_min})`;
  if (v.annee_max) return `${base} (jusqu'à ${v.annee_max})`;
  return base;
}

/** Les photos du produit, chacune avec la couleur de filament qu'elle montre. */
function photos(p: Produit): PhotoVue[] {
  return p.medias.photos.map((fichier) => ({
    fichier,
    ...photoDetouree(p.slug, fichier),
    miniature: mediaProduit(p.slug, variantePhoto(fichier, "600")),
    couleur: p.couleurs.find((c) => photoDeCouleur(p, c) === fichier) ?? null,
  }));
}

/** Face avant d'un objet : la plus grande de sa largeur et de sa hauteur. */
function encombrement(p: Produit): number {
  const [l, , h] = p.dimensions_mm;
  return Math.max(l, h);
}

/**
 * Taille d'affichage d'un objet, relative au plus grand objet de son univers (reference,
 * en mm) : 0,4 à 1. « agrandi » quand l'objet est montré plus grand que son échelle réelle.
 */
export function echelleObjet(p: Produit, reference: number): { echelle: number; agrandi: boolean } {
  const taille = encombrement(p);
  if (taille <= 0 || reference <= 0) return { echelle: 1, agrandi: false };
  const ratio = taille / reference;
  return { echelle: Math.max(ECHELLE_MIN, Math.min(1, ratio)), agrandi: ratio < ECHELLE_MIN };
}

/** Plus grand encombrement de chaque univers, la référence des échelles. */
export function referencesUnivers(produits: Produit[]): Map<string, number> {
  const reference = new Map<string, number>();
  for (const p of produits) reference.set(p.univers, Math.max(reference.get(p.univers) ?? 0, encombrement(p)));
  return reference;
}

export function vueProduit(p: Produit, settings: Settings, reference: number): ProduitVue {
  const [l, w, h] = p.dimensions_mm;
  const types = [...new Set(p.compat_vehicules.map((v) => v.type))];
  const materiaux = p.materiaux
    .map((m) => ({
      materiau: m,
      indication: INDICATION[m],
      couleurs: p.couleurs.flatMap((slug) => settings.filaments[m]?.couleurs.filter((c) => c.slug === slug) ?? []),
    }))
    .filter((m) => m.couleurs.length > 0);
  return {
    slug: p.slug,
    univers: p.univers,
    nom: p.nom,
    prix_dh: p.prix_dh,
    description: p.description,
    etiquette:
      p.univers === "enfants"
        ? LIBELLE_CATEGORIE[p.categorie] ?? p.categorie
        : types.map((t) => LIBELLE_VEHICULE[t] ?? t).join(" · "),
    filtres: p.univers === "enfants" ? [p.categorie] : types,
    cotes_mm: l > 0 && w > 0 && h > 0 ? [l, w, h] : null,
    taille: l > 0 && w > 0 && h > 0 ? formatTaille(p.dimensions_mm) : null,
    age_min_ans: p.age_min_ans ?? null,
    vehicules: p.compat_vehicules.filter((v) => v.marque || v.modele || v.annee_min || v.annee_max).map(libelleVehicule),
    materiaux,
    ...echelleObjet(p, reference),
    personnalisable: p.personnalisable,
    photos: photos(p),
    provisoire: p.photos_provisoires,
    options: p.options.map((o) =>
      o.type === "texte"
        ? { label: o.label, supplement_dh: o.supplement_dh, valeurs: [] }
        : {
            label: o.label,
            supplement_dh: 0,
            valeurs: o.valeurs.map((v) => ({ label: v.label, supplement_dh: v.supplement_dh })),
          },
    ),
  };
}

/** Vues de tous les produits publiés d'une liste, à l'échelle du plus grand objet de leur univers. */
export function vuesProduits(produits: Produit[], settings: Settings): ProduitVue[] {
  const reference = referencesUnivers(produits);
  return produits.map((p) => vueProduit(p, settings, reference.get(p.univers) ?? 0));
}
