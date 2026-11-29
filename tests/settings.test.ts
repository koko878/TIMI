/** content/settings.json : schéma et valeurs du business case (SPEC § 3.2). */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MATERIAUX, settingsSchema } from "@/lib/schemas/settings";

const brut = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content/settings.json"), "utf8"));

describe("content/settings.json", () => {
  const res = settingsSchema.safeParse(brut);

  it("passe settingsSchema", () => {
    expect(res.success, res.success ? "" : res.error.message).toBe(true);
  });

  it("contient les valeurs du business case", () => {
    const s = settingsSchema.parse(brut);
    expect(s.devise).toBe("DH");
    expect(s.imprimante.prix_dh).toBe(11500);
    expect(s.imprimante.amortissement_mois).toBe(24);
    expect(s.imprimante.puissance_kw).toBe(0.15);
    expect(s.imprimante.maintenance_dh_h).toBe(1.5);
    expect(s.energie.prix_kwh_dh).toBe(1.4);
    expect(s.taux_echec).toBe(0.1);
    expect(s.main_oeuvre_dh_h).toBe(60);
    expect(s.emballage_dh).toBe(8);
    expect(s.livraison).toEqual({ transport_dh: 35, facturee_client_dh: 20 });
    expect(s.taux_refus).toEqual({ catalogue: 0.25, personnalise: 0.05 });
    expect(s.taux_impot_ca).toBe(0.01);
    expect(s.acompte).toBe(0.3);
    expect(s.marge_min).toBe(0.3);
    expect(s.filaments.PLA.prix_kg_dh).toBe(200);
    expect(s.filaments.PETG.prix_kg_dh).toBe(200);
    expect(s.filaments.ASA.prix_kg_dh).toBe(220);
    expect(s.filaments.TPU.prix_kg_dh).toBe(280);
  });

  it("volume utile d'environ 25 cm de côté", () => {
    const s = settingsSchema.parse(brut);
    for (const d of s.imprimante.volume_mm) {
      expect(d).toBeGreaterThanOrEqual(240);
      expect(d).toBeLessThanOrEqual(260);
    }
  });

  it.each(MATERIAUX)("filament %s : au moins une couleur, slugs uniques", (m) => {
    const s = settingsSchema.parse(brut);
    const slugs = s.filaments[m].couleurs.map((c) => c.slug);
    expect(slugs.length).toBeGreaterThan(0);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
