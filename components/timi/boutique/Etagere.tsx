"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { lienWhatsApp } from "@/lib/commande";
import { formatPrix, LIBELLE_UNIVERS } from "@/lib/format";
import { MARQUE } from "@/lib/marque";
import type { Univers } from "@/lib/schemas/produit";
import { Khatam } from "../Khatam";
import { fermerAvecSortie, mouvementReduit } from "./dialogue";
import { FicheProduit } from "./FicheProduit";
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
 * L'étagère d'un univers : filtres en pastilles, mur d'alvéoles où les objets
 * s'impriment à leur arrivée, fiche ouverte depuis l'objet lui-même (feuille
 * plein écran sur mobile, dialogue latéral sur grand écran).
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
  const mur = useRef<HTMLUListElement>(null);
  const aPousse = useRef(false);

  const objetDansAlveole = useCallback(
    (slug: string) => mur.current?.querySelector<HTMLElement>(`[data-objet="${CSS.escape(slug)}"] .alveole-objet`) ?? null,
    []
  );

  const transition = useCallback(
    (maj: () => void, slug: string, sens: "ouvrir" | "fermer") => {
      const d = dialogue.current;
      const el = objetDansAlveole(slug);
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
      // Une transition interrompue par la suivante rejette `ready` : c'est attendu, pas une erreur.
      vt.ready.catch(() => {});
      vt.finished.finally(() => {
        el.style.viewTransitionName = "";
        // À l'ouverture, data-vt reste posé : le retirer relancerait l'animation d'entrée.
        if (sens === "fermer") d.removeAttribute("data-vt");
      });
      return true;
    },
    [objetDansAlveole]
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
      <div className="etagere-outils">
        <div role="group" aria-label={libelleFiltres} className="filtres">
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
        <p aria-live="polite" className="etagere-compte" data-testid="compte-etagere">
          {nombre === 0 ? (enfants ? "Aucun objet" : "Aucune pièce") : `${nombre} ${unite}`}
        </p>
      </div>

      {nombre > 0 ? (
        <section className="mur-bande" data-univers={univers} aria-label={enfants ? "Les objets" : "Les pièces"}>
          <MurAlveoles produits={visibles} onPrendre={prendre} refMur={mur} />
          {visibles.some((p) => p.provisoire) && (
            <p className="mur-mention">Photos provisoires : ce sont des rendus, pas encore les objets imprimés.</p>
          )}
        </section>
      ) : (
        <EtatVide univers={univers} filtre={filtreActif?.label ?? ""} onToutVoir={() => setFiltre(null)} />
      )}

      <dialog
        ref={dialogue}
        data-univers={univers}
        data-boutique=""
        aria-labelledby="titre-fiche"
        data-testid="fiche-produit"
        className="feuille"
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
          className="bouton-rond feuille-fermer"
          data-testid="fermer-fiche"
        >
          <X aria-hidden="true" className="size-5" strokeWidth={2} />
        </button>
        <div className="feuille-defilement">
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

/** Objets déjà imprimés pendant la visite : un filtre qui les fait revenir ne rejoue pas l'impression. */
const IMPRIMES = new Set<string>();

/**
 * Le mur d'alvéoles : une frise sur la bande d'émail, khatam et carrés tournés
 * en alternance ; sur grand écran, une rangée compte autant de colonnes que
 * d'objets (quatre au plus), sans vide. Chaque objet s'imprime en strates à
 * son arrivée, une seule fois.
 */
function MurAlveoles({
  produits,
  onPrendre,
  refMur,
}: {
  produits: ProduitVue[];
  onPrendre: (slug: string) => void;
  refMur: React.RefObject<HTMLUListElement | null>;
}) {
  const colonnes = Math.min(produits.length, 4);
  return (
    <ul
      ref={refMur}
      className="mur"
      data-n={colonnes}
      style={{ "--colonnes": colonnes } as React.CSSProperties}
      data-testid="etagere"
    >
      {produits.map((p, i) => (
        <Alveole
          key={p.slug}
          produit={p}
          i={i}
          forme={i % 2 === 0 ? "khatam" : "losange"}
          onPrendre={onPrendre}
        />
      ))}
    </ul>
  );
}

function Alveole({
  produit: p,
  i,
  forme,
  onPrendre,
}: {
  produit: ProduitVue;
  i: number;
  forme: "khatam" | "losange";
  onPrendre: (slug: string) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const onImprime = () => IMPRIMES.add(p.slug);

  // Une alvéole sous la ligne de flottaison attend d'être vue pour s'imprimer ;
  // un objet déjà imprimé (retour par un filtre) ne se réimprime pas.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (IMPRIMES.has(p.slug)) {
      el.dataset.fait = "";
      return;
    }
    if (mouvementReduit() || typeof IntersectionObserver === "undefined") {
      IMPRIMES.add(p.slug);
      return;
    }
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.dataset.etat = "attente";
    const io = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          el.dataset.etat = "joue";
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [p.slug]);

  return (
    <li
      ref={ref}
      className="alveole-mur"
      data-forme={forme}
      style={{ "--i": i } as React.CSSProperties}
    >
      <button
        type="button"
        data-objet={p.slug}
        data-testid={`objet-${p.slug}`}
        onClick={() => onPrendre(p.slug)}
        aria-haspopup="dialog"
        className="alveole-bouton"
      >
        {/* --echelle : taille relative de l'objet, héritée par la photo et la buse */}
        <span className="alveole-forme" aria-hidden="true" style={{ "--echelle": p.echelle } as React.CSSProperties}>
          <span className="alveole-strates" />
          {/* eslint-disable-next-line @next/next/no-img-element -- export statique, photo déjà dimensionnée par l'Atelier */}
          <img
            src={p.photos[0].src}
            srcSet={p.photos[0].srcSet}
            sizes="(max-width: 699px) 45vw, (max-width: 1079px) 30vw, 420px"
            alt=""
            width={800}
            height={800}
            loading={i < 4 ? "eager" : "lazy"}
            fetchPriority={i < 2 ? "high" : undefined}
            decoding="async"
            draggable={false}
            className="alveole-objet"
            onAnimationEnd={(e) => {
              if (e.animationName === "alveole-objet") onImprime();
            }}
          />
          <span className="alveole-buse" />
        </span>
        <span className="alveole-legende">
          <span className="alveole-titre">{p.nom}</span>
          <span className="alveole-infos">
            <span>{p.etiquette}</span>
            {p.agrandi && <span className="alveole-agrandi">Agrandi</span>}
            <b>{formatPrix(p.prix_dh)}</b>
          </span>
        </span>
      </button>
    </li>
  );
}

