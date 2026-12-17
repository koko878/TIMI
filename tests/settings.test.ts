/** content/settings.json : réglages publics du site (SPEC § 3.2). */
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

  it("contient les réglages publics", () => {
    const s = settingsSchema.parse(brut);
    expect(s.devise).toBe("DH");
    expect(s.livraison.facturee_client_dh).toBe(20);
    expect(s.acompte).toBe(0.3);
  });

  it("refuse toute clé inconnue (aucun coût interne dans le repo public)", () => {
    expect(settingsSchema.safeParse({ ...brut, main_oeuvre_dh_h: 1 }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...brut, livraison: { ...brut.livraison, transport_dh: 1 } }).success).toBe(false);
    expect(
      settingsSchema.safeParse({ ...brut, filaments: { ...brut.filaments, PLA: { ...brut.filaments.PLA, prix_kg_dh: 1 } } })
        .success,
    ).toBe(false);
  });

  it.each(MATERIAUX)("filament %s : au moins une couleur, slugs uniques", (m) => {
    const s = settingsSchema.parse(brut);
    const slugs = s.filaments[m].couleurs.map((c) => c.slug);
    expect(slugs.length).toBeGreaterThan(0);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
