"use client";

import Link from "next/link";
import { ArrowUpRight, CircleCheck, Info } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { CLE_DERNIERE_DEMANDE, demandeSchema, lienWhatsApp, messageWhatsApp } from "@/lib/commande";
import { formatPrix } from "@/lib/format";
import { totaux } from "@/lib/panier";
import { universSchema } from "@/lib/schemas/produit";
import { cn } from "@/lib/utils";
import { universDesLignes } from "../panier/FournisseurPanier";
import { CadreBoutique } from "./CadreBoutique";
import { LigneArticle } from "./LigneArticle";
import type { DemandeEnregistree } from "./PageCommande";

const sansAbonnement = () => () => {};
function lireSession(): string | null {
  try {
    return window.sessionStorage.getItem(CLE_DERNIERE_DEMANDE);
  } catch {
    return null;
  }
}
const lireSessionServeur = () => undefined;

/** Relit la dernière demande sans confiance (sessionStorage). */
function analyser(brut: string | null): DemandeEnregistree | null {
  if (!brut) return null;
  try {
    const o = JSON.parse(brut);
    const demande = demandeSchema.safeParse(o?.demande);
    if (!demande.success) return null;
    const envoi =
      o?.envoi?.mode === "supabase" && typeof o.envoi.id === "string"
        ? ({ mode: "supabase", id: o.envoi.id } as const)
        : ({ mode: "demo" } as const);
    const le = typeof o?.le === "string" && !Number.isNaN(Date.parse(o.le)) ? o.le : new Date().toISOString();
    return { demande: demande.data, envoi, le };
  } catch {
    return null;
  }
}

const dateLongue = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short" });

