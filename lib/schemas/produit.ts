import { z } from "zod";
import { materiauSchema } from "./settings";

/**
 * Schéma d'un produit du catalogue (content/products/<slug>.json), SPEC § 3.1.
 * Partagé entre le site et l'Atelier : l'Atelier valide le JSON avant de publier.
 */

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const nomFichier = z.string().regex(/^[a-z0-9][a-z0-9._-]*\.[a-z0-9]+$/, "nom de fichier simple, sans dossier");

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
    impression: z.object({
      minutes: z.number().positive(),
      filament_g: z.partialRecord(materiauSchema, z.number().positive()),
      couleurs_ams: z.number().int().min(1).max(16),
      /** Main d'œuvre (préparation, retrait, finition, emballage) en minutes. */
      main_oeuvre_min: z.number().nonnegative(),
    }),
    /** Composants non imprimés (LED, aimants, vis, inserts…) en DH. */
    composants_dh: z.number().nonnegative().default(0),
    dimensions_mm: z.tuple([z.number().nonnegative(), z.number().nonnegative(), z.number().nonnegative()]),
    age_min_ans: z.number().int().min(0).max(18).optional(),
    medias: z.object({
      rendus: z.array(nomFichier),
      glb: nomFichier.nullable().default(null),
      photos: z.array(nomFichier).default([]),
      /**
       * Vignette de l'objet dans chaque couleur proposée (slug de couleur → fichier,
       * « apercu-rose-bonbon-600.webp ») : panier, demande et reçu montrent la couleur choisie.
       */
      vignettes: z.record(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), nomFichier).default({}),
    }),
    compat_vehicules: z.array(compatVehiculeSchema).default([]),
    options: z.array(optionSchema).default([]),
    droits_confirmes: z.object({ le: z.iso.date(), par: z.string().min(1) }),
    publie: z.boolean(),
  })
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
    for (const m of Object.keys(p.impression.filament_g)) {
      if (!p.materiaux.includes(m as (typeof p.materiaux)[number])) {
        ctx.addIssue({ code: "custom", path: ["impression", "filament_g", m], message: `filament ${m} absent de materiaux` });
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
export type ProduitEntree = z.input<typeof produitSchema>;
export type OptionProduit = z.infer<typeof optionSchema>;
export type CompatVehicule = z.infer<typeof compatVehiculeSchema>;
