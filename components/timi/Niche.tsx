"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useMouvementReduit } from "./useMouvementReduit";
import { humeur as humeurDe, type ObjetVitrine } from "./vitrine";

type Humeur = "zellige" | "nuit";

/** Durées de la signature (ms). */
export const DUREE_IMPRESSION = 2600;
const DUREE_EFFACE = 420;
/** Nombre de couches visibles de la révélation. */
const COUCHES = 56;

const sortie = (p: number) => 1 - Math.pow(1 - p, 2.2);
const couche = (q: number) => (q >= 1 ? 1 : Math.floor(q * COUCHES) / COUCHES);

/**
 * La niche : un champ d'émail pleine hauteur, l'alfiz strié, l'arche en plein
 * cintre et son seuil d'émail blanc, la photo détourée de l'objet posée sur le
 * seuil avec son ombre, et son cartel.
 *
 * 1. La photo s'affiche d'abord : c'est le LCP. Au chargement, elle se révèle
 *    couche par couche en CSS, du pied vers le haut, sous une ligne de buse
 *    safran (aucun script requis).
 * 2. Quand `objet` change, la photo s'efface couche par couche, une bulle
 *    d'émail révèle la nouvelle couleur du champ, puis le nouvel objet se
 *    révèle à son tour.
 *
 * Avec prefers-reduced-motion, la photo est montrée telle quelle.
 */
