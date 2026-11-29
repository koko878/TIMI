import { z } from "zod";

/** Matériaux imprimables sur la P2S (AMS). */
export const MATERIAUX = ["PLA", "PETG", "ASA", "TPU"] as const;
export const materiauSchema = z.enum(MATERIAUX);
export type Materiau = z.infer<typeof materiauSchema>;

const slugCouleur = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug de couleur en kebab-case");
const taux = z.number().min(0).max(0.99);

export const couleurFilamentSchema = z.object({
  slug: slugCouleur,
  nom: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "couleur hex #RRGGBB"),
});

export const filamentSchema = z.object({
  prix_kg_dh: z.number().positive(),
  couleurs: z.array(couleurFilamentSchema),
});

/** content/settings.json : hypothèses du business case (SPEC § 3.2). */
export const settingsSchema = z.object({
  devise: z.literal("DH"),
  imprimante: z.object({
    modele: z.string(),
    prix_dh: z.number().positive(),
    amortissement_mois: z.number().int().positive(),
    puissance_kw: z.number().positive(),
    maintenance_dh_h: z.number().nonnegative(),
    volume_mm: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]),
  }),
  energie: z.object({ prix_kwh_dh: z.number().nonnegative() }),
  taux_echec: taux,
  main_oeuvre_dh_h: z.number().nonnegative(),
  emballage_dh: z.number().nonnegative(),
  livraison: z.object({
    transport_dh: z.number().nonnegative(),
    facturee_client_dh: z.number().nonnegative(),
  }),
  taux_refus: z.object({ catalogue: taux, personnalise: taux }),
  taux_impot_ca: taux,
  acompte: z.number().min(0).max(1),
  marge_min: taux,
  filaments: z.record(materiauSchema, filamentSchema),
});

export type Settings = z.infer<typeof settingsSchema>;
export type CouleurFilament = z.infer<typeof couleurFilamentSchema>;
