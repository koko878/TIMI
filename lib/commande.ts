import { z } from "zod";
import { CONTACT } from "./contact";
import { formatPrix } from "./format";
import { MARQUE } from "./marque";
import { panierSchema, totaux } from "./panier";

/**
 * Demande de commande (SPEC § 1.6). En POC, pas de paiement : la demande est
 * enregistrée via l'Edge Function `creer-commande` (Supabase), ou envoyée par
 * WhatsApp. Le total est indicatif : TIMI le recalcule à partir du catalogue
 * avant de confirmer (règle 8).
 *
 * Le schéma est recopié de façon autonome dans
 * supabase/functions/creer-commande/index.ts : garder les deux alignés.
 */

/** Clé sessionStorage de la dernière demande, lue par /commande/confirmation/. */
export const CLE_DERNIERE_DEMANDE = "timi:derniere-demande";

/** Supprime les caractères de contrôle et réduit les espaces (une seule ligne). */
function uneLigne(v: string): string {
  return v
    .replace(/[\u061C\u200B-\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069\uFEFF]/g, "") // bidi, séparateurs et largeur nulle
    .replace(/[\u0000-\u001F\u007F-\u009F]+/g, " ") // contrôles C0 et C1
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalise un mobile marocain en « +2126XXXXXXXX » ou « +2127XXXXXXXX ».
 * Accepte 06…, 07…, 6…, +212 6…, +212 (0)6…, 00212…, 212…, avec espaces,
 * tirets, points ou parenthèses. Renvoie null si le numéro n'est pas valide.
 */
export function normaliserTelephone(brut: string): string | null {
  let n = brut.trim().replace(/[\s  .\-()/]/g, "");
  if (n.startsWith("+")) {
    if (!n.startsWith("+212")) return null; // autre indicatif pays
    n = n.slice(4);
  } else if (n.startsWith("00")) {
    if (!n.startsWith("00212")) return null;
    n = n.slice(5);
  } else if (n.startsWith("212") && n.length >= 12) {
    n = n.slice(3);
  }
  if (n.startsWith("0")) n = n.slice(1); // 06… ou +212 (0)6…
  return /^[67]\d{8}$/.test(n) ? `+212${n}` : null;
}

const telephoneSchema = z
  .string()
  .max(30, "Numéro de téléphone trop long.")
  .transform((v, ctx) => {
    const n = normaliserTelephone(v);
    if (!n) {
      ctx.addIssue({
        code: "custom",
        message: "Veuillez saisir un numéro de mobile marocain valide (06 ou 07).",
      });
      return z.NEVER;
    }
    return n;
  });

function texte(min: number, max: number, libelle: string) {
  return z
    .string()
    .max(max * 2, `${libelle} : ${max} caractères maximum.`)
    .transform(uneLigne)
    .pipe(
      z
        .string()
        .min(min, `${libelle} : ${min} caractères minimum.`)
        .max(max, `${libelle} : ${max} caractères maximum.`),
    );
}

export const clientSchema = z.object({
  nom: texte(2, 80, "Nom"),
  telephone: telephoneSchema,
  ville: texte(2, 60, "Ville"),
  adresse: texte(5, 200, "Adresse"),
});

export const demandeSchema = z.object({
  articles: panierSchema.refine((a) => a.length >= 1, "Votre panier est vide."),
  client: clientSchema,
  consentement: z.literal(true, "Veuillez accepter d'être recontacté pour confirmer la commande."),
  total_affiche_dh: z.number().int().nonnegative().max(1_000_000),
});

export type Demande = z.infer<typeof demandeSchema>;
export type DemandeEntree = z.input<typeof demandeSchema>;

/** Récapitulatif lisible de la demande, prêt à être envoyé par WhatsApp. */
export function messageWhatsApp(d: Demande): string {
  const { sous_total } = totaux(d.articles, 0);
  const livraison = Math.max(0, d.total_affiche_dh - sous_total);
  const articles = d.articles.map(
    (l) =>
      `• ${l.quantite} × ${l.nom} (${l.couleur.nom}, ${l.materiau}) : ${formatPrix(l.prix_unitaire_dh * l.quantite)}`,
  );
  return [
    `Bonjour ${MARQUE.nom},`,
    "",
    "Je souhaite passer la demande de commande suivante :",
    "",
    ...articles,
    "",
    `Sous-total : ${formatPrix(sous_total)}`,
    `Livraison : ${formatPrix(livraison)}`,
    `Total indicatif : ${formatPrix(d.total_affiche_dh)} (à confirmer par ${MARQUE.nom})`,
    "",
    "Mes coordonnées :",
    `Nom : ${d.client.nom}`,
    `Téléphone : ${d.client.telephone}`,
    `Ville : ${d.client.ville}`,
    `Adresse : ${d.client.adresse}`,
    "",
    "Pourriez-vous me recontacter pour confirmer la commande ? Merci.",
  ].join("\n");
}

/** Lien wa.me avec le message prérempli. */
export function lienWhatsApp(message: string, numero: string = CONTACT.whatsapp): string {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export type ResultatEnvoi = { mode: "demo" } | { mode: "supabase"; id: string };

const DELAI_MS = 15_000;

/**
 * Enregistre la demande via l'Edge Function Supabase `creer-commande`.
 * Sans NEXT_PUBLIC_SUPABASE_URL (démo, tests) : renvoie { mode: "demo" } sans réseau.
 * Lève une Error au message en français, affichable tel quel, en cas d'échec.
 */
export async function envoyerDemande(d: Demande, turnstileToken?: string): Promise<ResultatEnvoi> {
  // Références littérales : Next remplace ces variables au build.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url) return { mode: "demo" };
  if (!anon) throw new Error("Le service de commande n'est pas configuré. Veuillez nous écrire sur WhatsApp.");

  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), DELAI_MS);
  let reponse: Response;
  try {
    reponse = await fetch(`${url.replace(/\/+$/, "")}/functions/v1/creer-commande`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: anon,
        Authorization: `Bearer ${anon}`,
      },
      body: JSON.stringify({ demande: d, turnstileToken }),
      signal: controle.signal,
    });
  } catch {
    throw new Error(
      "Impossible d'envoyer votre demande pour le moment. Vérifiez votre connexion, puis réessayez ou écrivez-nous sur WhatsApp.",
    );
  } finally {
    clearTimeout(minuteur);
  }

  let corps: unknown = null;
  try {
    corps = await reponse.json();
  } catch {
    /* corps vide ou non JSON */
  }

  if (!reponse.ok) {
    const erreur =
      corps && typeof corps === "object" && "erreur" in corps && typeof corps.erreur === "string"
        ? corps.erreur
        : null;
    throw new Error(
      erreur ?? "Votre demande n'a pas pu être enregistrée. Veuillez réessayer ou nous écrire sur WhatsApp.",
    );
  }

  const id = corps && typeof corps === "object" && "id" in corps ? corps.id : null;
  if (typeof id !== "string" || id.length === 0) {
    throw new Error("Réponse inattendue du service de commande. Veuillez nous écrire sur WhatsApp.");
  }
  return { mode: "supabase", id };
}
