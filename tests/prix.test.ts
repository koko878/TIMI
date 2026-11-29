/**
 * Formule du coût de revient (SPEC § 4) et contrat de lib/prix.ts.
 * Les valeurs attendues sont calculées à la main à partir de la SPEC, pas de l'implémentation.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  acompte,
  calculerCout,
  entreeDepuisProduit,
  marge,
  prixConseille,
  propositionsPrix,
  type EntreeCout,
} from "@/lib/prix";
import { produitSchema } from "@/lib/schemas/produit";
import { settingsSchema } from "@/lib/schemas/settings";
import { settingsBusinessCase as s } from "./fixtures/settings-business-case";

const dragon: EntreeCout = {
  type: "etagere",
  minutes_impression: 180,
  filament_g: { PLA: 60 },
  main_oeuvre_min: 10,
};

/** Quelques entrées variées pour les propriétés. */
const entrees: Record<string, EntreeCout> = {
  dragon,
  "porte-telephone ASA": { type: "etagere", minutes_impression: 95, filament_g: { ASA: 45 }, main_oeuvre_min: 8 },
  "lampe prenom perso": {
    type: "personnalise",
    minutes_impression: 240,
    filament_g: { PLA: 120 },
    main_oeuvre_min: 25,
    composants_dh: 30,
  },
  "petit clip": { type: "etagere", minutes_impression: 12, filament_g: { PETG: 4 }, main_oeuvre_min: 2 },
  "gros rangement": { type: "etagere", minutes_impression: 900, filament_g: { PLA: 450 }, main_oeuvre_min: 30 },
  "multi PLA+TPU perso": {
    type: "personnalise",
    minutes_impression: 300,
    filament_g: { PLA: 80, TPU: 25 },
    main_oeuvre_min: 15,
    composants_dh: 12,
  },
};

const margeA = (e: EntreeCout, prix: number, settings = s) => marge(prix, calculerCout(e, prix, settings).total);

describe("cas de référence : dragon articulé (SPEC § 4)", () => {
  const d = calculerCout(dragon, 99, s);

  it("détail poste par poste", () => {
    expect(d.composants).toBeCloseTo(0, 6);
    expect(d.matiere).toBeCloseTo(13.2, 6); // 0,06 kg × 200 × 1,1
    expect(d.machine).toBeCloseTo(5.643, 6); // 3 h × (1,5 + 0,15 × 1,4) × 1,1
    expect(d.main_oeuvre).toBeCloseTo(10, 6); // 10/60 × 60
    expect(d.emballage).toBeCloseTo(8, 6);
    expect(d.logistique).toBeCloseTo(26.667, 3); // 35 / 0,75 − 20
    expect(d.impot).toBeCloseTo(0.99, 6); // 99 × 1 %
  });

  it("coût ≈ 64,5 DH et total = somme des postes", () => {
    expect(d.total).toBeCloseTo(64.5, 1);
    const somme = d.composants + d.matiere + d.machine + d.main_oeuvre + d.emballage + d.logistique + d.impot;
    expect(d.total).toBeCloseTo(somme, 9);
  });

  it("marge ≈ 35 % (0,3485)", () => {
    expect(marge(99, d.total)).toBeCloseTo(0.3485, 2);
    expect(marge(99, d.total)).toBeCloseTo((99 - 64.5) / 99, 3);
  });

  it("prix conseillé = 99", () => {
    expect(prixConseille(dragon, s)).toBe(99);
  });

  it("l'amortissement de l'imprimante n'entre pas dans la formule", () => {
    const sansAmortissement = { ...s, imprimante: { ...s.imprimante, prix_dh: 999999, amortissement_mois: 1 } };
    expect(calculerCout(dragon, 99, sansAmortissement).total).toBeCloseTo(d.total, 9);
  });

  it("même résultat avec le vrai content/settings.json (garde-fou sur les hypothèses)", () => {
    const brut = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/settings.json"), "utf8"));
    const reel = settingsSchema.parse(brut);
    const r = calculerCout(dragon, 99, reel);
    expect(r.matiere).toBeCloseTo(13.2, 6);
    expect(r.machine).toBeCloseTo(5.643, 6);
    expect(r.main_oeuvre).toBeCloseTo(10, 6);
    expect(r.emballage).toBeCloseTo(8, 6);
    expect(r.logistique).toBeCloseTo(26.667, 3);
    expect(r.impot).toBeCloseTo(0.99, 6);
    expect(r.total).toBeCloseTo(64.5, 1);
    expect(marge(99, r.total)).toBeCloseTo(0.3485, 2);
    expect(prixConseille(dragon, reel)).toBe(99);
  });
});

