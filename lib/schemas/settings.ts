import { z } from "zod";

/** Matériaux proposés au catalogue. */
export const MATERIAUX = ["PLA", "PETG", "ASA", "TPU"] as const;
export const materiauSchema = z.enum(MATERIAUX);
export type Materiau = z.infer<typeof materiauSchema>;

const slugCouleur = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug de couleur en kebab-case");

export const couleurFilamentSchema = z.object({
  slug: slugCouleur,
  nom: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "couleur hex #RRGGBB"),
});

export const filamentSchema = z.object({
  couleurs: z.array(couleurFilamentSchema),
});

/**
 * content/settings.json : réglages publics du site (SPEC § 3.2).
 * Seulement ce que le site affiche : devise, livraison facturée au client, acompte du personnalisé
 * et couleurs proposées par matériau. Aucun coût interne ici : le repo est public.
 */
export const settingsSchema = z
  .object({
    devise: z.literal("DH"),
    livraison: z.object({ facturee_client_dh: z.number().nonnegative() }).strict(),
    acompte: z.number().min(0).max(1),
    filaments: z.record(materiauSchema, filamentSchema.strict()),
  })
  .strict();

export type Settings = z.infer<typeof settingsSchema>;
export type CouleurFilament = z.infer<typeof couleurFilamentSchema>;
