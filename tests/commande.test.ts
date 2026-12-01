/** Demande de commande (lib/commande.ts) : téléphone, schéma, message et lien WhatsApp. */
import { describe, expect, it } from "vitest";
import { CONTACT } from "@/lib/contact";
import {
  demandeSchema,
  lienWhatsApp,
  messageWhatsApp,
  normaliserTelephone,
  type DemandeEntree,
} from "@/lib/commande";
import { boitier, ligne } from "./fixtures/lignes";

/** formatPrix sépare le montant de « DH » par une espace fine insécable (U+202F). */
const DH = "\u202fDH";

function entree(partiel: Partial<DemandeEntree> = {}, client: Partial<DemandeEntree["client"]> = {}): DemandeEntree {
  return {
    articles: [ligne({ quantite: 2 }), boitier(1)],
    client: {
      nom: "Sara El Amrani",
      telephone: "06 12 34 56 78",
      ville: "Casablanca",
      adresse: "12 rue des Orangers, Maârif",
      ...client,
    },
    consentement: true,
    total_affiche_dh: 2 * 99 + 149 + 20,
    ...partiel,
  };
}

describe("normaliserTelephone", () => {
  it.each([
    ["0612345678", "+212612345678"],
    ["06 12 34 56 78", "+212612345678"],
    ["07-12-34-56-78", "+212712345678"],
    ["06.12.34.56.78", "+212612345678"],
    ["612345678", "+212612345678"],
    ["+212612345678", "+212612345678"],
    ["+212 6 12 34 56 78", "+212612345678"],
    ["+212 (0)6 12 34 56 78", "+212612345678"],
    ["00212712345678", "+212712345678"],
    ["212612345678", "+212612345678"],
    ["  0612345678  ", "+212612345678"],
    ["06\u00a012\u202f34 56 78", "+212612345678"],
  ])("valide : %s → %s", (brut, attendu) => {
    expect(normaliserTelephone(brut)).toBe(attendu);
  });

  it.each([
    ["", "vide"],
    ["12345", "trop court"],
    ["0512345678", "fixe (05)"],
    ["0812345678", "préfixe 08"],
    ["061234567", "9 chiffres avec 0"],
    ["06123456789", "11 chiffres"],
    ["+33612345678", "autre pays"],
    ["0033612345678", "autre pays en 00"],
    ["06 12 34 56 7a", "lettre"],
    ["+212 5 22 00 00 00", "fixe en +212"],
    ["٠٦١٢٣٤٥٦٧٨", "chiffres arabes-indiens"],
  ])("invalide : %s (%s)", (brut) => {
    expect(normaliserTelephone(brut)).toBeNull();
  });
});

describe("demandeSchema", () => {
  it("accepte une demande valide et normalise le téléphone", () => {
    const r = demandeSchema.safeParse(entree());
    expect(r.success).toBe(true);
    expect(r.data?.client.telephone).toBe("+212612345678");
  });

  it("réduit les espaces des champs texte", () => {
    const r = demandeSchema.parse(entree({}, { nom: "  Sara   El\tAmrani  ", adresse: "12 rue\n des Orangers" }));
    expect(r.client.nom).toBe("Sara El Amrani");
    expect(r.client.adresse).toBe("12 rue des Orangers");
  });

  it("consentement obligatoire (vrai littéral)", () => {
    for (const c of [false, undefined, "true", 1]) {
      const r = demandeSchema.safeParse({ ...entree(), consentement: c });
      expect(r.success).toBe(false);
      expect(r.error?.issues.some((i) => i.path[0] === "consentement")).toBe(true);
    }
  });

  it("rejette un panier vide, avec un message en français", () => {
    const r = demandeSchema.safeParse(entree({ articles: [] }));
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Votre panier est vide.");
  });

  it("rejette un article corrompu", () => {
    expect(demandeSchema.safeParse(entree({ articles: [ligne({ quantite: 99 })] })).success).toBe(false);
  });

  it.each([
    ["nom trop court", { nom: "A" }],
    ["nom trop long", { nom: "x".repeat(81) }],
    ["nom vide après nettoyage", { nom: "\u202e\u200b " }],
    ["ville trop courte", { ville: "F" }],
    ["adresse trop courte", { adresse: "rue" }],
    ["adresse trop longue", { adresse: "x".repeat(201) }],
    ["téléphone invalide", { telephone: "12345" }],
    ["téléphone trop long", { telephone: "0".repeat(31) }],
  ])("rejette : %s", (_nom, client) => {
    const r = demandeSchema.safeParse(entree({}, client));
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path[0]).toBe("client");
  });

  it("message d'erreur du téléphone en français, au vouvoiement", () => {
    const r = demandeSchema.safeParse(entree({}, { telephone: "12345" }));
    expect(r.error?.issues[0].message).toMatch(/^Veuillez saisir un numéro de mobile marocain/);
  });

  it("rejette un total négatif ou décimal", () => {
    expect(demandeSchema.safeParse(entree({ total_affiche_dh: -1 })).success).toBe(false);
    expect(demandeSchema.safeParse(entree({ total_affiche_dh: 10.5 })).success).toBe(false);
  });
});

