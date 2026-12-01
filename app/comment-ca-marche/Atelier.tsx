"use client";

import { useState } from "react";
import { Impression } from "@/components/timi/Impression";
import { cn } from "@/lib/utils";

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
 * Les cinq postes de l'atelier (maquette CommentCaMarche, logique renderVals).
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
  const nbActifs = POSTES.filter((p) => actif(p, mode)).length;

  return (
    <>
      <div
        role="group"
        aria-label="Choisir le parcours"
        className="mb-6 inline-flex gap-1 rounded-full border-2 border-encre bg-white p-1.5"
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => choisirMode(m.id)}
            className={cn(
              "min-h-11 rounded-full px-5 text-base font-bold transition-colors sm:px-6",
              mode === m.id ? "bg-encre text-white" : "text-encre hover:bg-creme"
            )}
          >
            {m.libelle}
          </button>
        ))}
      </div>

      <section
        aria-label="L'atelier"
        className="grille rounded-[28px] bg-nuit p-4 text-craie [--ring:#c6ff3d] [--grille-pas:28px] [--grille-trait:rgb(198_255_61/0.06)] sm:rounded-geant sm:p-10"
      >
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1 sm:mb-8">
          <p className="text-[15px] text-acier-clair sm:text-base">
            {mode === "perso"
              ? "Le sur-mesure passe par les cinq postes."
              : "L'étagère saute le design et la validation : l'objet est déjà conçu."}
          </p>
          <p className="font-mono text-[13px] text-acier">
            {nbActifs} postes sur 5
          </p>
        </div>

        <ol className="grid gap-2 sm:gap-3 md:grid-cols-5 md:gap-4">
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
                  className={cn(
                    "relative flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-[background-color,border-color,box-shadow,color] sm:p-4",
                    "md:min-h-52 md:flex-col md:items-start md:justify-between md:gap-5 md:rounded-3xl md:p-5",
                    on
                      ? "border-neon bg-surface-2 shadow-[0_10px_30px_-12px_rgb(198_255_61/0.35)]"
                      : ok
                        ? "border-trait bg-surface hover:border-trait-fort hover:bg-surface-2"
                        : "cursor-not-allowed border-dashed border-trait bg-transparent text-acier-fonce"
                  )}
                >
                  <span className={cn("w-7 font-mono text-lg font-bold md:w-auto md:text-[22px]", ok ? "text-rose" : "text-acier-fonce")}>
                    {p.n}
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn("size-8 shrink-0 md:size-14", ok ? "text-neon" : "text-acier-fonce")}
                  >
                    <path d={p.icone} />
                  </svg>
                  <span className="flex flex-1 items-center justify-between gap-3 md:w-full md:flex-none">
                    <span className={cn("text-lg font-bold md:text-[22px] md:leading-tight", ok ? "text-craie" : "text-acier-fonce")}>
                      {p.nom}
                    </span>
                    {!ok ? (
                      <span className="rounded-full border border-dashed border-trait-fort px-2.5 py-0.5 text-[13px] text-acier md:absolute md:top-5 md:right-5">
                        Sauté
                      </span>
                    ) : on ? (
                      <span aria-hidden="true" className="rounded-full bg-neon px-2.5 py-0.5 text-[13px] font-semibold text-nuit md:absolute md:top-5 md:right-5">
                        Affiché
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section
        aria-live="polite"
        aria-labelledby="poste-courant"
        className="mt-5 grid gap-4 rounded-[28px] border-2 border-encre bg-white p-5 sm:mt-7 sm:rounded-[2rem] sm:p-10 lg:grid-cols-[1.1fr_1fr_1fr] lg:gap-6"
      >
        <div className="flex items-center gap-5 lg:flex-col lg:items-start">
          <Impression key={`${mode}-${courant.n}`} couches={18} duree={900} buse="#3D5AFE" className="shrink-0">
            <span className="flex size-20 items-center justify-center rounded-3xl border-2 border-encre bg-soleil couches sm:size-24">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#141414"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-11 sm:size-12"
              >
                <path d={courant.icone} />
              </svg>
            </span>
          </Impression>
          <h2 id="poste-courant" className="flex flex-col gap-1">
            <span className="font-mono text-base font-bold text-rose-ombre">Poste {courant.n}</span>
            <span className="text-[2.25rem] leading-none font-extrabold tracking-[-0.035em] sm:text-[3.25rem]">
              {courant.nom}
            </span>
          </h2>
        </div>
        <div className="rounded-3xl bg-[#ffe3ef] p-5 sm:p-6">
          <h3 className="mb-2 text-base font-bold">Ce que vous faites</h3>
          <p className="text-lg leading-[1.45] font-semibold sm:text-[19px]">{texte.vous}</p>
        </div>
        <div className="rounded-3xl bg-nuit p-5 text-craie sm:p-6">
          <h3 className="mb-2 text-base font-bold text-neon">Ce que nous faisons</h3>
          <p className="text-lg leading-[1.45] font-semibold sm:text-[19px]">{texte.nous}</p>
        </div>
      </section>
    </>
  );
}
