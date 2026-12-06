"use client";

import { Rotate3d } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type CSSProperties,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";
import { poseFiche } from "@/lib/poses3d";
import { peutLancerLa3D } from "@/lib/webgl";
import type { Cadrage, Humeur } from "../Scene3D";
import { useMouvementReduit } from "../useMouvementReduit";
import type { ProduitVue } from "./types";

type PropsScene = {
  glb: string | null;
  humeur: Humeur;
  progres: RefObject<number>;
  reduit: boolean;
  actif: boolean;
  onPret: (glb: string) => void;
  couleur?: string;
  cadrage?: Cadrage;
  pose?: number;
};

/** Impression de l'image fixe au chargement de la page produit (CSS, .niche-scene[data-initial]). */
const DUREE_IMPRESSION = 2600;
/** Le modèle 3D prend la place de l'image, couche par couche. */
const DUREE_RELEVE = 2200;
const COUCHES = 56;

const sansAbonnement = () => () => {};
const sortie = (p: number) => 1 - Math.pow(1 - p, 2.2);
const couche = (q: number) => (q >= 1 ? 1 : Math.floor(q * COUCHES) / COUCHES);

/** La 3D se lance seule si l'appareil la porte (lib/webgl.ts) ; `?3d=1` la force (vérification visuelle). */
function peut3D(): boolean {
  if (new URLSearchParams(window.location.search).get("3d") === "1") return true;
  return peutLancerLa3D();
}

/**
 * L'objet dans sa niche, sur la fiche : le champ d'émail (zellige pour
 * Enfants, bleu nuit pour Auto & Moto), l'alfiz strié, l'arche et son seuil.
 * Mêmes matières que la niche de la vitrine (components/timi/vitrine.css).
 *
 * 1. L'image fixe (WebP de l'Atelier) s'affiche d'abord. Sur la page produit,
 *    elle s'imprime couche par couche ; dans la fiche de l'étagère, elle
 *    arrive de l'alvéole par la transition de vue.
 * 2. Si l'appareil porte la 3D, la scène react-three-fiber (Scene3D) est
 *    importée en différé ; sinon, le bouton « Faire tourner en 3D » la lance.
 *    Le vrai modèle prend alors la place de l'image, une fois, couche par couche.
 * 3. La couleur choisie recolore le modèle (mailles imprimées seulement).
 * 4. Le modèle repose dans la pose de son alvéole et oscille doucement autour
 *    (immobile avec prefers-reduced-motion) ; on peut le faire glisser.
 */
