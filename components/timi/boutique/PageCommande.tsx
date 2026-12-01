"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, LoaderCircle, ShoppingBag } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Turnstile, TURNSTILE_ACTIF, type TurnstileHandle } from "../Turnstile";
import {
  CLE_DERNIERE_DEMANDE,
  clientSchema,
  demandeSchema,
  envoyerDemande,
  lienWhatsApp,
  messageWhatsApp,
  type Demande,
  type ResultatEnvoi,
} from "@/lib/commande";
import { formatPrix } from "@/lib/format";
import { cn } from "@/lib/utils";
import { universDesLignes, usePanier } from "../panier/FournisseurPanier";
import { CadreBoutique } from "./CadreBoutique";
import { LigneArticle } from "./LigneArticle";

/** Ce que /commande/confirmation/ relit dans sessionStorage. */
export interface DemandeEnregistree {
  demande: Demande;
  envoi: ResultatEnvoi;
  /** Date ISO de l'envoi. */
  le: string;
}

type Champ = "nom" | "telephone" | "ville" | "adresse" | "consentement";
const CHAMPS: Champ[] = ["nom", "telephone", "ville", "adresse", "consentement"];
const ETIQUETTES: Record<Champ, string> = {
  nom: "Nom et prénom",
  telephone: "Téléphone WhatsApp",
  ville: "Ville",
  adresse: "Adresse de livraison",
  consentement: "Accord pour être recontacté",
};

type Valeurs = { nom: string; telephone: string; ville: string; adresse: string; consentement: boolean };
type Erreurs = Partial<Record<Champ | "articles" | "envoi", string>>;

/**
 * /commande/ : récapitulatif modifiable du panier et coordonnées. La demande
 * est sans paiement : TIMI rappelle pour confirmer (POC, SPEC § 1.6).
 */
