import { z } from "zod";
import { materiauSchema } from "./settings";

/**
 * Schéma d'un produit du catalogue (content/products/<slug>.json), SPEC § 3.1.
 * Partagé entre le site et l'Atelier : l'Atelier valide le JSON avant de publier.
 */

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Photo principale publiée par l'Atelier : « photo-1.webp », sans dossier ni variante. */
const nomPhoto = z.string().regex(/^photo-[1-9][0-9]?\.webp$/, "photo-<n>.webp, sans dossier");

export const UNIVERS = ["enfants", "auto-moto"] as const;
export const universSchema = z.enum(UNIVERS);
export type Univers = z.infer<typeof universSchema>;

export const CATEGORIES = {
  enfants: ["jouets", "deco-chambre", "rangement", "veilleuses"],
  "auto-moto": ["supports", "organiseurs", "clips-agrafes", "boitiers", "accessoires"],
} as const satisfies Record<Univers, readonly string[]>;

export const TYPES_VEHICULE = ["moto", "scooter", "voiture"] as const;
export const typeVehiculeSchema = z.enum(TYPES_VEHICULE);

export const compatVehiculeSchema = z.object({
  type: typeVehiculeSchema,
  marque: z.string().min(1).optional(),
  modele: z.string().min(1).optional(),
  annee_min: z.number().int().min(1950).max(2100).optional(),
  annee_max: z.number().int().min(1950).max(2100).optional(),
});

const supplement = z.number().int().default(0);
const valeurChoix = z.object({ id: z.string().regex(kebab), label: z.string().min(1), supplement_dh: supplement });

/** Options du configurateur générique (SPEC § 1.5). Chaque option a un effet sur le prix. */
export const optionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("texte"),
    id: z.string().regex(kebab),
    label: z.string().min(1),
    max: z.number().int().positive().max(40),
    requis: z.boolean().default(true),
    supplement_dh: supplement,
  }),
  z.object({
    type: z.literal("choix"),
    id: z.string().regex(kebab),
    label: z.string().min(1),
    valeurs: z.array(valeurChoix).min(2),
  }),
  z.object({
    type: z.literal("couleurs"),
    id: z.string().regex(kebab),
    label: z.string().min(1),
    valeurs: z.array(valeurChoix).min(1),
  }),
  z.object({
    type: z.literal("taille"),
    id: z.string().regex(kebab),
    label: z.string().min(1),
    valeurs: z.array(valeurChoix.extend({ cm: z.number().positive() })).min(1),
  }),
]);

export const produitSchema = z
  .object({
    slug: z.string().regex(kebab, "slug en kebab-case").max(60),
    nom: z.string().min(2).max(80),
    univers: universSchema,
    categorie: z.string().regex(kebab),
    type: z.enum(["etagere", "personnalise"]),
    personnalisable: z.boolean().default(false),
    prix_dh: z.number().int().positive(),
    description: z.string().min(10).max(1200),
    materiaux: z.array(materiauSchema).min(1),
    /** Slugs de couleurs définis dans content/settings.json (filaments.*.couleurs). */
    couleurs: z.array(z.string().regex(kebab)).min(1),
    /** Encombrement [longueur, largeur, hauteur] en mm : la taille de l'objet, utile au client. */
    dimensions_mm: z.tuple([z.number().nonnegative(), z.number().nonnegative(), z.number().nonnegative()]),
    age_min_ans: z.number().int().min(0).max(18).optional(),
    medias: z.object({
      /**
       * Photos du produit, dans l'ordre (la première est la principale), préparées par
       * atelier/photos/preparer.py : « photo-1.webp » (1600 px, détourée), et à côté
       * « photo-1-800.webp » (détourée), « photo-1-fond.webp » et « photo-1-600.webp » (fond chaux).
       */
      photos: z.array(nomPhoto).min(1),
      /**
       * Photo de l'objet dans chaque couleur proposée (slug de couleur → fichier de `photos`,
       * ou sa position à partir de 1) : la fiche et le panier montrent la couleur choisie
       * (règle 2). Une couleur sans photo est montrée par une pastille, jamais par l'objet
       * d'une autre couleur.
       */
      photos_couleur: z.record(z.string().regex(kebab), z.union([nomPhoto, z.number().int().positive()])).default({}),
    }).strict(),
    /** Photos tirées d'aperçus provisoires, pas de l'objet imprimé : une mention le dit. */
    photos_provisoires: z.boolean().default(false),
    compat_vehicules: z.array(compatVehiculeSchema).default([]),
    options: z.array(optionSchema).default([]),
    droits_confirmes: z.object({ le: z.iso.date(), par: z.string().min(1) }),
    publie: z.boolean(),
  })
  // Strict : un champ inconnu (temps d'impression, poids de filament, coût…) fait échouer
  // la validation ; rien de la cuisine interne de l'atelier n'arrive dans le repo public.
  .strict()
  .superRefine((p, ctx) => {
    const cats = CATEGORIES[p.univers] as readonly string[];
    if (!cats.includes(p.categorie)) {
      ctx.addIssue({ code: "custom", path: ["categorie"], message: `catégorie inconnue pour l'univers ${p.univers} : ${p.categorie}` });
    }
    if (p.univers === "enfants") {
      // Règle 5 : jouets enfants en PLA uniquement.
      if (p.materiaux.some((m) => m !== "PLA")) {
        ctx.addIssue({ code: "custom", path: ["materiaux"], message: "univers Enfants : PLA uniquement" });
      }
      if (p.compat_vehicules.length > 0) {
        ctx.addIssue({ code: "custom", path: ["compat_vehicules"], message: "pas de véhicule dans l'univers Enfants" });
      }
    }
    if (p.univers === "auto-moto" && p.compat_vehicules.length === 0) {
      ctx.addIssue({ code: "custom", path: ["compat_vehicules"], message: "au moins un type de véhicule compatible" });
    }
    if (new Set(p.medias.photos).size !== p.medias.photos.length) {
      ctx.addIssue({ code: "custom", path: ["medias", "photos"], message: "photo en double" });
    }
    for (const [couleur, ref] of Object.entries(p.medias.photos_couleur)) {
      if (!p.couleurs.includes(couleur)) {
        ctx.addIssue({ code: "custom", path: ["medias", "photos_couleur", couleur], message: `couleur ${couleur} absente de couleurs` });
      }
      const connue = typeof ref === "number" ? ref <= p.medias.photos.length : p.medias.photos.includes(ref);
      if (!connue) {
        ctx.addIssue({ code: "custom", path: ["medias", "photos_couleur", couleur], message: `photo inconnue : ${ref}` });
      }
    }
    if (p.personnalisable && p.options.length === 0) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "un produit personnalisable doit définir des options" });
    }
    const ids = p.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "identifiants d'options en double" });
    }
  });

export type Produit = z.infer<typeof produitSchema>;

/** Photo (fichier de `medias.photos`) qui montre l'objet dans cette couleur, ou null. */
export function photoDeCouleur(p: Pick<Produit, "medias">, couleur: string): string | null {
  const ref = p.medias.photos_couleur[couleur];
  if (ref === undefined) return null;
  return typeof ref === "number" ? (p.medias.photos[ref - 1] ?? null) : ref;
}
export type ProduitEntree = z.input<typeof produitSchema>;
export type OptionProduit = z.infer<typeof optionSchema>;
export type CompatVehicule = z.infer<typeof compatVehiculeSchema>;
