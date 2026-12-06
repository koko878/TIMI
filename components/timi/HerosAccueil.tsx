"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BasculeUnivers, type Porte } from "@/components/ui/bascule-univers";
import { LignesProgression } from "@/components/ui/lignes-progression";
import { Fleche } from "./Fleche";
import { Niche3D } from "./Niche3D";
import { useMouvementReduit } from "./useMouvementReduit";
import type { ObjetVitrine } from "./vitrine";

/** Temps de pose d'un objet dans la niche avant le suivant (défilement automatique). */
const POSE = 7000;

const PORTES: readonly (Porte & { objet: string })[] = [
  {
    id: "enfants",
    href: "/enfants/",
    nom: "Enfants",
    description: "Jouets, veilleuses, déco de chambre, et les dessins de vos enfants en vrai.",
    humeur: "zellige",
    objet: "veilleuse-lune",
  },
  {
    id: "auto-moto",
    href: "/auto-moto/",
    nom: "Auto & Moto",
    description: "Accessoires et pièces introuvables, faits d'après vos photos et vos cotes.",
    humeur: "nuit",
    objet: "support-telephone-guidon",
  },
];

/**
 * Premier écran de l'accueil : le titre sur le mur de chaux, l'action safran,
 * les deux portes d'univers, et à droite le champ d'émail pleine hauteur qui
 * porte la niche. Une seule orchestration : la niche imprime son objet,
 * passe seule au suivant (lignes de progression), et change d'objet et
 * d'émail au survol ou au focus d'une porte.
 */
export function HerosAccueil({ objets, lienIdee }: { objets: readonly ObjetVitrine[]; lienIdee: string }) {
  const [actif, setActif] = useState(objets[0]?.slug ?? "");
  const [survol, setSurvol] = useState(false);
  const reduit = useMouvementReduit(true);
  const [visible, setVisible] = useState(true);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const objet = objets.find((o) => o.slug === actif) ?? objets[0];
  const porteActive = PORTES.find((p) => p.id === objet.univers)?.id ?? null;
  const lignes = useMemo(() => objets.map((o) => ({ id: o.slug, libelle: `Montrer ${o.nom}` })), [objets]);

  const suivant = useCallback(() => {
    setActif((a) => {
      const i = objets.findIndex((o) => o.slug === a);
      return objets[(i + 1) % objets.length].slug;
    });
  }, [objets]);

  const surPorte = useCallback(
    (id: string) => {
      const porte = PORTES.find((p) => p.id === id);
      if (!porte) return;
      const courant = objets.find((o) => o.slug === actif);
      // Déjà dans l'univers : la niche garde son objet.
      if (courant?.univers === porte.id) return;
      if (objets.some((o) => o.slug === porte.objet)) setActif(porte.objet);
    },
    [actif, objets],
  );

  return (
    <section
      ref={section}
      className="heros"
      aria-labelledby="titre-accueil"
      onPointerEnter={() => setSurvol(true)}
      onPointerLeave={() => setSurvol(false)}
      onFocusCapture={() => setSurvol(true)}
      onBlurCapture={() => setSurvol(false)}
    >
      <h1 id="titre-accueil" className="heros-titre">
        <span className="titre-l1">Votre idée </span>
        <span className="titre-l2">devient un </span>
        <span className="ligne-objet">
          <span className="strie">objet.</span>
          <span className="prolonge" aria-hidden="true" />
        </span>
      </h1>
      <p className="heros-chapo">
        Nous l&apos;imprimons en 3D, couche par couche, dans notre atelier au Maroc. Choisissez un objet sur
        l&apos;étagère ou décrivez-nous ce que vous imaginez. Vous payez à la livraison.
      </p>
      <div className="heros-actions">
        <a className="bouton-safran" href={lienIdee} target="_blank" rel="noopener noreferrer">
          Décrivez votre idée
          <Fleche className="size-[18px]" />
          <span className="masque"> (ouvre WhatsApp dans un nouvel onglet)</span>
        </a>
        <Link className="lien-trait" href="/#etagere">
          Voir l&apos;étagère
        </Link>
      </div>

      <Niche3D
        className="heros-champ"
        objet={objet}
        objets={objets}
        origineBulle={objet.univers === "auto-moto" ? "0% 100%" : "0% 100%"}
        pied={
          objets.length > 1 && (
            <LignesProgression
              libelle="Objets de la niche"
              lignes={lignes}
              actif={objet.slug}
              onChoisir={setActif}
              onFin={suivant}
              duree={POSE}
              enPause={reduit || survol || !visible}
            />
          )
        }
      />

      <BasculeUnivers className="heros-portes" portes={PORTES} actif={porteActive} onSurvol={surPorte} />

      <p className="heros-socle">Imprimé à la commande sur une Bambu Lab P2S, dans notre atelier au Maroc.</p>
    </section>
  );
}