describe("messageWhatsApp", () => {
  const d = demandeSchema.parse(entree());
  const m = messageWhatsApp(d);

  it("contient articles, couleurs, matériaux, quantités et montants", () => {
    expect(m).toContain(`2 × Dragon articulé (Rose bonbon, PLA) : 198${DH}`);
    expect(m).toContain(`1 × Boîtier électronique étanche (Gris acier, ASA) : 149${DH}`);
    expect(m).toContain(`Sous-total : 347${DH}`);
    expect(m).toContain(`Livraison : 20${DH}`);
    expect(m).toMatch(/Total indicatif : 367\s?DH/);
  });

  it("contient les coordonnées normalisées", () => {
    expect(m).toContain("Nom : Sara El Amrani");
    expect(m).toContain("Téléphone : +212612345678");
    expect(m).toContain("Ville : Casablanca");
    expect(m).toContain("Adresse : 12 rue des Orangers, Maârif");
  });

  it("est en français, au vouvoiement", () => {
    expect(m).toMatch(/^Bonjour TIMI,/);
    expect(m).toContain("Pourriez-vous me recontacter");
    expect(m).not.toMatch(/\b(tu|ton|ta|tes)\b/i);
  });

  it("n'emporte ni caractère de contrôle ni contrôle bidi injecté par le client", () => {
    const piege = demandeSchema.parse(
      entree(
        {},
        {
          nom: "Sara\u202e\u0007 El\u200b Amrani\u0000",
          ville: "Casa\u2066blanca\u2069\r\n",
          adresse: "12 rue\u001b[31m des Orangers\u2028\ufeff Maârif\u200f",
        },
      ),
    );
    const msg = messageWhatsApp(piege);
    // Seul le saut de ligne du gabarit est permis.
    expect(msg).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f]/);
    expect(msg).not.toMatch(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u2028\u2029]/);
    // Les coordonnées tiennent chacune sur leur ligne.
    expect(msg).toContain("Nom : Sara El Amrani\n");
    expect(msg).toContain("Ville : Casablanca\n");
    expect(msg).toContain("Adresse : 12 rue [31m des Orangers Maârif\n");
  });

  // Bug connu (voir compte rendu quality) : uneLigne() laisse passer les contrôles C1
  // (U+0080–U+009F, dont NEL U+0085) et la marque de lettre arabe U+061C (contrôle bidi).
  // Quand lib/commande.ts sera corrigé, ce test échouera : remplacer it.fails par it.
  it.fails("retire aussi les contrôles C1 et U+061C", () => {
    const piege = demandeSchema.parse(entree({}, { nom: "Sara\u0085 El\u061c Amrani\u009b" }));
    expect(messageWhatsApp(piege)).not.toMatch(/[\u0080-\u009f\u061c]/);
  });
});

describe("lienWhatsApp", () => {
  it("construit un lien wa.me vers le numéro de contact, texte encodé", () => {
    const message = "Bonjour TIMI,\nTotal : 1 200 DH & +212 6 ? #1 é";
    const lien = lienWhatsApp(message);
    expect(lien.startsWith(`https://wa.me/${CONTACT.whatsapp}?text=`)).toBe(true);
    const texte = lien.slice(lien.indexOf("?text=") + 6);
    expect(texte).not.toMatch(/[\s&#?+]/);
    expect(texte).toContain("%0A");
    expect(texte).toContain("%26");
    expect(texte).toContain("%2B");
    expect(decodeURIComponent(texte)).toBe(message);
    expect(new URL(lien).searchParams.get("text")).toBe(message);
  });

  it("ne garde que les chiffres du numéro", () => {
    expect(lienWhatsApp("x", "+212 6-00 00 00 00")).toBe("https://wa.me/212600000000?text=x");
  });

  it("encode un message complet sans perte", () => {
    const m = messageWhatsApp(demandeSchema.parse(entree()));
    expect(new URL(lienWhatsApp(m)).searchParams.get("text")).toBe(m);
  });
});