export function NicheFiche({
  produit,
  couleur,
  nomCouleur,
  nomCouleurApercu,
  imprimer,
  nomTransition,
  prioritaire,
}: {
  produit: ProduitVue;
  /** Hex de la couleur choisie. */
  couleur: string;
  nomCouleur: string;
  /** Nom de la couleur dans laquelle l'image fixe a été rendue. */
  nomCouleurApercu: string | null;
  /** L'image s'imprime au chargement (page produit). */
  imprimer: boolean;
  /** view-transition-name de l'objet (passage alvéole → niche). */
  nomTransition?: string;
  prioritaire: boolean;
}) {
  const humeur: Humeur = produit.univers === "auto-moto" ? "nuit" : "zellige";
  const reduit = useMouvementReduit();
  const capable = useSyncExternalStore(sansAbonnement, peut3D, () => false);
  const [demande, setDemande] = useState(false);
  const [Scene, setScene] = useState<ComponentType<PropsScene> | null>(null);
  const [pret, setPret] = useState(false);
  const [releve, setReleve] = useState(false);
  const [visible, setVisible] = useState(true);
  const [initial, setInitial] = useState(imprimer);

  const champ = useRef<HTMLDivElement>(null);
  /** Hauteur imprimée du modèle 3D (0 à 1), lue par la scène à chaque image. */
  const progres = useRef(0);
  const anim = useRef<number | null>(null);
  const t0 = useRef(0);

  const glb = produit.glb;
  const lancer = Boolean(glb) && (demande || capable);
  const mode3D = Boolean(Scene && pret);

  // Fin de l'impression de l'image (page produit).
  useEffect(() => {
    t0.current = performance.now();
    if (!imprimer) return;
    const t = window.setTimeout(() => setInitial(false), DUREE_IMPRESSION);
    return () => window.clearTimeout(t);
  }, [imprimer]);

  // Import différé de la scène : au repos du navigateur, ou tout de suite sur demande.
  useEffect(() => {
    if (!lancer || Scene) return;
    let annule = false;
    const charger = () =>
      import("../Scene3D").then((m) => {
        if (!annule) setScene(() => m.default as ComponentType<PropsScene>);
      });
    if (demande) {
      charger();
      return () => {
        annule = true;
      };
    }
    const w = window as Window & {
      requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const id = w.requestIdleCallback ? w.requestIdleCallback(charger, { timeout: 1500 }) : window.setTimeout(charger, 600);
    return () => {
      annule = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [lancer, demande, Scene]);

  // La scène ne se redessine que lorsque la niche est à l'écran (fiche fermée : plus rien).
  useEffect(() => {
    const el = champ.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(
    () => () => {
      if (anim.current) cancelAnimationFrame(anim.current);
    },
    [],
  );

  const poser = useCallback((r: number) => {
    progres.current = r;
    champ.current?.style.setProperty("--r", String(couche(r)));
  }, []);

  /** Le modèle est prêt : il se relève dans la niche et l'image s'efface sous lui. */
  const surPret = useCallback(() => {
    setPret(true);
    if (reduit) {
      poser(1);
      return;
    }
    const demarrer = () => {
      setReleve(true);
      const debut = performance.now();
      const tic = (t: number) => {
        const p = Math.min(1, (t - debut) / DUREE_RELEVE);
        poser(sortie(p));
        if (p < 1) anim.current = requestAnimationFrame(tic);
        else {
          anim.current = null;
          poser(1);
          setReleve(false);
        }
      };
      anim.current = requestAnimationFrame(tic);
    };
    // L'image est encore en train de s'imprimer : le relevé attend la fin.
    const reste = imprimer ? DUREE_IMPRESSION - (performance.now() - t0.current) : 0;
    if (reste > 0) {
      progres.current = 0;
      window.setTimeout(demarrer, reste);
    } else demarrer();
  }, [imprimer, poser, reduit]);

  const autreCouleur = nomCouleurApercu !== null && nomCouleurApercu !== nomCouleur;
  const etat = mode3D
    ? "Faites glisser pour tourner l'objet."
    : autreCouleur
      ? `Image en ${nomCouleurApercu.toLowerCase()}. Votre ${nomCouleur.toLowerCase()} se voit en 3D.`
      : null;

  return (
    <figure className="niche-fiche" data-humeur={humeur}>
      <div
        ref={champ}
        className="niche-champ glacure"
        data-humeur={humeur}
        style={{ "--q": 1, "--r": 0, "--m": 1 } as CSSProperties}
        data-testid="visuel-produit"
      >
        <div className="alfiz" data-humeur={humeur}>
          <div className="arche">
            <div className="arche-fond" aria-hidden="true" />
            <div
              className="niche-scene"
              data-initial={(initial && !reduit) || undefined}
              data-3d={mode3D || undefined}
              data-releve={releve || undefined}
              role="img"
              aria-label={
                mode3D
                  ? `${produit.nom}, aperçu 3D en ${nomCouleur.toLowerCase()}, glissez pour le faire tourner.`
                  : `${produit.nom}, aperçu.`
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- export statique, image déjà dimensionnée par l'Atelier */}
              <img
                src={produit.visuel.src}
                srcSet={produit.visuel.srcSet ?? undefined}
                sizes="(max-width: 1023px) 80vw, 460px"
                alt=""
                className="niche-image"
                fetchPriority={prioritaire ? "high" : "auto"}
                decoding="async"
                draggable={false}
                style={nomTransition ? { viewTransitionName: nomTransition } : undefined}
              />
              {Scene && glb && (
                <Scene
                  glb={glb}
                  humeur={humeur}
                  progres={progres}
                  reduit={reduit}
                  actif={visible}
                  onPret={surPret}
                  couleur={couleur}
                  cadrage="fiche"
                  pose={poseFiche(produit.slug)}
                />
              )}
              <span className="niche-buse" aria-hidden="true" />
            </div>
            <div className="seuil" aria-hidden="true" />
          </div>
        </div>

        <figcaption className="niche-fiche-cartel">
          <p className="niche-fiche-ligne">
            <span>{produit.visuel.rendu || glb ? "Aperçu 3D, rendu final à venir" : "Silhouette provisoire, rendu à venir"}</span>
            {produit.dimensions && <span className="tabular-nums">{produit.dimensions}</span>}
          </p>
          <div className="niche-fiche-ligne">
            <p aria-live="polite" className={cn("niche-fiche-etat", !etat && "masque")}>
              {etat}
            </p>
            {glb && !lancer && (
              <button type="button" onClick={() => setDemande(true)} className="bouton-niche">
                <Rotate3d aria-hidden="true" className="size-[18px]" />
                Faire tourner en 3D
              </button>
            )}
            {lancer && !mode3D && <span className="niche-fiche-chargement">Chargement du modèle 3D…</span>}
          </div>
        </figcaption>
      </div>
    </figure>
  );
}