export function PageCommande() {
  const { lignes, pret, totaux, changerQuantite, retirer, vider } = usePanier();
  const router = useRouter();
  const univers = universDesLignes(lignes);
  const id = useId();
  const resume = useRef<HTMLDivElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  /** Vrai entre l'appui et le relâchement du pointeur sur un bouton du formulaire. */
  const viseBouton = useRef(false);

  const [v, setV] = useState<Valeurs>({ nom: "", telephone: "", ville: "", adresse: "", consentement: false });
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [resumeVisible, setResumeVisible] = useState(false);
  const [jeton, setJeton] = useState<string | null>(null);
  const [etat, setEtat] = useState<"saisie" | "envoi" | "envoye">("saisie");

  function valider(): Demande | null {
    const res = demandeSchema.safeParse({
      articles: lignes,
      client: { nom: v.nom, telephone: v.telephone, ville: v.ville, adresse: v.adresse },
      consentement: v.consentement,
      total_affiche_dh: totaux.total,
    });
    if (res.success) {
      setErreurs({});
      return res.data;
    }
    const e: Erreurs = {};
    for (const issue of res.error.issues) {
      const [racine, champ] = issue.path;
      const cle = (racine === "client" ? champ : racine) as keyof Erreurs;
      if (cle && !e[cle]) e[cle] = issue.message;
    }
    setErreurs(e);
    setResumeVisible(true);
    // Le résumé reçoit le focus : il liste chaque erreur avec un lien vers son champ.
    requestAnimationFrame(() => resume.current?.focus());
    return null;
  }

  /**
   * À la sortie d'un champ déjà signalé, on revalide pour effacer ou préciser
   * l'erreur. Un champ jamais signalé n'affiche rien avant l'envoi : un message
   * qui apparaît au blur décalerait le bouton au moment où on le vise.
   */
  function validerChamp(champ: Exclude<Champ, "consentement">) {
    // Le champ perd le focus parce qu'on appuie sur un bouton (« Envoyer ma demande ») :
    // revalider maintenant retirerait le résumé et ferait remonter le bouton avant le
    // relâchement, et le clic serait perdu. L'envoi revalide tout de toute façon.
    if (viseBouton.current) return;
    if (!erreurs[champ]) return;
    const res = clientSchema.shape[champ].safeParse(v[champ]);
    setErreurs((e) => ({ ...e, [champ]: res.success ? undefined : res.error.issues[0]?.message }));
  }

  function maj<K extends keyof Valeurs>(champ: K, valeur: Valeurs[K]) {
    setV((x) => ({ ...x, [champ]: valeur }));
    if (champ === "consentement" && valeur) setErreurs((e) => ({ ...e, consentement: undefined }));
  }

  async function envoyer(ev: React.FormEvent) {
    ev.preventDefault();
    if (etat !== "saisie") return;
    const d = valider();
    if (!d) return;
    if (TURNSTILE_ACTIF && !jeton) {
      setErreurs({ envoi: "La vérification anti-robot n'est pas terminée. Patientez un instant, puis renvoyez." });
      return;
    }
    setEtat("envoi");
    try {
      const envoi = await envoyerDemande(d, jeton ?? undefined);
      const enregistree: DemandeEnregistree = { demande: d, envoi, le: new Date().toISOString() };
      try {
        window.sessionStorage.setItem(CLE_DERNIERE_DEMANDE, JSON.stringify(enregistree));
      } catch {
        /* stockage indisponible : la confirmation affichera son état vide */
      }
      setEtat("envoye");
      router.push("/commande/confirmation/");
      vider();
    } catch (e) {
      setEtat("saisie");
      setJeton(null);
      turnstile.current?.reset();
      setErreurs({
        envoi: e instanceof Error ? e.message : "Votre demande n'a pas pu être envoyée. Écrivez-nous sur WhatsApp.",
      });
    }
  }

  function parWhatsApp() {
    const d = valider();
    if (!d) return;
    window.open(lienWhatsApp(messageWhatsApp(d)), "_blank", "noopener,noreferrer");
  }

  const listeErreurs = CHAMPS.filter((c) => erreurs[c]);

  return (
    <CadreBoutique univers={univers} source="panier">
      <main className="mx-auto max-w-[1180px] px-4 pt-2 sm:px-10 sm:pt-4">
        <h1 className="mb-3 text-[48px] leading-[0.95] font-extrabold tracking-[-2px] sm:text-[68px] sm:tracking-[-2.5px]">
          Votre demande.
        </h1>
        <p className="mb-8 max-w-[60ch] text-lg leading-[1.45] text-muted-foreground sm:mb-12 sm:text-xl">
          Vérifiez vos objets et laissez vos coordonnées : TIMI vous rappelle pour confirmer. Aucun paiement en ligne, vous
          payez à la livraison.
        </p>

        {!pret || etat === "envoye" ? (
          <p role="status" className="flex items-center gap-3 py-10 text-lg text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
            {etat === "envoye" ? "Demande envoyée, préparation du récapitulatif…" : "Chargement de votre panier…"}
          </p>
        ) : lignes.length === 0 ? (
          <PanierVide />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
            {/* Récapitulatif : en premier sur mobile, à droite et collé sur desktop. */}
            <section
              aria-labelledby={`${id}-recap`}
              className="bordure order-1 self-start rounded-[28px] bg-card p-5 sm:p-7 lg:sticky lg:top-6 lg:order-2"
            >
              <h2 id={`${id}-recap`} className="mb-5 text-2xl font-extrabold tracking-[-0.5px]">
                Vos objets
              </h2>
              <ul className="space-y-5">
                {lignes.map((l) => (
                  <LigneArticle
                    key={`${l.slug}|${l.couleur.slug}|${l.materiau}`}
                    ligne={l}
                    onQuantite={changerQuantite}
                    onRetirer={retirer}
                  />
                ))}
              </ul>
              <dl className="mt-6 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 border-t-(length:--border-width) border-border pt-4 text-base">
                <dt className="text-muted-foreground">Sous-total</dt>
                <dd className="text-right font-mono tabular-nums">{formatPrix(totaux.sous_total)}</dd>
                <dt className="text-muted-foreground">Livraison</dt>
                <dd className="text-right font-mono tabular-nums">{formatPrix(totaux.livraison)}</dd>
                <dt className="pt-2 text-lg font-extrabold">Total indicatif</dt>
                <dd
                  className="pt-2 text-right font-mono text-2xl font-bold tabular-nums auto-moto:text-neon"
                  data-testid="total-commande"
                >
                  {formatPrix(totaux.total)}
                </dd>
              </dl>
              <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-[15px] leading-snug text-muted-foreground auto-moto:bg-nuit">
                Le montant est confirmé par TIMI au téléphone, d&apos;après le catalogue. Vous le payez au livreur.
              </p>
            </section>

            <form
              noValidate
              onSubmit={envoyer}
              onPointerDownCapture={(e) => {
                if (!(e.target instanceof Element) || !e.target.closest("button")) return;
                viseBouton.current = true;
                const relacher = () => {
                  // Après le clic (qui suit le relâchement), les blurs revalident à nouveau.
                  window.setTimeout(() => (viseBouton.current = false), 0);
                  window.removeEventListener("pointerup", relacher);
                  window.removeEventListener("pointercancel", relacher);
                };
                window.addEventListener("pointerup", relacher);
                window.addEventListener("pointercancel", relacher);
              }}
              aria-labelledby={`${id}-coord`}
              className="order-2 flex flex-col gap-5 lg:order-1"
              data-testid="formulaire-commande"
            >
              <h2 id={`${id}-coord`} className="text-2xl font-extrabold tracking-[-0.5px]">
                Vos coordonnées
              </h2>

              {resumeVisible && listeErreurs.length > 0 && (
                <div
                  ref={resume}
                  tabIndex={-1}
                  role="alert"
                  aria-labelledby={`${id}-resume`}
                  className="rounded-[20px] border-2 border-destructive bg-card p-5 outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring"
                  data-testid="resume-erreurs"
                >
                  <p id={`${id}-resume`} className="mb-2 font-bold">
                    {listeErreurs.length > 1
                      ? `${listeErreurs.length} champs sont à compléter :`
                      : "Un champ est à compléter :"}
                  </p>
                  <ul className="list-disc space-y-1 pl-5">
                    {listeErreurs.map((c) => (
                      <li key={c}>
                        <a href={`#${id}-${c}`} className="underline underline-offset-4 hover:no-underline">
                          {ETIQUETTES[c]} : {erreurs[c]?.replace(/^(Nom|Ville|Adresse) : /, "")}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Champ
                id={`${id}-nom`}
                label={ETIQUETTES.nom}
                erreur={erreurs.nom}
                input={{
                  value: v.nom,
                  onChange: (e) => maj("nom", e.target.value),
                  onBlur: () => validerChamp("nom"),
                  autoComplete: "name",
                  maxLength: 80,
                  name: "nom",
                }}
              />
              <Champ
                id={`${id}-telephone`}
                label={ETIQUETTES.telephone}
                aide="Un mobile marocain, par exemple 06 12 34 56 78. TIMI vous rappelle ou vous écrit sur ce numéro."
                erreur={erreurs.telephone}
                input={{
                  value: v.telephone,
                  onChange: (e) => maj("telephone", e.target.value),
                  onBlur: () => validerChamp("telephone"),
                  type: "tel",
                  inputMode: "tel",
                  autoComplete: "tel",
                  maxLength: 30,
                  name: "telephone",
                }}
              />
              <Champ
                id={`${id}-ville`}
                label={ETIQUETTES.ville}
                erreur={erreurs.ville}
                input={{
                  value: v.ville,
                  onChange: (e) => maj("ville", e.target.value),
                  onBlur: () => validerChamp("ville"),
                  autoComplete: "address-level2",
                  maxLength: 60,
                  name: "ville",
                }}
              />
              <Champ
                id={`${id}-adresse`}
                label={ETIQUETTES.adresse}
                aide="Rue, numéro, quartier et un repère si besoin."
                erreur={erreurs.adresse}
                multiligne
                input={{
                  value: v.adresse,
                  onChange: (e) => maj("adresse", e.target.value),
                  onBlur: () => validerChamp("adresse"),
                  autoComplete: "street-address",
                  maxLength: 200,
                  name: "adresse",
                }}
              />

              <div className="flex flex-col gap-2">
                <label
                  htmlFor={`${id}-consentement`}
                  className={cn(
                    "flex cursor-pointer gap-3.5 rounded-[20px] border-(length:--border-width) p-4 transition-colors",
                    erreurs.consentement ? "border-destructive" : "border-input",
                    "has-[:checked]:bg-muted"
                  )}
                >
                  <input
                    id={`${id}-consentement`}
                    type="checkbox"
                    name="consentement"
                    checked={v.consentement}
                    onChange={(e) => maj("consentement", e.target.checked)}
                    aria-invalid={erreurs.consentement ? true : undefined}
                    aria-describedby={erreurs.consentement ? `${id}-consentement-err` : undefined}
                    className="peer masque"
                  />
                  <span
                    aria-hidden="true"
                    className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-[7px] border-(length:--border-width) border-input bg-card text-transparent transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring auto-moto:bg-nuit"
                  >
                    <Check className="size-4" strokeWidth={3.5} />
                  </span>
                  <span className="text-[15px] leading-normal">
                    J&apos;accepte que TIMI utilise ces coordonnées uniquement pour me rappeler, confirmer et livrer cette
                    commande, conformément à la loi 09-08 sur la protection des données personnelles. Je peux demander
                    leur consultation, leur correction ou leur suppression à tout moment sur WhatsApp.
                  </span>
                </label>
                {erreurs.consentement && <MessageErreur id={`${id}-consentement-err`}>{erreurs.consentement}</MessageErreur>}
              </div>

              <Turnstile
                ref={turnstile}
                action="commande"
                theme={univers === "auto-moto" ? "dark" : "light"}
                onToken={setJeton}
                onExpire={() => setJeton(null)}
              />

              {erreurs.envoi && (
                <div role="alert" className="rounded-[20px] border-2 border-destructive bg-card p-5" data-testid="erreur-envoi">
                  <p className="font-bold">La demande n&apos;est pas partie.</p>
                  <p className="mt-1 text-[15px] leading-normal">{erreurs.envoi}</p>
                  <button type="button" onClick={parWhatsApp} className="bouton-plein mt-4 w-full sm:w-auto">
                    Envoyer par WhatsApp à la place
                  </button>
                </div>
              )}

              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="bouton-plein flex-1"
                  aria-disabled={etat === "envoi" || undefined}
                  data-testid="envoyer-demande"
                >
                  {etat === "envoi" ? (
                    <>
                      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
                      Envoi en cours…
                    </>
                  ) : (
                    "Envoyer ma demande"
                  )}
                </button>
                <button type="button" onClick={parWhatsApp} className="bouton-contour flex-1" data-testid="envoyer-whatsapp">
                  Envoyer par WhatsApp
                  <ArrowUpRight aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
                  <span className="masque"> (nouvel onglet)</span>
                </button>
              </div>
              <p className="text-[14px] leading-snug text-muted-foreground">
                Aucun paiement maintenant. Vos coordonnées servent seulement à traiter cette demande.
              </p>
            </form>
          </div>
        )}
      </main>
    </CadreBoutique>
  );
}

function MessageErreur({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-start gap-2 text-[15px] font-semibold text-destructive">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      {children}
    </p>
  );
}

function Champ({
  id,
  label,
  aide,
  erreur,
  multiligne = false,
  input,
}: {
  id: string;
  label: string;
  aide?: string;
  erreur?: string;
  multiligne?: boolean;
  input: React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement>;
}) {
  const decrit = [aide ? `${id}-aide` : null, erreur ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const commun = {
    id,
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": decrit,
    required: true,
    className: "champ",
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-bold">
        {label}
      </label>
      {aide && (
        <p id={`${id}-aide`} className="-mt-1 text-[14px] leading-snug text-muted-foreground">
          {aide}
        </p>
      )}
      {multiligne ? <textarea rows={2} {...input} {...commun} className="champ resize-y" /> : <input {...input} {...commun} />}
      {erreur && <MessageErreur id={`${id}-err`}>{erreur}</MessageErreur>}
    </div>
  );
}

function PanierVide() {
  return (
    <div className="bordure flex flex-col items-start gap-5 rounded-[28px] bg-card p-6 sm:p-10" data-testid="commande-vide">
      <span aria-hidden="true" className="bordure grid size-16 place-items-center rounded-full bg-soleil text-encre">
        <ShoppingBag className="size-7" strokeWidth={2} />
      </span>
      <p className="text-2xl font-extrabold tracking-[-0.5px]">Votre panier est vide.</p>
      <p className="max-w-[52ch] text-[17px] leading-normal text-muted-foreground">
        Choisissez d&apos;abord un objet sur l&apos;une des étagères, puis revenez ici pour envoyer votre demande.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/enfants/etagere/" className="bouton-plein">
          Étagère Enfants
        </Link>
        <Link href="/auto-moto/etagere/" className="bouton-contour">
          Étagère Auto &amp; Moto
        </Link>
      </div>
    </div>
  );
}
