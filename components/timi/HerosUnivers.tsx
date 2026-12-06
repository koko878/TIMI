"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BasculeUnivers, type Porte } from "@/components/ui/bascule-univers";
import { LignesProgression } from "@/components/ui/lignes-progression";
import { Niche3D } from "./Niche3D";
import { useMouvementReduit } from "./useMouvementReduit";
import type { ObjetVitrine } from "./vitrine";

const POSE = 7000;

/**
 * Premier écran d'un univers : même architecture que l'accueil (le mur, le
 * champ d'émail et sa niche, le seuil qui porte les portes), avec les objets
 * de l'univers et deux portes : l'étagère et le sur-mesure.
 */
export function HerosUnivers({
  titre,
  intro,
  objets,
  portes,
  socle,
}: {
  titre: ReactNode;
  intro: string;
  objets: readonly ObjetVitrine[];
  portes: readonly Porte[];
  socle: string;
}) {
  const [actif, setActif] = useState(objets[0]?.slug ?? "");
  const [pause, setPause] = useState(false);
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
  const lignes = useMemo(() => objets.map((o) => ({ id: o.slug, libelle: `Montrer ${o.nom}` })), [objets]);
  const suivant = useCallback(() => {
    setActif((a) => objets[(objets.findIndex((o) => o.slug === a) + 1) % objets.length].slug);
  }, [objets]);

  return (
    <section
      ref={section}
      className="heros heros-univers"
      aria-labelledby="titre-univers"
      onPointerEnter={() => setPause(true)}
      onPointerLeave={() => setPause(false)}
      onFocusCapture={() => setPause(true)}
      onBlurCapture={() => setPause(false)}
    >
      <h1 id="titre-univers" className="heros-titre">
        {titre}
      </h1>
      <p className="heros-chapo">{intro}</p>
      {objet && (
        <Niche3D
          className="heros-champ"
          objet={objet}
          objets={objets}
          pied={
            objets.length > 1 && (
              <LignesProgression
                libelle="Objets de la niche"
                lignes={lignes}
                actif={objet.slug}
                onChoisir={setActif}
                onFin={suivant}
                duree={POSE}
                enPause={reduit || pause || !visible}
              />
            )
          }
        />
      )}
      <BasculeUnivers className="heros-portes" portes={portes} actif={null} />
      <p className="heros-socle">{socle}</p>
    </section>
  );
}