function EtatVide({ univers, filtre, onToutVoir }: { univers: Univers; filtre: string; onToutVoir: () => void }) {
  const enfants = univers === "enfants";
  const message = `Bonjour ${MARQUE.nom}, j'ai un projet sur-mesure pour l'univers ${LIBELLE_UNIVERS[univers]} (${filtre.toLowerCase()}) : `;
  return (
    <div className="etagere-vide" data-testid="etagere-vide">
      <Khatam className="etagere-vide-khatam" epaisseur={0.8} />
      <div className="etagere-vide-texte">
        <p className="etagere-vide-titre">
          {enfants ? "Cette alvéole attend ses premiers objets." : "Ce rayon attend ses premières pièces."}
        </p>
        <p>
          Rien pour « {filtre} » sur l&apos;étagère pour l&apos;instant. Décrivez-nous ce qu&apos;il vous faut : nous
          pouvons le concevoir et l&apos;imprimer sur-mesure.
        </p>
        <div className="etagere-vide-actions">
          <a href={lienWhatsApp(message)} target="_blank" rel="noopener noreferrer" className="bouton-plein">
            Décrire mon idée sur WhatsApp
            <span className="masque"> (nouvel onglet)</span>
          </a>
          <button type="button" onClick={onToutVoir} className="bouton-contour">
            Voir toute l&apos;étagère
          </button>
        </div>
      </div>
    </div>
  );
}