/** « +212612345678 » → « +212 6 12 34 56 78 ». */
function formatTelephone(t: string): string {
  const m = /^\+212(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(t);
  return m ? `+212 ${m.slice(1).join(" ")}` : t;
}

/** Couleurs des bandes du reçu : les filaments commandés, complétés par la palette de l'univers. */
function bandes(couleurs: string[], autoMoto: boolean): string[] {
  const palette = autoMoto ? ["#C6FF3D", "#6B737B", "#E8E8E3", "#1E2227"] : ["#FF5DA2", "#FFC93C", "#3D5AFE", "#1FB57A"];
  const uniques = [...new Set(couleurs.map((c) => c.toUpperCase()))].slice(0, 4);
  return [...uniques, ...palette.filter((p) => !uniques.includes(p))].slice(0, 4);
}

/**
 * Reçu de la demande (maquette Confirmation, composant « Receipt ») :
 * articles, coordonnées, totaux indicatifs et suivi en 5 étapes.
 */
export function Recu() {
  const brut = useSyncExternalStore(sansAbonnement, lireSession, lireSessionServeur);
  const enregistree = useMemo(() => (brut === undefined ? undefined : analyser(brut)), [brut]);
  const univers = enregistree ? universDesLignes(enregistree.demande.articles) : undefined;

  return (
    <CadreBoutique univers={univers} source="demande">
      <main className="px-4 pt-2 sm:px-10 sm:pt-4">
        {enregistree === undefined ? (
          <p role="status" className="mx-auto max-w-[860px] py-10 text-lg text-muted-foreground">
            Chargement du récapitulatif…
          </p>
        ) : enregistree === null ? (
          <AucuneDemande />
        ) : (
          <Ticket e={enregistree} />
        )}
      </main>
    </CadreBoutique>
  );
}

function Ticket({ e }: { e: DemandeEnregistree }) {
  const { demande, envoi } = e;
  const u = universDesLignes(demande.articles);
  const autoMoto = u === "auto-moto";
  const enfants = !autoMoto;
  const { sous_total } = totaux(demande.articles, 0);
  const livraison = Math.max(0, demande.total_affiche_dh - sous_total);
  const demo = envoi.mode === "demo";
  const retour = u && universSchema.safeParse(u).success ? `/${u}/etagere/` : "/";
  const whatsapp = lienWhatsApp(messageWhatsApp(demande));

  const etapes: { nom: string; etat: "fait" | "saute" | "a-venir"; note?: string }[] = [
    { nom: "Demande reçue", etat: demo ? "a-venir" : "fait", note: demo ? "à envoyer par WhatsApp" : undefined },
    { nom: "Design 3D", etat: "saute", note: "déjà prêt" },
    { nom: "Votre validation", etat: "saute", note: "déjà prête" },
    { nom: "Impression", etat: "a-venir", note: "après l'appel" },
    { nom: "Livraison", etat: "a-venir" },
  ];

  return (
    <article
      className="bordure mx-auto max-w-[860px] overflow-hidden rounded-[28px] bg-card sm:rounded-[36px] auto-moto:border-trait"
      aria-labelledby="titre-recu"
      data-testid="recu"
    >
      <div aria-hidden="true" className="flex h-3.5 border-b-(length:--border-width) border-border">
        {bandes(
          demande.articles.map((a) => a.couleur.hex),
          autoMoto
        ).map((c, i) => (
          <span key={i} className="flex-1" style={{ backgroundColor: c }} />
        ))}
      </div>

      <div className="flex flex-col gap-8 p-5 sm:gap-9 sm:p-10">
        <div className="flex flex-col gap-4">
          <span
            className={cn(
              "inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-[15px] font-bold",
              demo
                ? "bordure bg-soleil text-encre auto-moto:border-0"
                : "bordure bg-[#DDF6EA] text-encre auto-moto:border-0 auto-moto:bg-neon auto-moto:text-nuit"
            )}
          >
            {demo ? (
              <Info aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
            ) : (
              <CircleCheck aria-hidden="true" className="size-[18px] text-vert-ombre auto-moto:text-nuit" strokeWidth={2.5} />
            )}
            {demo ? "Démonstration : demande non transmise" : "Demande reçue"}
          </span>
          <h1 id="titre-recu" className="text-[40px] leading-[0.98] font-extrabold tracking-[-1.5px] text-balance sm:text-[56px] sm:tracking-[-2px]">
            {demo ? "Votre demande est prête." : "Merci, votre demande est bien arrivée."}
          </h1>
          <ul className="flex flex-wrap gap-2 font-mono text-[13px]">
            {!demo && (
              <li className="rounded-[10px] bg-muted px-3 py-1.5 auto-moto:bg-nuit">
                Demande n° {envoi.id.slice(0, 8).toUpperCase()}
              </li>
            )}
            <li className="rounded-[10px] bg-muted px-3 py-1.5 auto-moto:bg-nuit">{dateLongue.format(new Date(e.le))}</li>
            <li className="rounded-[10px] bg-muted px-3 py-1.5 auto-moto:bg-nuit">Sans paiement en ligne</li>
          </ul>
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
            {demo ? (
              <>
                Ce site est une démonstration : votre demande n&apos;a été transmise à personne. Pour que TIMI la reçoive,
                envoyez-la par WhatsApp, le récapitulatif est déjà rédigé.
              </>
            ) : (
              <>
                Demande sans paiement : TIMI vous rappelle au{" "}
                <strong className="text-foreground">{formatTelephone(demande.client.telephone)}</strong> pour confirmer les
                couleurs, le prix et la livraison. Rien n&apos;est imprimé avant votre accord.
              </>
            )}
          </p>
          {demo && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="bouton-plein self-start">
              Envoyer la demande par WhatsApp
              <ArrowUpRight aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
              <span className="masque"> (nouvel onglet)</span>
            </a>
          )}
        </div>

        <section aria-labelledby="titre-suivi" className="flex flex-col gap-3.5">
          <h2 id="titre-suivi" className="text-xl font-extrabold tracking-[-0.3px]">
            Où en est votre demande
          </h2>
          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-5 sm:gap-2">
            {etapes.map((s, i) => (
              <li
                key={s.nom}
                aria-current={i === 0 && !demo ? "step" : undefined}
                className="flex items-center gap-3 sm:flex-col sm:items-stretch sm:gap-2"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2.5 w-12 shrink-0 rounded-[5px] sm:w-auto",
                    enfants ? "border-2 border-encre" : "border border-trait-fort",
                    s.etat === "fait" && (enfants ? "bg-vert" : "border-neon bg-neon"),
                    s.etat === "a-venir" && "bg-card auto-moto:bg-nuit",
                    s.etat === "saute" && "border-dashed bg-transparent opacity-50"
                  )}
                />
                <span className={cn("text-[14px] leading-tight", s.etat === "fait" ? "font-bold" : "text-muted-foreground")}>
                  <span className={cn(s.etat === "saute" && "line-through decoration-1")}>{s.nom}</span>
                  {s.note && <span className="block text-[13px] font-normal">{s.note}</span>}
                  <span className="masque">
                    {s.etat === "fait" ? " : terminé" : s.etat === "saute" ? " : sans objet pour un produit de l'étagère" : " : à venir"}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="titre-objets" className="flex flex-col gap-4">
          <h2 id="titre-objets" className="text-xl font-extrabold tracking-[-0.3px]">
            Vos objets
          </h2>
          <ul className="bordure space-y-5 rounded-[24px] p-4 sm:p-5 auto-moto:border-trait">
            {demande.articles.map((l) => (
              <LigneArticle key={`${l.slug}|${l.couleur.slug}|${l.materiau}`} ligne={l} />
            ))}
          </ul>
        </section>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-[24px] bg-muted p-5 auto-moto:bg-nuit">
            <dt className="text-[15px] font-bold">Livraison</dt>
            <dd className="flex flex-col gap-0.5">
              <strong>{demande.client.nom}</strong>
              <span className="text-muted-foreground">
                {demande.client.adresse}, {demande.client.ville}
              </span>
            </dd>
          </div>
          <div className="flex flex-col gap-1.5 rounded-[24px] bg-muted p-5 auto-moto:bg-nuit">
            <dt className="text-[15px] font-bold">Contact WhatsApp</dt>
            <dd>
              <strong className="font-mono tabular-nums">{formatTelephone(demande.client.telephone)}</strong>
            </dd>
          </div>
        </dl>

        <section aria-labelledby="titre-montant" className="bordure flex flex-col gap-3 rounded-[24px] p-5 text-base sm:p-6 auto-moto:border-trait">
          <h2 id="titre-montant" className="masque">
            Montant
          </h2>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Sous-total</span>
            <span className="font-mono tabular-nums">{formatPrix(sous_total)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Livraison</span>
            <span className="font-mono tabular-nums">{formatPrix(livraison)}</span>
          </div>
          <div aria-hidden="true" className="h-0.5 bg-foreground auto-moto:h-px auto-moto:bg-trait-fort" />
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-lg leading-tight font-extrabold sm:text-xl">
              À payer à la livraison
              <span className="block text-[14px] font-normal text-muted-foreground">montant indicatif</span>
            </span>
            <span className="font-mono text-[30px] font-bold tabular-nums auto-moto:text-neon" data-testid="total-recu">
              {formatPrix(demande.total_affiche_dh)}
            </span>
          </div>
          <p className="rounded-xl bg-muted px-3.5 py-3 text-[14px] leading-snug text-muted-foreground auto-moto:bg-nuit">
            TIMI recalcule le montant d&apos;après le catalogue et vous le confirme au téléphone avant d&apos;imprimer.
          </p>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          {u && (
            <Link href={retour} className={cn(demo ? "bouton-contour" : "bouton-plein", "flex-1")}>
              Retour à l&apos;étagère
            </Link>
          )}
          <Link href="/" className="bouton-contour flex-1">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </article>
  );
}

function AucuneDemande() {
  return (
    <div className="bordure mx-auto flex max-w-[860px] flex-col items-start gap-5 rounded-[28px] bg-card p-6 sm:p-10" data-testid="recu-vide">
      <h1 className="text-[36px] leading-none font-extrabold tracking-[-1.2px] sm:text-[48px]">
        Aucune demande à afficher.
      </h1>
      <p className="max-w-[56ch] text-[17px] leading-normal text-muted-foreground">
        Le récapitulatif apparaît juste après l&apos;envoi d&apos;une demande, dans le même onglet. Si vous venez d&apos;en
        envoyer une, TIMI vous rappelle pour la confirmer.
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