export function Niche({
  objet,
  objets,
  origineBulle = "50% 62%",
  pied,
  priorite = true,
  className,
}: {
  objet: ObjetVitrine;
  /** Objets que la niche peut montrer (photos préchargées au repos). */
  objets: readonly ObjetVitrine[];
  /** Point de départ de la bulle d'émail, en coordonnées CSS du champ. */
  origineBulle?: string;
  /** Contenu du cartel, après la barre d'impression (navigation à lignes). */
  pied?: ReactNode;
  priorite?: boolean;
  className?: string;
}) {
  const [affiche, setAffiche] = useState(objet);
  const [fond, setFond] = useState<Humeur>(humeurDe(objet.univers));
  const [bulle, setBulle] = useState<{ humeur: Humeur; n: number } | null>(null);
  const [initial, setInitial] = useState(true);
  const reduit = useMouvementReduit();
  const [phase, setPhase] = useState<"imprime" | "efface" | "repos">("imprime");

  const champ = useRef<HTMLDivElement>(null);
  const progres = useRef(1);
  const anim = useRef<number | null>(null);

  const humeur = humeurDe(affiche.univers);

  /** q : hauteur révélée de la photo (0 à 1), par couches entières. */
  const poser = useCallback((q: number) => {
    progres.current = q;
    const el = champ.current;
    if (!el) return;
    el.style.setProperty("--q", String(couche(q)));
    el.style.setProperty("--m", String(couche(q)));
  }, []);

  const jouer = useCallback((duree: number, pas: (p: number) => void, fin: () => void) => {
    if (anim.current) cancelAnimationFrame(anim.current);
    const t0 = performance.now();
    const tic = (t: number) => {
      const p = Math.min(1, (t - t0) / duree);
      pas(p);
      if (p < 1) anim.current = requestAnimationFrame(tic);
      else {
        anim.current = null;
        fin();
      }
    };
    anim.current = requestAnimationFrame(tic);
  }, []);

  useEffect(
    () => () => {
      if (anim.current) cancelAnimationFrame(anim.current);
    },
    [],
  );

  // Fin de la révélation initiale (CSS) : la niche passe au repos.
  useEffect(() => {
    const t = window.setTimeout(() => setPhase((p) => (p === "imprime" ? "repos" : p)), DUREE_IMPRESSION);
    return () => window.clearTimeout(t);
  }, []);

  // Changement d'objet : effacer, bulle d'émail, révéler.
  useEffect(() => {
    if (objet.slug === affiche.slug) return;
    const changer = () => {
      setInitial(false);
      const suivant = objet;
      if (reduit) {
        poser(1);
        setAffiche(suivant);
        setFond(humeurDe(suivant.univers));
        setPhase("repos");
        return;
      }
      const depart = progres.current;
      setPhase("efface");
      jouer(
        DUREE_EFFACE * Math.max(0.3, depart),
        (p) => poser(depart * (1 - p * p)),
        () => {
          setAffiche(suivant);
          const h = humeurDe(suivant.univers);
          if (h !== fond) setBulle((b) => ({ humeur: h, n: (b?.n ?? 0) + 1 }));
          setPhase("imprime");
          jouer(
            DUREE_IMPRESSION,
            (p) => poser(sortie(p)),
            () => setPhase("repos"),
          );
        },
      );
    };
    // Les changements d'état partent de l'image suivante, hors du rendu de l'effet.
    const depart0 = requestAnimationFrame(changer);
    return () => cancelAnimationFrame(depart0);
    // `fond` est lu au moment du changement, pas suivi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objet, affiche.slug, reduit, jouer, poser]);

  // Préchargement des photos des autres objets, au repos.
  useEffect(() => {
    const t = window.setTimeout(() => {
      for (const o of objets) {
        const img = new Image();
        img.sizes = "(max-width: 1080px) 70vw, 460px";
        img.srcset = o.imageSrcSet;
        img.src = o.image;
      }
    }, 2500);
    return () => window.clearTimeout(t);
  }, [objets]);

  const phaseVue = reduit ? "repos" : phase;
  // « Photo provisoire » reste lisible pendant que la photo se révèle, pas seulement au repos.
  const etat =
    phaseVue === "efface"
      ? "Changement d'objet"
      : affiche.provisoire
        ? "Photo provisoire"
        : phaseVue === "repos"
          ? "Imprimé à la commande"
          : "Impression couche par couche";

  return (
    <div
      ref={champ}
      className={cn("niche-champ glacure", className)}
      data-humeur={fond}
      style={{ "--origine-bulle": origineBulle, "--q": 1, "--m": 1 } as CSSProperties}
    >
      {bulle && (
        <span
          key={bulle.n}
          aria-hidden="true"
          className="champ-bulle"
          data-humeur={bulle.humeur}
          onAnimationEnd={() => {
            setFond(bulle.humeur);
            setBulle(null);
          }}
        />
      )}
      <div className="alfiz" data-humeur={humeur}>
        <div className="arche">
          <div className="arche-fond" aria-hidden="true" />
          <div
            className="niche-scene"
            data-initial={initial || undefined}
            role="img"
            aria-label={`${affiche.nom}, ${affiche.prix}.${affiche.provisoire ? " Photo provisoire." : ""}`}
          >
            <div className="niche-objet">
              {/* eslint-disable-next-line @next/next/no-img-element -- export statique, photo déjà dimensionnée par l'Atelier */}
              <img
                key={affiche.slug}
                src={affiche.image}
                srcSet={affiche.imageSrcSet}
                sizes="(max-width: 1080px) 70vw, 460px"
                alt=""
                width={800}
                height={800}
                className="niche-image"
                fetchPriority={priorite && initial ? "high" : "auto"}
                decoding="async"
                draggable={false}
              />
              <span className="niche-buse" aria-hidden="true" />
            </div>
          </div>
          <div className="seuil" aria-hidden="true" />
        </div>
      </div>
      <div className="cartel">
        <p className="cartel-ligne">
          <span className="cartel-nom" key={affiche.slug}>
            <span className="masque">{affiche.nom}</span>
            {[...affiche.nom].map((c, i) => (
              <span key={i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
                {c === " " ? "\u00a0" : c}
              </span>
            ))}
          </span>
          <span className="cartel-prix" key={`${affiche.slug}-prix`}>
            {affiche.prix}
          </span>
        </p>
        <p className="cartel-details" key={`${affiche.slug}-details`}>
          <span>{affiche.matiere}</span>
          <span className="cartel-pastilles">
            <span className="masque">Couleurs : {affiche.couleurs.map((c) => c.nom).join(", ")}</span>
            {affiche.couleurs.map((c) => (
              <span key={c.hex} aria-hidden="true" style={{ backgroundColor: c.hex }} />
            ))}
          </span>
          <span className="cartel-etat">
            <span>{etat}</span>
            <span className="barre" aria-hidden="true" data-initial={initial || undefined} />
          </span>
        </p>
        {pied}
      </div>
    </div>
  );
}
