// Edge Function Supabase (Deno) : enregistre une demande de commande du site.
//
// Flux : navigateur → POST /functions/v1/creer-commande { demande, turnstileToken }
//   1. origine autorisée (ALLOWED_ORIGINS), POST JSON, corps ≤ 16 Ko ;
//   2. jeton Turnstile vérifié auprès de Cloudflare (TURNSTILE_SECRET), avec
//      contrôle du hostname (TURNSTILE_HOSTNAMES) et de l'action « commande » ;
//   3. validation de la demande (copie autonome du schéma de lib/commande.ts) ;
//   4. insertion dans `commandes` avec la clé service_role, statut « recue ».
// Le total reçu est stocké comme INDICATIF : l'Atelier recalcule toujours le
// prix à partir du catalogue avant de confirmer (règle 8).
//
// Secrets de la fonction (supabase secrets set) : ALLOWED_ORIGINS, TURNSTILE_SECRET,
// TURNSTILE_HOSTNAMES. Alertes, facultatives : voir « Alertes à TIMI » plus bas.
// Fournis automatiquement par Supabase : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

import { z } from "npm:zod@4.6.7";

const TAILLE_MAX_OCTETS = 16 * 1024;
const QUANTITE_MAX = 9;
const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
/** Action déclarée par le widget du formulaire de commande (data-action). */
const ACTION_TURNSTILE = "commande";

// ---------------------------------------------------------------------------
// Schéma (à garder aligné sur lib/panier.ts et lib/commande.ts)
// ---------------------------------------------------------------------------
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Classe de caractères construite à partir de points de code ([a, b] = plage). */
function classe(plages: Array<number | [number, number]>, suffixe = ""): RegExp {
  const c = (n: number) => String.fromCharCode(n);
  const corps = plages.map((p) => (Array.isArray(p) ? `${c(p[0])}-${c(p[1])}` : c(p))).join("");
  return new RegExp(`[${corps}]${suffixe}`, "g");
}
// Construites par points de code : certains outils de déploiement décodent les
// échappements unicode du source, ce qui casserait des littéraux de regex.
// Bidi, séparateurs de ligne et caractères de largeur nulle :
const INVISIBLES = classe([0x061c, [0x200b, 0x200f], 0x2028, 0x2029, [0x202a, 0x202e], [0x2066, 0x2069], 0xfeff]);
// Contrôles C0 et C1 :
const CONTROLES = classe([[0x00, 0x1f], [0x7f, 0x9f]], "+");

