"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { lienWhatsApp } from "@/lib/commande";
import { formatPrix, LIBELLE_UNIVERS } from "@/lib/format";
import { MARQUE } from "@/lib/marque";
import type { Univers } from "@/lib/schemas/produit";
import { cn } from "@/lib/utils";
import { fermerAvecSortie, mouvementReduit } from "./dialogue";
import { CoteObjet } from "./Cotes";
import { FicheProduit } from "./FicheProduit";
import { ObjetVisuel } from "./ObjetVisuel";
import type { ProduitVue } from "./types";
import "./boutique.css";

/* ------------------------------------------------------------------ */
/* Fiche ouverte = paramètre d'URL ?produit=slug (retour arrière ferme) */
/* ------------------------------------------------------------------ */

const EVENEMENT_URL = "timi:url";
const PARAM = "produit";

function abonnerUrl(f: () => void) {
  window.addEventListener("popstate", f);
  window.addEventListener(EVENEMENT_URL, f);
  return () => {
    window.removeEventListener("popstate", f);
    window.removeEventListener(EVENEMENT_URL, f);
  };
}
const lireParam = () => new URLSearchParams(window.location.search).get(PARAM);
const lireParamServeur = () => null;

function urlAvec(slug: string | null): string {
  const u = new URL(window.location.href);
  if (slug) u.searchParams.set(PARAM, slug);
  else u.searchParams.delete(PARAM);
  return u.pathname + u.search + u.hash;
}

const NOM_TRANSITION = "objet-pris";

type Filtre = { cle: string; label: string };

/**
 * L'étagère d'un univers (maquettes EnfantsEtagere et MotoEtagere) : filtres
 * en puces, objets posés sur des planches à leur échelle relative, fiche en
 * surimpression ouverte depuis l'objet lui-même.
 */