describe("marge()", () => {
  it("(prix − coût) / prix", () => {
    expect(marge(100, 70)).toBeCloseTo(0.3, 9);
    expect(marge(200, 200)).toBeCloseTo(0, 9);
    expect(marge(100, 120)).toBeCloseTo(-0.2, 9);
  });
});

describe.each(Object.entries(entrees))("propriétés du prix conseillé : %s", (_nom, e) => {
  const p = prixConseille(e, s);

  it("est un entier qui finit par 9", () => {
    expect(Number.isInteger(p)).toBe(true);
    expect(p % 10).toBe(9);
  });

  it("donne une marge ≥ marge_min", () => {
    expect(margeA(e, p)).toBeGreaterThanOrEqual(s.marge_min);
  });

  it("est le plus petit : prix − 10 passe sous marge_min", () => {
    if (p - 10 > 0) expect(margeA(e, p - 10)).toBeLessThan(s.marge_min);
  });

  it("propositionsPrix : 3 prix [conseillé − 10, conseillé, conseillé + 20], un seul conseillé", () => {
    const props = propositionsPrix(e, s);
    expect(props).toHaveLength(3);
    expect(props.map((x) => x.prix_dh)).toEqual([p - 10, p, p + 20]);
    expect(props.filter((x) => x.conseille)).toHaveLength(1);
    expect(props[1].conseille).toBe(true);
    for (const x of props) {
      expect(x.prix_dh % 10).toBe(9);
      expect(x.marge).toBeCloseTo(margeA(e, x.prix_dh), 9);
    }
    expect(props[0].marge).toBeLessThan(s.marge_min);
    expect(props[1].marge).toBeGreaterThanOrEqual(s.marge_min);
    expect(props[2].marge).toBeGreaterThan(props[1].marge);
  });
});

describe("logistique", () => {
  it("étagère : transport / (1 − refus catalogue) − livraison facturée, indépendante des composants", () => {
    const attendu = 35 / (1 - 0.25) - 20;
    expect(calculerCout(dragon, 99, s).logistique).toBeCloseTo(attendu, 9);
    expect(calculerCout({ ...dragon, composants_dh: 50 }, 99, s).logistique).toBeCloseTo(attendu, 9);
  });

  it("personnalisé : calcul à la main avec composants", () => {
    const e: EntreeCout = {
      type: "personnalise",
      minutes_impression: 120,
      filament_g: { PLA: 100 },
      main_oeuvre_min: 20,
      composants_dh: 15,
    };
    const d = calculerCout(e, 149, s);
    const matiere = (100 / 1000) * 200 * 1.1; // 22
    const machine = 2 * (1.5 + 0.15 * 1.4) * 1.1; // 3,762
    expect(d.composants).toBeCloseTo(15, 9);
    expect(d.matiere).toBeCloseTo(matiere, 9);
    expect(d.machine).toBeCloseTo(machine, 9);
    const logistique = 35 / 0.95 + (0.05 / 0.95) * (15 + matiere + machine) - 20; // ≈ 18,9875
    expect(d.logistique).toBeCloseTo(logistique, 9);
    expect(d.logistique).toBeCloseTo(18.9875, 3);
    expect(d.main_oeuvre).toBeCloseTo(20, 9);
    expect(d.impot).toBeCloseTo(1.49, 9);
    expect(d.total).toBeCloseTo(15 + matiere + machine + 20 + 8 + logistique + 1.49, 9);
  });

  it("composants_dh absent = 0", () => {
    const e: EntreeCout = { type: "personnalise", minutes_impression: 60, filament_g: { PLA: 10 }, main_oeuvre_min: 5 };
    const a = calculerCout(e, 59, s);
    const b = calculerCout({ ...e, composants_dh: 0 }, 59, s);
    expect(a.composants).toBe(0);
    expect(a.total).toBeCloseTo(b.total, 9);
  });
});

