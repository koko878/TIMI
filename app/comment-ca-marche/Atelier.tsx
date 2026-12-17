"use client";

import { useState, type ReactNode } from "react";
import { KHATAM } from "@/components/timi/Khatam";

type Mode = "etagere" | "perso";
type Texte = { vous: string; nous: string };
type Poste = {
  n: string;
  nom: string;
  /**
   * Dessin au trait du poste (grille 24, trait 1,5), tiré du monde : la bulle
   * en arche, le compas du tracé, la niche validée, la buse
   * sur ses strates, la porte en arche et le colis.
   */
  icone: string;
  /** Poste traversé par une commande sur étagère. */
  etagere?: Texte;
  perso: Texte;
};

/**
 * Les cinq postes de l'atelier (maquette CommentCaMarche, logique renderVals),
 * la seule séquence numérotée du site : l'ordre est l'information.
 * Aucun délai n'est affiché : ils ne sont pas encore décidés (PRODUCT.md).
 */
const POSTES: readonly Poste[] = [
  {
    n: "01",
    nom: "Commande",
    icone: "M6 19.5V11a6 6 0 0 1 12 0v6H9.5L6 19.5Z M9.5 11.5h5 M9.5 14h3",
    etagere: {
      vous: "Vous choisissez un objet et sa couleur, puis vous envoyez votre demande.",
      nous: "Nous vous appelons ou vous écrivons sur WhatsApp pour la confirmer.",
    },
    perso: {
      vous: "Vous envoyez un dessin, des photos, des cotes ou simplement votre idée.",
      nous: "Nous étudions la faisabilité et vous envoyons un devis clair.",
    },
  },
  {
    n: "02",
    nom: "Design 3D",
    icone: "M12 2v1.6 M13.6 5.2a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0 M11.2 6.6 6.5 20.5 M12.8 6.6l4.7 13.9 M7.6 15.6a10 10 0 0 0 8.8 0",
    perso: {
      vous: "Rien d'autre que répondre à nos éventuelles questions.",
      nous: "Nous modélisons votre pièce en 3D, aux bonnes cotes, prête à imprimer.",
    },
  },
  {
    n: "03",
    nom: "Validation",
    icone: "M6 20V11a6 6 0 0 1 12 0v9 M4 20h16 M9.2 14.3l2 2 3.8-3.8",
    perso: {
      vous: "Vous recevez des vues de votre pièce et vous validez. Deux retouches sont incluses.",
      nous: "Nous ajustons jusqu'à ce que ce soit exactement ce que vous voulez.",
    },
  },
  {
    n: "04",
    nom: "Impression",
    icone: "M9 3h6v3.5l-3 3-3-3Z M12 11.5v.01 M7 14.5h10 M5.5 17.5h13 M4 20.5h16",
    etagere: {
      vous: "Rien : votre objet prend forme.",
      nous: "Impression couche par couche sur notre Bambu Lab P2S, contrôle et finition à la main.",
    },
    perso: {
      vous: "Rien : votre objet prend forme.",
      nous: "Impression couche par couche sur notre Bambu Lab P2S, contrôle et finition à la main.",
    },
  },
  {
    n: "05",
    nom: "Livraison",
    icone: "M3.5 20.5V11a4.5 4.5 0 0 1 9 0v9.5 M10 15.5h.01 M14 14h6.5v6.5H14Z M17.25 14v2.5 M2 20.5h20",
    etagere: {
      vous: "Vous payez à la livraison.",
      nous: "Nous vous livrons au Maroc, aux modalités convenues avec vous par téléphone.",
    },
    perso: {
      vous: "Vous payez à la livraison.",
      nous: "Nous vous livrons au Maroc, aux modalités convenues avec vous par téléphone.",
    },
  },
];

const MODES: readonly { id: Mode; libelle: string }[] = [
  { id: "etagere", libelle: "Sur étagère" },
  { id: "perso", libelle: "Sur-mesure" },
];

const actif = (p: Poste, mode: Mode) => mode === "perso" || Boolean(p.etagere);

function Dessin({ d, className }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

/**
 * Premier écran (titre, chapô, choix du parcours, niche) puis la frise des
 * cinq postes en alvéoles sur l'émail cobalt, et sous un filet, le poste
 * choisi : ce que vous faites, ce que nous faisons.
 */
export function Atelier({ titre, chapo, niche }: { titre: ReactNode; chapo: string; niche: ReactNode }) {
  const [mode, setMode] = useState<Mode>("perso");
  const [sel, setSel] = useState("02");

  const choisirMode = (m: Mode) => {
    setMode(m);
    // En mode étagère, un poste sauté ne peut pas rester sélectionné.
    if (m === "etagere" && !POSTES.find((p) => p.n === sel)?.etagere) setSel("01");
  };

  const courant = POSTES.find((p) => p.n === sel) ?? POSTES[0];
  const texte = (mode === "etagere" ? courant.etagere : undefined) ?? courant.perso;

  return (
    <>
      <section className="ccm-heros" aria-labelledby="ccm-titre">
        {titre}
        <p className="ccm-chapo">{chapo}</p>
        <div role="group" aria-label="Choisir le parcours" className="atelier-modes">
          {MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => choisirMode(m.id)}>
              {m.libelle}
            </button>
          ))}
        </div>
        {niche}
      </section>

      <section aria-label="L'atelier" className="atelier glacure">
        <p className="atelier-note">
          {mode === "perso"
            ? "Le sur-mesure passe par les cinq postes."
            : "L'étagère saute le design et la validation : l'objet est déjà conçu."}
        </p>

        <ol className="atelier-frise">
          {POSTES.map((p) => {
            const ok = actif(p, mode);
            const on = ok && p.n === sel;
            return (
              <li key={p.n}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-disabled={!ok || undefined}
                  onClick={() => ok && setSel(p.n)}
                  className="poste"
                  data-etat={!ok ? "saute" : on ? "affiche" : undefined}
                >
                  <span className="poste-alveole" aria-hidden="true">
                    <svg viewBox="0 0 40 40" className="poste-etoile">
                      <path d={KHATAM} />
                    </svg>
                    <Dessin d={p.icone} className="poste-dessin" />
                  </span>
                  <span className="poste-legende">
                    <span className="poste-numero">
                      <span className="masque">Poste </span>
                      {Number(p.n)}
                      <span className="masque"> : </span>
                    </span>
                    <span className="poste-nom">{p.nom}</span>
                  </span>
                  {!ok && <span className="poste-saute">Sauté</span>}
                </button>
              </li>
            );
          })}
        </ol>

        <section aria-live="polite" aria-labelledby="poste-courant" className="atelier-detail">
          <div className="atelier-detail-tete">
            {/* Le dessin du poste s'imprime en couches à chaque changement de poste. */}
            <Dessin key={`${mode}-${courant.n}`} d={courant.icone} className="atelier-detail-dessin" />
            <h2 id="poste-courant">
              <span className="masque">Poste {Number(courant.n)} : </span>
              {courant.nom}
            </h2>
          </div>
          <div className="atelier-vous">
            <h3>Ce que vous faites</h3>
            <p>{texte.vous}</p>
          </div>
          <div className="atelier-nous">
            <h3>Ce que nous faisons</h3>
            <p>{texte.nous}</p>
          </div>
        </section>
      </section>
    </>
  );
}
