"use client";

import { useState } from "react";
import { Impression } from "@/components/timi/Impression";

type Mode = "etagere" | "perso";
type Texte = { vous: string; nous: string };
type Poste = {
  n: string;
  nom: string;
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
    icone: "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5",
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
    icone: "M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10",
    perso: {
      vous: "Rien d'autre que répondre à nos éventuelles questions.",
      nous: "Nous modélisons votre pièce en 3D, aux bonnes cotes, prête à imprimer.",
    },
  },
  {
    n: "03",
    nom: "Validation",
    icone: "M3 12a9 9 0 1 0 3-6.7 M3 4v5h5 M12 8v4l3 2",
    perso: {
      vous: "Vous faites tourner l'aperçu 3D et vous validez. Deux retouches sont incluses.",
      nous: "Nous ajustons jusqu'à ce que ce soit exactement ce que vous voulez.",
    },
  },
  {
    n: "04",
    nom: "Impression",
    icone: "M8 3h8v6H8z M5 9h14v4H5z M11 13h2l-1 3z M4 20h16",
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
    icone: "M2 6h11v10H2z M13 10h5l3 3v3h-8 M6 19a2 2 0 1 0 0.01 0 M17 19a2 2 0 1 0 0.01 0",
    etagere: {
      vous: "Vous payez à la livraison.",
      nous: "Nous expédions votre objet partout au Maroc.",
    },
    perso: {
      vous: "Vous payez à la livraison.",
      nous: "Nous expédions votre objet partout au Maroc.",
    },
  },
];

const MODES: readonly { id: Mode; libelle: string }[] = [
  { id: "etagere", libelle: "Sur étagère" },
  { id: "perso", libelle: "Sur-mesure" },
];

const actif = (p: Poste, mode: Mode) => mode === "perso" || Boolean(p.etagere);

export function Atelier() {
  const [mode, setMode] = useState<Mode>("perso");
  const [sel, setSel] = useState("02");

  const choisirMode = (m: Mode) => {
    setMode(m);
    // En mode étagère, un poste sauté ne peut pas rester sélectionné.
    if (m === "etagere" && !POSTES.find((p) => p.n === sel)?.etagere) setSel("01");
  };

  const courant = POSTES.find((p) => p.n === sel) ?? POSTES[0];
  const texte = (mode === "etagere" ? courant.etagere : undefined) ?? courant.perso;

  return (
    <>
      <div role="group" aria-label="Choisir le parcours" className="atelier-modes">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => choisirMode(m.id)}>
            {m.libelle}
          </button>
        ))}
      </div>

      <section aria-label="L'atelier" className="atelier-postes glacure">
        <p className="atelier-note">
          {mode === "perso"
            ? "Le sur-mesure passe par les cinq postes."
            : "L'étagère saute le design et la validation : l'objet est déjà conçu."}
        </p>

        <ol>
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
                  <span className="poste-numero" aria-hidden="true">
                    <span>{Number(p.n)}</span>
                  </span>
                  <span className="masque">Poste {Number(p.n)} : </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="poste-icone"
                  >
                    <path d={p.icone} />
                  </svg>
                  <span className="poste-nom">{p.nom}</span>
                  {!ok && <span className="poste-saute">Sauté</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-live="polite" aria-labelledby="poste-courant" className="atelier-detail">
        <div className="atelier-detail-tete">
          <Impression key={`${mode}-${courant.n}`} couches={18} duree={900} buse="#E3A21A" className="shrink-0">
            <span className="atelier-detail-icone">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={courant.icone} />
              </svg>
            </span>
          </Impression>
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
    </>
  );
}
