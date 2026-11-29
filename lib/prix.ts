import type { Settings, Materiau } from "./schemas/settings";
import type { Produit } from "./schemas/produit";

/**
 * Coût de revient et prix de vente (SPEC § 4).
 *
 * Fonctions pures, sans entrée-sortie : importables par le site, l'Atelier et les tests.
 * Les coûts sont renvoyés non arrondis ; l'arrondi est l'affaire de l'affichage.
 * L'amortissement de l'imprimante n'entre pas dans la formule : le business case le traite à part.
 */

export type TypeParcours = "etagere" | "personnalise";

export interface EntreeCout {
  type: TypeParcours;
  /** Temps d'impression (machine), en minutes. */
  minutes_impression: number;
  /** Poids de filament par matériau, en grammes. */
  filament_g: Partial<Record<Materiau, number>>;
  /** Main d'œuvre en minutes (préparation, retrait, finition, emballage), distincte du temps d'impression. */
  main_oeuvre_min: number;
  /** Composants non imprimés (LED, aimants, vis…), en DH. Défaut 0. */
  composants_dh?: number;
}

export interface DetailCout {
  composants: number;
  matiere: number;
  machine: number;
  main_oeuvre: number;
  emballage: number;
  logistique: number;
  impot: number;
  total: number;
}

/** Tolérance pour absorber les erreurs d'arrondi des flottants dans les comparaisons. */
const EPSILON = 1e-9;

/** Construit l'entrée du calcul de coût à partir d'une fiche produit du catalogue. */
export function entreeDepuisProduit(p: Produit): EntreeCout {
  return {
    type: p.type,
    minutes_impression: p.impression.minutes,
    filament_g: { ...p.impression.filament_g },
    main_oeuvre_min: p.impression.main_oeuvre_min,
    composants_dh: p.composants_dh ?? 0,
  };
}

/** Détail du coût de revient pour un prix de vente donné (l'impôt dépend du prix). Valeurs non arrondies. */
export function calculerCout(entree: EntreeCout, prix_dh: number, s: Settings): DetailCout {
  const tauxEchec = s.taux_echec;
  const composants = entree.composants_dh ?? 0;

  // Matière : somme des poids par matériau, majorée du taux d'échec.
  let matiere = 0;
  for (const [m, poids] of Object.entries(entree.filament_g) as [Materiau, number | undefined][]) {
    if (!poids) continue;
    matiere += (poids / 1000) * s.filaments[m].prix_kg_dh * (1 + tauxEchec);
  }

  // Machine : maintenance et énergie par heure d'impression, majorées du taux d'échec.
  const heures = entree.minutes_impression / 60;
  const machine =
    heures * (s.imprimante.maintenance_dh_h + s.imprimante.puissance_kw * s.energie.prix_kwh_dh) * (1 + tauxEchec);

  const main_oeuvre = (entree.main_oeuvre_min / 60) * s.main_oeuvre_dh_h;
  const emballage = s.emballage_dh;

  // Logistique : le transport des colis refusés est réparti sur les colis livrés.
  // En personnalisé, la fabrication perdue sur un refus est aussi répartie (l'acompte limite les refus).
  const transport = s.livraison.transport_dh;
  const facturee = s.livraison.facturee_client_dh;
  let logistique: number;
  if (entree.type === "etagere") {
    logistique = transport / (1 - s.taux_refus.catalogue) - facturee;
  } else {
    const refus = s.taux_refus.personnalise;
    logistique = transport / (1 - refus) + (refus / (1 - refus)) * (composants + matiere + machine) - facturee;
  }

  const impot = prix_dh * s.taux_impot_ca;
  const total = composants + matiere + machine + main_oeuvre + emballage + logistique + impot;

  return { composants, matiere, machine, main_oeuvre, emballage, logistique, impot, total };
}

/** Marge sur le prix de vente : (prix − coût) / prix, en ratio (0,3 = 30 %). */
export function marge(prix_dh: number, cout_total: number): number {
  if (!(prix_dh > 0)) throw new RangeError("le prix doit être strictement positif");
  return (prix_dh - cout_total) / prix_dh;
}

/** Plus petit prix entier se terminant par 9 qui donne une marge d'au moins s.marge_min. */
export function prixConseille(entree: EntreeCout, s: Settings): number {
  // L'impôt est proportionnel au prix : on teste les prix 9, 19, 29… jusqu'au premier qui passe.
  for (let prix = 9; prix < 1_000_000; prix += 10) {
    const cout = calculerCout(entree, prix, s).total;
    if (marge(prix, cout) >= s.marge_min - EPSILON) return prix;
  }
  throw new RangeError("aucun prix raisonnable n'atteint la marge minimale");
}

/**
 * Trois propositions de prix finissant par 9 : conseillé − 10, conseillé, conseillé + 20.
 * La première peut passer sous la marge minimale : c'est voulu, l'Atelier l'affiche en alerte orange.
 * Un prix qui serait nul ou négatif (conseillé à 9 DH) est omis.
 */
export function propositionsPrix(
  entree: EntreeCout,
  s: Settings,
): { prix_dh: number; marge: number; conseille: boolean }[] {
  const conseille = prixConseille(entree, s);
  return [conseille - 10, conseille, conseille + 20]
    .filter((prix) => prix > 0)
    .map((prix) => ({
      prix_dh: prix,
      marge: marge(prix, calculerCout(entree, prix, s).total),
      conseille: prix === conseille,
    }));
}

/** Acompte du personnalisé (s.acompte du total, arrondi au DH supérieur) et solde payé à la livraison. */
export function acompte(total_dh: number, s: Settings): { acompte_dh: number; solde_dh: number } {
  // Arrondi intermédiaire au millionième pour éviter que 100 × 0,3 = 30,000000000000004 donne 31.
  const brut = Math.round(total_dh * s.acompte * 1e6) / 1e6;
  const acompte_dh = Math.ceil(brut);
  return { acompte_dh, solde_dh: total_dh - acompte_dh };
}