export function Etagere({
  univers,
  produits,
  filtres,
  libelleFiltres,
}: {
  univers: Univers;
  produits: ProduitVue[];
  filtres: Filtre[];
  libelleFiltres: string;
}) {
  const enfants = univers === "enfants";
  const [filtre, setFiltre] = useState<string | null>(null);
  const visibles = useMemo(
    () => (filtre ? produits.filter((p) => p.filtres.includes(filtre)) : produits),
    [filtre, produits]
  );

  // Fiche : l'URL décide si elle est ouverte ; « dernier » garde son contenu pendant la fermeture.
  const param = useSyncExternalStore(abonnerUrl, lireParam, lireParamServeur);
  const selection = param && produits.some((p) => p.slug === param) ? param : null;
  const [dernier, setDernier] = useState<string | null>(null);
  if (selection !== null && selection !== dernier) setDernier(selection);
  const affiche = produits.find((p) => p.slug === (selection ?? dernier));

  const dialogue = useRef<HTMLDialogElement>(null);
  const rayon = useRef<HTMLDivElement>(null);
  const aPousse = useRef(false);

  const objetSurPlanche = useCallback(
    (slug: string) => rayon.current?.querySelector<HTMLElement>(`[data-objet="${CSS.escape(slug)}"] .objet`) ?? null,
    []
  );

  const transition = useCallback(
    (maj: () => void, slug: string, sens: "ouvrir" | "fermer") => {
      const d = dialogue.current;
      const el = objetSurPlanche(slug);
      if (!d || !el || !document.startViewTransition || mouvementReduit()) return false;
      if (sens === "ouvrir") {
        el.style.viewTransitionName = NOM_TRANSITION;
        d.setAttribute("data-vt", "");
      }
      const vt = document.startViewTransition(() => {
        if (sens === "ouvrir") el.style.viewTransitionName = "";
        else el.style.viewTransitionName = NOM_TRANSITION;
        maj();
      });
      vt.finished.finally(() => {
        el.style.viewTransitionName = "";
        // À l'ouverture, data-vt reste posé : le retirer relancerait l'animation d'entrée.
        if (sens === "fermer") d.removeAttribute("data-vt");
      });
      return true;
    },
    [objetSurPlanche]
  );

  /** Prendre un objet : l'URL change, la fiche s'ouvre depuis l'objet. */
  const prendre = useCallback(
    (slug: string) => {
      const d = dialogue.current;
      if (!d) return;
      const ouvrir = () => {
        window.history.pushState({ timiFiche: true }, "", urlAvec(slug));
        aPousse.current = true;
        flushSync(() => {
          setDernier(slug);
          window.dispatchEvent(new Event(EVENEMENT_URL));
        });
        if (!d.open) d.showModal();
      };
      if (!transition(ouvrir, slug, "ouvrir")) ouvrir();
    },
    [transition]
  );

  /** Fermer : on revient dans l'historique si c'est nous qui l'avons rempli. */
  const fermer = useCallback(() => {
    if (aPousse.current && window.history.state?.timiFiche) {
      aPousse.current = false;
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, "", urlAvec(null));
      window.dispatchEvent(new Event(EVENEMENT_URL));
    }
  }, []);

  // Synchronise le <dialog> avec l'URL : lien direct, boutons précédent et suivant.
  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (selection && !d.open) {
      d.showModal();
    } else if (!selection && d.open && !d.hasAttribute("data-sortie")) {
      const slug = dernier;
      if (!slug || !transition(() => d.close(), slug, "fermer")) fermerAvecSortie(d);
    }
  }, [selection, dernier, transition]);

  const nombre = visibles.length;
  const unite = enfants ? (nombre > 1 ? "objets" : "objet") : nombre > 1 ? "pièces" : "pièce";
  const filtreActif = filtres.find((f) => f.cle === filtre);

  return (
    <>
      <div className="mb-9 flex flex-col gap-3 sm:mb-14 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        <div
          role="group"
          aria-label={libelleFiltres}
          className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pt-1 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <button type="button" className="puce" aria-pressed={filtre === null} onClick={() => setFiltre(null)}>
            {enfants ? "Tout" : "Tous"}
          </button>
          {filtres.map((f) => (
            <button
              key={f.cle}
              type="button"
              className="puce"
              aria-pressed={filtre === f.cle}
              onClick={() => setFiltre(f.cle)}
              data-testid={`filtre-${f.cle}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="font-mono text-[13px] text-muted-foreground tabular-nums" data-testid="compte-etagere">
          {nombre === 0 ? (enfants ? "Aucun objet" : "Aucune pièce") : `${nombre} ${unite}`}
        </p>
      </div>

      {nombre > 0 ? (
        <Rayon produits={visibles} univers={univers} onPrendre={prendre} refRayon={rayon} />
      ) : (
        <EtatVide univers={univers} filtre={filtreActif?.label ?? ""} onToutVoir={() => setFiltre(null)} />
      )}

      <dialog
        ref={dialogue}
        data-univers={univers}
        data-boutique=""
        aria-labelledby="titre-fiche"
        data-testid="fiche-produit"
        className="feuille enfants:bg-background auto-moto:bg-card text-foreground"
        onCancel={(e) => {
          e.preventDefault();
          fermer();
        }}
        onClose={(e) => {
          e.currentTarget.removeAttribute("data-vt");
          // Fermeture imposée par le navigateur (Échap répété) : l'URL suit.
          if (lireParam()) fermer();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) fermer();
        }}
      >
        <button
          type="button"
          onClick={fermer}
          aria-label="Fermer la fiche"
          className="bouton-rond absolute top-6 right-6 z-10 lg:top-5 lg:right-5"
          data-testid="fermer-fiche"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
        </button>
        <div className="h-full overflow-y-auto overscroll-contain">
          {affiche && (
            <FicheProduit
              key={affiche.slug}
              produit={affiche}
              mode="dialogue"
              titreId="titre-fiche"
              nomTransition={NOM_TRANSITION}
            />
          )}
        </div>
      </dialog>
    </>
  );
}

/* ------------------------------------------------------------------ */

const COLONNES = [2, 3, 4] as const;

/**
 * Le rayon : une planche par rangée, qui épouse ses objets. Chaque rangée
 * prend min(nombre d'objets, colonnes du point de rupture) colonnes, et la
 * dernière rangée incomplète est centrée sur sa propre planche, plus courte.
 */
function Rayon({
  produits,
  univers,
  onPrendre,
  refRayon,
}: {
  produits: ProduitVue[];
  univers: Univers;
  onPrendre: (slug: string) => void;
  refRayon: React.RefObject<HTMLDivElement | null>;
}) {
  const n = produits.length;
  // Colonnes effectives par point de rupture ; un objet seul garde une demi-largeur.
  const colonnes = Object.fromEntries(COLONNES.map((c) => [c, Math.min(n, c)])) as Record<2 | 3 | 4, number>;
  const style = Object.fromEntries(
    COLONNES.map((c) => [`--c${c}`, String(Math.max(colonnes[c], 2))])
  ) as React.CSSProperties;
  // Extrémités de planche : début et fin de chaque rangée, dernière rangée comprise.
  const attributs = (i: number) =>
    Object.fromEntries(
      COLONNES.flatMap((c) => {
        const k = colonnes[c];
        return [
          [`data-d${c}`, i % k === 0 ? "" : undefined],
          [`data-f${c}`, i % k === k - 1 || i === n - 1 ? "" : undefined],
        ];
      })
    );

  return (
    <div ref={refRayon} className="rayon mb-14 sm:mb-20" style={style} data-testid="etagere">
      {produits.map((p, i) => (
        <div key={p.slug} className="case" {...attributs(i)}>
          <ObjetSurPlanche produit={p} univers={univers} onPrendre={onPrendre} prioritaire={i < 4} />
        </div>
      ))}
    </div>
  );
}

function ObjetSurPlanche({
  produit: p,
  univers,
  onPrendre,
  prioritaire,
}: {
  produit: ProduitVue;
  univers: Univers;
  onPrendre: (slug: string) => void;
  prioritaire: boolean;
}) {
  const enfants = univers === "enfants";
  const couleur = p.materiaux[0]?.couleurs[0]?.hex;
  // L'objet garde sa taille relative ; sa boîte reste carrée (viewBox des aperçus).
  // Plancher d'affichage : une petite pièce reste lisible, sa cote dit sa vraie taille.
  const taille = `max(${Math.round(p.echelle * 92)}%, 76px)`;
  // Cote sur l'axe qui fixe la taille : toujours côté Auto & Moto, pour une petite pièce côté Enfants.
  const cote =
    p.cotes_mm && (!enfants || p.agrandi)
      ? p.cotes_mm[2] >= p.cotes_mm[0]
        ? ({ axe: "h", valeur: p.cotes_mm[2] } as const)
        : ({ axe: "l", valeur: p.cotes_mm[0] } as const)
      : null;
  return (
    <button
      type="button"
      data-objet={p.slug}
      data-testid={`objet-${p.slug}`}
      onClick={() => onPrendre(p.slug)}
      aria-haspopup="dialog"
      className="prendre group flex w-full cursor-pointer flex-col text-center"
    >
      <span className="socle w-full px-3 sm:px-5">
        <span className="relative flex h-full w-full items-end justify-center">
          <span aria-hidden="true" className="ombre" style={{ width: `calc(${taille} * 0.8)` }} />
          <span className="relative flex aspect-square items-end justify-center" style={{ height: taille }}>
            <span className="objet flex size-full items-end justify-center">
              <ObjetVisuel
                slug={p.slug}
                univers={univers}
                image={p.image}
                couleur={couleur}
                prioritaire={prioritaire}
                className="size-full"
              />
            </span>
            {cote && <CoteObjet slug={p.slug} axe={cote.axe} valeur={cote.valeur} />}
          </span>
        </span>
      </span>
      <span aria-hidden="true" className="planche w-full" />
      <span className="flex flex-col gap-0.5 px-2 pt-4 sm:px-4">
        <span className="nom text-[15px] leading-tight font-bold text-balance sm:text-[17px]">{p.nom}</span>
        {enfants ? (
          <span className="font-mono text-[14px] text-muted-foreground tabular-nums">{formatPrix(p.prix_dh)}</span>
        ) : (
          <span className="font-mono text-[13px] text-muted-foreground tabular-nums">
            <span className="hidden sm:inline">{p.etiquette} · </span>
            <span className="text-neon">{formatPrix(p.prix_dh)}</span>
          </span>
        )}
      </span>
    </button>
  );
}

function EtatVide({ univers, filtre, onToutVoir }: { univers: Univers; filtre: string; onToutVoir: () => void }) {
  const enfants = univers === "enfants";
  const message = `Bonjour ${MARQUE.nom}, j'ai un projet sur-mesure pour l'univers ${LIBELLE_UNIVERS[univers]} (${filtre.toLowerCase()}) : `;
  return (
    <div className="mb-14 sm:mb-20" data-testid="etagere-vide">
      <div className="flex min-h-[150px] flex-col items-start justify-end gap-3 pb-6 sm:min-h-[220px] sm:items-center sm:text-center">
        <p className="text-[26px] leading-tight font-extrabold tracking-[-0.6px] text-balance sm:text-[32px]">
          {enfants ? "Cette planche attend ses premiers objets." : "Ce rayon attend ses premières pièces."}
        </p>
        <p className="max-w-[52ch] text-[17px] leading-normal text-muted-foreground">
          Rien pour « {filtre} » sur l&apos;étagère pour l&apos;instant. Décrivez-nous ce qu&apos;il vous faut : nous pouvons le
          concevoir et l&apos;imprimer sur-mesure.
        </p>
      </div>
      <div aria-hidden="true" className={cn("planche", enfants ? "rounded-md border-x-2" : "")} />
      <div className="flex flex-wrap gap-3 pt-6 sm:justify-center">
        <a
          href={lienWhatsApp(message)}
          target="_blank"
          rel="noopener noreferrer"
          className="bouton-plein"
        >
          Décrire mon idée sur WhatsApp
          <span className="masque"> (nouvel onglet)</span>
        </a>
        <button type="button" onClick={onToutVoir} className="bouton-contour">
          Voir toute l&apos;étagère
        </button>
      </div>
    </div>
  );
}