function uneLigne(v: string): string {
  return v
    .replace(INVISIBLES, "")
    .replace(CONTROLES, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normaliserTelephone(brut: string): string | null {
  let n = brut.trim().replace(/[\s.\-()/]/g, "");
  if (n.startsWith("+")) {
    if (!n.startsWith("+212")) return null;
    n = n.slice(4);
  } else if (n.startsWith("00")) {
    if (!n.startsWith("00212")) return null;
    n = n.slice(5);
  } else if (n.startsWith("212") && n.length >= 12) {
    n = n.slice(3);
  }
  if (n.startsWith("0")) n = n.slice(1);
  return /^[67]\d{8}$/.test(n) ? `+212${n}` : null;
}

function texte(min: number, max: number) {
  return z.string().max(max * 2).transform(uneLigne).pipe(z.string().min(min).max(max));
}

const ligneSchema = z.object({
  slug: z.string().max(60).regex(kebab),
  univers: z.enum(["enfants", "auto-moto"]),
  nom: texte(1, 80),
  prix_unitaire_dh: z.number().int().nonnegative().max(100_000),
  quantite: z.number().int().min(1).max(QUANTITE_MAX),
  couleur: z.object({
    slug: z.string().max(40).regex(kebab),
    nom: texte(1, 40),
    hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  }),
  materiau: z.enum(["PLA", "PETG", "ASA", "TPU"]),
  image: z.string().max(120).regex(/^[a-z0-9][a-z0-9._-]*\.[a-z0-9]+$/),
});

const demandeSchema = z.object({
  articles: z.array(ligneSchema).min(1).max(50),
  client: z.object({
    nom: texte(2, 80),
    telephone: z
      .string()
      .max(30)
      .transform((v, ctx) => {
        const n = normaliserTelephone(v);
        if (!n) {
          ctx.addIssue({ code: "custom", message: "téléphone" });
          return z.NEVER;
        }
        return n;
      }),
    ville: texte(2, 60),
    adresse: texte(5, 200),
  }),
  consentement: z.literal(true),
  total_affiche_dh: z.number().int().nonnegative().max(1_000_000),
});

const corpsSchema = z.object({
  demande: demandeSchema,
  turnstileToken: z.string().min(1).max(2048),
});

// ---------------------------------------------------------------------------
// Réponses
// ---------------------------------------------------------------------------
const MESSAGES = {
  origine: "Origine non autorisée.",
  methode: "Méthode non autorisée.",
  format: "Le format de la demande n'est pas valide.",
  taille: "La demande est trop volumineuse.",
  turnstile: "La vérification anti-robot a échoué. Veuillez recharger la page et réessayer.",
  invalide: "Certaines informations de la demande ne sont pas valides. Veuillez vérifier le formulaire.",
  interne: "Votre demande n'a pas pu être enregistrée. Veuillez réessayer ou nous écrire sur WhatsApp.",
} as const;

/** Variable d'environnement « a,b,c » → ensemble de valeurs non vides. */
function listeEnv(nom: string, normaliser: (v: string) => string = (v) => v): Set<string> {
  return new Set(
    (Deno.env.get(nom) ?? "")
      .split(",")
      .map((v) => normaliser(v.trim()))
      .filter(Boolean),
  );
}

function originesAutorisees(): Set<string> {
  return listeEnv("ALLOWED_ORIGINS", (o) => o.replace(/\/+$/, ""));
}

function entetesCors(origine: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origine,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(statut: number, corps: unknown, cors: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corps), {
    status: statut,
    headers: {
      ...cors,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

const erreur = (statut: number, cle: keyof typeof MESSAGES, cors?: Record<string, string>) =>
  json(statut, { erreur: MESSAGES[cle] }, cors);

// ---------------------------------------------------------------------------
// Turnstile
// ---------------------------------------------------------------------------
async function verifierTurnstile(jeton: string, ip: string | null): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET");
  if (!secret) {
    console.error("creer-commande : TURNSTILE_SECRET absent, demande refusée");
    return false;
  }
  const hotes = listeEnv("TURNSTILE_HOSTNAMES", (h) => h.toLowerCase());
  if (hotes.size === 0) {
    console.error("creer-commande : TURNSTILE_HOSTNAMES vide, demande refusée");
    return false;
  }
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", jeton);
  if (ip) form.append("remoteip", ip);
  try {
    const r = await fetch(SITEVERIFY, { method: "POST", body: form, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return false;
    const resultat = (await r.json()) as { success?: unknown; hostname?: unknown; action?: unknown };
    if (resultat.success !== true) return false;
    // Le jeton doit venir d'un widget servi sur un de nos domaines…
    if (typeof resultat.hostname !== "string" || !hotes.has(resultat.hostname.toLowerCase())) return false;
    // … et, si le widget déclare une action, ce doit être celle de la commande.
    if (resultat.action !== undefined && resultat.action !== "" && resultat.action !== ACTION_TURNSTILE) return false;
    return true;
  } catch {
    console.error("creer-commande : siteverify injoignable");
    return false;
  }
}

// ---------------------------------------------------------------------------
// Alertes à TIMI (email et WhatsApp) après chaque nouvelle demande
// ---------------------------------------------------------------------------
// Loi 09-08 : l'alerte passe par des services tiers. Elle ne contient donc aucune
// donnée personnelle (ni nom, ni téléphone, ni adresse) : seulement la référence,
// le nombre d'articles, le total indicatif et le lien vers la table.
// Chaque canal est facultatif : sans ses secrets, il est ignoré.
//   Email (Resend)       : RESEND_API_KEY, ALERTE_EMAIL, ALERTE_EMAIL_DE (facultatif)
//   WhatsApp (CallMeBot) : ALERTE_WHATSAPP_NUMERO, ALERTE_WHATSAPP_APIKEY
declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void } | undefined;

function lienTable(): string {
  const ref = (Deno.env.get("SUPABASE_URL") ?? "").match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  return ref ? `https://supabase.com/dashboard/project/${ref}/editor` : "https://supabase.com/dashboard";
}

function texteAlerte(id: string, nbArticles: number, total: number): string {
  const articles = `${nbArticles} article${nbArticles > 1 ? "s" : ""}`;
  return `TIMI : nouvelle demande de commande ${id.slice(0, 8)} (${articles}, ${total} DH indicatif). ` +
    `À rappeler pour confirmer. Détails dans Supabase, table commandes : ${lienTable()}`;
}

async function alerterEmail(texte: string): Promise<void> {
  const cle = Deno.env.get("RESEND_API_KEY");
  const a = Deno.env.get("ALERTE_EMAIL");
  if (!cle || !a) return;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("ALERTE_EMAIL_DE") || "TIMI <onboarding@resend.dev>",
      to: [a],
      subject: "TIMI : nouvelle demande de commande",
      text: texte,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) console.error(`creer-commande : alerte email refusée (HTTP ${r.status})`);
}

async function alerterWhatsApp(texte: string): Promise<void> {
  const numero = Deno.env.get("ALERTE_WHATSAPP_NUMERO");
  const cle = Deno.env.get("ALERTE_WHATSAPP_APIKEY");
  if (!numero || !cle) return;
  const url = new URL("https://api.callmebot.com/whatsapp.php");
  url.searchParams.set("phone", numero);
  url.searchParams.set("text", texte);
  url.searchParams.set("apikey", cle);
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) console.error(`creer-commande : alerte WhatsApp refusée (HTTP ${r.status})`);
}

/** Envoie les alertes sans retarder la réponse au client ; un échec n'annule rien. */
function alerter(id: string, nbArticles: number, total: number): void {
  const texte = texteAlerte(id, nbArticles, total);
  const envois = Promise.allSettled([alerterEmail(texte), alerterWhatsApp(texte)]).then((res) => {
    for (const e of res) if (e.status === "rejected") console.error("creer-commande : alerte injoignable");
  });
  if (typeof EdgeRuntime !== "undefined") EdgeRuntime.waitUntil(envois);
}

// ---------------------------------------------------------------------------
// Lecture du corps avec limite stricte (même sans Content-Length)
// ---------------------------------------------------------------------------
async function lireCorps(req: Request): Promise<string | null> {
  const annonce = Number(req.headers.get("content-length") ?? "0");
  if (annonce > TAILLE_MAX_OCTETS) return null;
  if (!req.body) return "";
  const lecteur = req.body.getReader();
  const morceaux: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    total += value.byteLength;
    if (total > TAILLE_MAX_OCTETS) {
      await lecteur.cancel();
      return null;
    }
    morceaux.push(value);
  }
  const tout = new Uint8Array(total);
  let pos = 0;
  for (const m of morceaux) {
    tout.set(m, pos);
    pos += m.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(tout);
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------
Deno.serve(async (req) => {
  const origine = (req.headers.get("origin") ?? "").replace(/\/+$/, "");
  if (!origine || !originesAutorisees().has(origine)) {
    return erreur(403, "origine");
  }
  const cors = entetesCors(origine);

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return erreur(405, "methode", { ...cors, Allow: "POST, OPTIONS" });

  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) return erreur(415, "format", cors);

  let brut: string | null;
  try {
    brut = await lireCorps(req);
  } catch {
    return erreur(400, "format", cors);
  }
  if (brut === null) return erreur(413, "taille", cors);

  let donnees: unknown;
  try {
    donnees = JSON.parse(brut);
  } catch {
    return erreur(400, "format", cors);
  }

  // Turnstile d'abord : on ne valide ni n'insère rien pour un robot.
  const jeton =
    donnees && typeof donnees === "object" && "turnstileToken" in donnees ? donnees.turnstileToken : null;
  if (typeof jeton !== "string" || jeton.length === 0 || jeton.length > 2048) {
    return erreur(403, "turnstile", cors);
  }
  // Seulement l'IP posée par Cloudflare ; x-forwarded-for est falsifiable par le client.
  const ip = req.headers.get("cf-connecting-ip");
  if (!(await verifierTurnstile(jeton, ip))) return erreur(403, "turnstile", cors);

  const analyse = corpsSchema.safeParse(donnees);
  if (!analyse.success) return erreur(422, "invalide", cors);
  const { demande } = analyse.data;

  const url = Deno.env.get("SUPABASE_URL");
  const cle = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !cle) {
    console.error("creer-commande : SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY absent");
    return erreur(500, "interne", cors);
  }

  try {
    const r = await fetch(`${url}/rest/v1/commandes?select=id`, {
      method: "POST",
      headers: {
        apikey: cle,
        Authorization: `Bearer ${cle}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        articles: demande.articles,
        client: demande.client,
        total_affiche: demande.total_affiche_dh, // indicatif, jamais facturé tel quel
        statut: "recue",
        consentement_le: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) {
      // Statut seulement : pas de données personnelles dans les journaux.
      console.error(`creer-commande : insertion refusée (HTTP ${r.status})`);
      return erreur(500, "interne", cors);
    }
    const lignes = (await r.json()) as Array<{ id?: unknown }>;
    const id = lignes?.[0]?.id;
    if (typeof id !== "string") return erreur(500, "interne", cors);
    alerter(id, demande.articles.length, demande.total_affiche_dh);
    return json(201, { id }, cors);
  } catch {
    console.error("creer-commande : base injoignable");
    return erreur(500, "interne", cors);
  }
});
