"use client";

import Link from "next/link";
import { ArrowUpRight, CircleCheck, Info } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import { CLE_DERNIERE_DEMANDE, demandeSchema, lienWhatsApp, messageWhatsApp } from "@/lib/commande";
import { formatPrix } from "@/lib/format";
import { totaux } from "@/lib/panier";
import { universSchema } from "@/lib/schemas/produit";
import { Khatam } from "../Khatam";
import { universDesLignes } from "../panier/FournisseurPanier";
import { CadreBoutique } from "./CadreBoutique";
import { LigneArticle, MentionApercus } from "./LigneArticle";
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
      <main>
        {enregistree === undefined ? (
          <p role="status" className="boutique-chargement">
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
  const enfants = u !== "auto-moto";
  const { sous_total } = totaux(demande.articles, 0);
  const livraison = Math.max(0, demande.total_affiche_dh - sous_total);
  const demo = envoi.mode === "demo";
  const retour = u && universSchema.safeParse(u).success ? `/${u}/etagere/` : "/";
  const whatsapp = lienWhatsApp(messageWhatsApp(demande));

  // Seule l'étape 1 est en cours : la demande vient d'être faite (en démonstration, elle reste
  // à envoyer par WhatsApp). Pour un produit de l'étagère, le design 3D et la validation
  // n'ont pas lieu : ces deux étapes sont sautées, pas « faites ».
  const etapes: { nom: string; etat: "en-cours" | "sans-objet" | "a-venir"; note?: string }[] = [
    { nom: "Demande reçue", etat: "en-cours", note: demo ? "à envoyer par WhatsApp" : "TIMI vous rappelle pour confirmer" },
    { nom: "Design 3D", etat: "sans-objet", note: "sans objet pour l'étagère" },
    { nom: "Votre validation", etat: "sans-objet", note: "sans objet pour l'étagère" },
    { nom: "Impression", etat: "a-venir", note: "après votre accord" },
    { nom: "Livraison", etat: "a-venir", note: "paiement à la livraison" },
  ];
  const enonce = {
    "en-cours": " : en cours",
    "sans-objet": " : étape sautée, le produit de l'étagère est déjà conçu",
    "a-venir": " : à venir",
  };

  return (
    <article className="recu email-blanc" aria-labelledby="titre-recu" data-testid="recu">
      <div className="recu-tete">
        <h1 id="titre-recu" className="recu-titre">
          {demo ? "Votre demande est prête." : "Merci, votre demande est bien arrivée."}
        </h1>
        <p className="recu-etat" data-demo={demo || undefined}>
          {demo ? (
            <Info aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          ) : (
            <CircleCheck aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          )}
          {demo ? "Démonstration : demande non transmise" : "Demande reçue"}
        </p>
        <ul className="recu-references">
          {!demo && <li>Demande n° {envoi.id.slice(0, 8).toUpperCase()}</li>}
          <li>{dateLongue.format(new Date(e.le))}</li>
          <li>Sans paiement en ligne</li>
        </ul>
        <p className="recu-texte">
          {demo ? (
            <>
              Ce site est une démonstration : votre demande n&apos;a été transmise à personne. Pour que TIMI la reçoive,
              envoyez-la par WhatsApp, le récapitulatif est déjà rédigé.
            </>
          ) : (
            <>
              Demande sans paiement : TIMI vous rappelle au <strong>{formatTelephone(demande.client.telephone)}</strong>{" "}
              pour confirmer les couleurs, le prix et la livraison. Rien n&apos;est imprimé avant votre accord.
            </>
          )}
        </p>
        {demo && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="bouton-plein recu-whatsapp">
            Envoyer la demande par WhatsApp
            <ArrowUpRight aria-hidden="true" className="size-[18px]" strokeWidth={2.25} />
            <span className="masque"> (nouvel onglet)</span>
          </a>
        )}
      </div>

      <section aria-labelledby="titre-suivi" className="recu-section">
        <h2 id="titre-suivi" className="boutique-h2">
          Où en est votre demande
        </h2>
        <ol className="suivi" data-email={enfants ? "zellige" : "nuit"}>
          {etapes.map((s, i) => (
            <li key={s.nom} aria-current={i === 0 ? "step" : undefined} data-etat={s.etat}>
              <span aria-hidden="true" className="suivi-couche" />
              <span className="suivi-texte">
                <span className="suivi-nom">{s.nom}</span>
                {s.note && <span className="suivi-note">{s.note}</span>}
                <span className="masque">{enonce[s.etat]}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="titre-objets" className="recu-section">
        <h2 id="titre-objets" className="boutique-h2">
          Vos objets
        </h2>
        <ul className="lignes">
          {demande.articles.map((l) => (
            <LigneArticle key={`${l.slug}|${l.couleur.slug}|${l.materiau}`} ligne={l} />
          ))}
        </ul>
        <MentionApercus lignes={demande.articles} />
      </section>

      <dl className="recu-coordonnees">
        <div>
          <dt>Livraison</dt>
          <dd>
            <strong>{demande.client.nom}</strong>
            <span>
              {demande.client.adresse}, {demande.client.ville}
            </span>
          </dd>
        </div>
        <div>
          <dt>Contact WhatsApp</dt>
          <dd>
            <strong className="tabular-nums">{formatTelephone(demande.client.telephone)}</strong>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="titre-montant" className="recu-section">
        <h2 id="titre-montant" className="masque">
          Montant
        </h2>
        <dl className="totaux totaux-filet">
          <dt>Sous-total</dt>
          <dd>{formatPrix(sous_total)}</dd>
          <dt>Livraison</dt>
          <dd>{formatPrix(livraison)}</dd>
          <dt className="totaux-total">
            À payer à la livraison
            <span className="totaux-precision">montant indicatif</span>
          </dt>
          <dd className="totaux-total" data-testid="total-recu">
            {formatPrix(demande.total_affiche_dh)}
          </dd>
        </dl>
        <p className="boutique-note">
          TIMI recalcule le montant d&apos;après le catalogue et vous le confirme au téléphone avant d&apos;imprimer.
        </p>
      </section>

      <div className="recu-actions">
        {u && (
          <Link href={retour} className={demo ? "bouton-contour" : "bouton-plein"}>
            Retour à l&apos;étagère
          </Link>
        )}
        <Link href="/" className="bouton-contour">
          Retour à l&apos;accueil
        </Link>
      </div>
    </article>
  );
}

function AucuneDemande() {
  return (
    <div className="boutique-vide email-blanc" data-testid="recu-vide">
      <Khatam className="boutique-vide-khatam" epaisseur={0.9} />
      <div className="boutique-vide-texte">
        <h1 className="boutique-h2 boutique-vide-h1">Aucune demande à afficher.</h1>
        <p>
          Le récapitulatif apparaît juste après l&apos;envoi d&apos;une demande, dans le même onglet. Si vous venez
          d&apos;en envoyer une, TIMI vous rappelle pour la confirmer.
        </p>
        <div className="boutique-vide-actions">
          <Link href="/enfants/etagere/" className="bouton-plein">
            Étagère Enfants
          </Link>
          <Link href="/auto-moto/etagere/" className="bouton-contour">
            Étagère Auto &amp; Moto
          </Link>
        </div>
      </div>
    </div>
  );
}
