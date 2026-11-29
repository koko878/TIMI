import type { Settings } from "@/lib/schemas/settings";

/**
 * Hypothèses du business case (SPEC § 3.2), figées pour les tests de la formule de prix.
 * Volontairement indépendantes de content/settings.json.
 */
export const settingsBusinessCase: Settings = {
  devise: "DH",
  imprimante: {
    modele: "Bambu Lab P2S Combo",
    prix_dh: 11500,
    amortissement_mois: 24,
    puissance_kw: 0.15,
    maintenance_dh_h: 1.5,
    volume_mm: [256, 256, 256],
  },
  energie: { prix_kwh_dh: 1.4 },
  taux_echec: 0.1,
  main_oeuvre_dh_h: 60,
  emballage_dh: 8,
  livraison: { transport_dh: 35, facturee_client_dh: 20 },
  taux_refus: { catalogue: 0.25, personnalise: 0.05 },
  taux_impot_ca: 0.01,
  acompte: 0.3,
  marge_min: 0.3,
  filaments: {
    PLA: { prix_kg_dh: 200, couleurs: [{ slug: "vert", nom: "Vert", hex: "#1FB57A" }] },
    PETG: { prix_kg_dh: 200, couleurs: [{ slug: "noir", nom: "Noir", hex: "#141414" }] },
    ASA: { prix_kg_dh: 220, couleurs: [{ slug: "noir", nom: "Noir", hex: "#141414" }] },
    TPU: { prix_kg_dh: 280, couleurs: [{ slug: "noir", nom: "Noir", hex: "#141414" }] },
  },
};