describe("impôt", () => {
  it("proportionnel au prix, les autres postes ne dépendent pas du prix", () => {
    const a = calculerCout(dragon, 100, s);
    const b = calculerCout(dragon, 200, s);
    expect(a.impot).toBeCloseTo(1, 9);
    expect(b.impot).toBeCloseTo(2, 9);
    expect(b.total - a.total).toBeCloseTo(1, 9);
    for (const k of ["composants", "matiere", "machine", "main_oeuvre", "emballage", "logistique"] as const) {
      expect(b[k]).toBeCloseTo(a[k], 9);
    }
  });
});

describe("acompte (30 % arrondi au DH supérieur) + solde = total", () => {
  it.each([
    [99, 30, 69],
    [100, 30, 70],
    [110, 33, 77],
    [199, 60, 139],
    [299, 90, 209],
    [1, 1, 0],
  ])("total %i → acompte %i, solde %i", (total, a, so) => {
    const r = acompte(total, s);
    expect(r.acompte_dh).toBe(a);
    expect(r.solde_dh).toBe(so);
    expect(r.acompte_dh + r.solde_dh).toBe(total);
  });

  it("acompte ≥ 30 % du total pour toute une plage", () => {
    for (let t = 9; t <= 2000; t += 10) {
      const r = acompte(t, s);
      expect(Number.isInteger(r.acompte_dh)).toBe(true);
      expect(r.acompte_dh).toBeGreaterThanOrEqual(t * 0.3 - 1e-9);
      expect(r.acompte_dh).toBeLessThan(t * 0.3 + 1);
      expect(r.acompte_dh + r.solde_dh).toBe(t);
    }
  });
});

describe("cas limites", () => {
  it("multi-matériaux PLA + TPU : matière = somme par matériau", () => {
    const e: EntreeCout = { type: "etagere", minutes_impression: 60, filament_g: { PLA: 40, TPU: 20 }, main_oeuvre_min: 0 };
    const d = calculerCout(e, 79, s);
    expect(d.matiere).toBeCloseTo(0.04 * 200 * 1.1 + 0.02 * 280 * 1.1, 9); // 8,8 + 6,16
    expect(d.matiere).toBeCloseTo(14.96, 9);
  });

  it("0 g de filament : matière nulle, coût fini, prix conseillé valide", () => {
    for (const filament_g of [{}, { PLA: 0 }]) {
      const e: EntreeCout = { type: "etagere", minutes_impression: 30, filament_g, main_oeuvre_min: 5 };
      const d = calculerCout(e, 59, s);
      expect(d.matiere).toBe(0);
      expect(Number.isFinite(d.total)).toBe(true);
      const p = prixConseille(e, s);
      expect(p % 10).toBe(9);
      expect(margeA(e, p)).toBeGreaterThanOrEqual(s.marge_min);
    }
  });
});

describe("entreeDepuisProduit", () => {
  it("reprend type, minutes, filament, main d'œuvre et composants du produit", () => {
    const p = produitSchema.parse({
      slug: "dragon-articule",
      nom: "Dragon articulé",
      univers: "enfants",
      categorie: "jouets",
      type: "etagere",
      prix_dh: 99,
      description: "Un dragon articulé imprimé d'une seule pièce.",
      materiaux: ["PLA"],
      couleurs: ["vert"],
      impression: { minutes: 180, filament_g: { PLA: 60 }, couleurs_ams: 1, main_oeuvre_min: 10 },
      composants_dh: 0,
      dimensions_mm: [200, 60, 30],
      medias: { rendus: ["studio.webp"], glb: null, photos: [] },
      droits_confirmes: { le: "2026-11-29", par: "hamza" },
      publie: true,
    });
    const e = entreeDepuisProduit(p);
    expect(e.type).toBe("etagere");
    expect(e.minutes_impression).toBe(180);
    expect(e.filament_g).toEqual({ PLA: 60 });
    expect(e.main_oeuvre_min).toBe(10);
    expect(e.composants_dh ?? 0).toBe(0);
    expect(calculerCout(e, 99, s).total).toBeCloseTo(64.5, 1);
  });
});
