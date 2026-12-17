"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import { useMouvementReduit } from "../useMouvementReduit";
import type { ProduitVue } from "./types";

/** Révélation de la photo au chargement de la page produit (CSS, .niche-scene[data-initial]). */
const DUREE_IMPRESSION = 2600;
/** Révélation courte d'une photo choisie ensuite (CSS, .niche-scene[data-rapide]). */
const DUREE_RAPIDE = 700;
/** Balayage horizontal minimal (px) pour passer à la photo voisine. */
const BALAYAGE = 40;

/**
 * L'objet dans sa niche, sur la fiche : le champ d'émail (zellige pour
 * Enfants, bleu nuit pour Auto & Moto), l'alfiz strié, l'arche et son seuil,
 * la photo détourée posée sur le seuil. Mêmes matières que la niche de la
 * vitrine (components/timi/vitrine.css).
 *
 * - Sur la page produit, la photo se révèle couche par couche ; dans la fiche
 *   de l'étagère, elle arrive de l'alvéole par la transition de vue.
 * - Les photos du produit se parcourent par les miniatures du cartel, ou d'un
 *   balayage sur la niche (mobile). Chaque nouvelle photo se révèle à son tour,
 *   plus vite : la longue impression n'a lieu qu'une fois, au chargement.
 * - Choisir une couleur montre la photo de cette couleur quand elle existe ;
 *   choisir la miniature d'une couleur choisit cette couleur (règle 2 : la
 *   photo et le choix restent d'accord). Sans photo de la couleur choisie, le
 *   cartel le dit.
 */
export function NicheFiche({
  produit,
  couleur,
  nomsCouleurs,
  couleursChoisissables,
  onCouleur,
  imprimer,
  nomTransition,
  prioritaire,
}: {
  produit: ProduitVue;
  /** Slug de la couleur choisie. */
  couleur: string;
  /** Slug → nom de chaque couleur du produit. */
  nomsCouleurs: Record<string, string>;
  /** Couleurs proposées dans le matériau choisi. */
  couleursChoisissables: readonly string[];
  onCouleur: (slug: string) => void;
  /** La photo se révèle au chargement (page produit). */
  imprimer: boolean;
  /** view-transition-name de l'objet (passage alvéole → niche). */
  nomTransition?: string;
  prioritaire: boolean;
}) {
  const humeur = produit.univers === "auto-moto" ? "nuit" : "zellige";
  const photos = produit.photos;
  const reduit = useMouvementReduit();
  const indexDe = (slug: string) => photos.findIndex((p) => p.couleur === slug);
  const [index, setIndex] = useState(() => Math.max(0, indexDe(couleur)));
  const [revele, setRevele] = useState<number | null>(imprimer ? -1 : null);

  // La couleur choisie change : sa photo vient dans la niche, si elle existe.
  const [couleurVue, setCouleurVue] = useState(couleur);
  if (couleur !== couleurVue) {
    setCouleurVue(couleur);
    const i = indexDe(couleur);
    if (i >= 0 && i !== index) {
      setIndex(i);
      setRevele(i);
    }
  }

  // Fin de la révélation : longue au chargement de la page produit, courte ensuite.
  const premiere = revele === -1;
  useEffect(() => {
    if (revele === null) return;
    const t = window.setTimeout(() => setRevele(null), revele === -1 ? DUREE_IMPRESSION : DUREE_RAPIDE);
    return () => window.clearTimeout(t);
  }, [revele]);

  function montrer(i: number) {
    const n = (i + photos.length) % photos.length;
    if (n === index) return;
    setIndex(n);
    setRevele(n);
    const c = photos[n].couleur;
    if (c && c !== couleur && couleursChoisissables.includes(c)) onCouleur(c);
  }

  // Balayage horizontal sur la niche (mobile) : photo voisine.
  const depart = useRef<{ x: number; y: number } | null>(null);
  const surBas = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") depart.current = { x: e.clientX, y: e.clientY };
  };
  const surHaut = (e: PointerEvent) => {
    const d = depart.current;
    depart.current = null;
    if (!d || photos.length < 2) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > BALAYAGE && Math.abs(dx) > Math.abs(e.clientY - d.y) * 1.5) montrer(index + (dx < 0 ? 1 : -1));
  };

  const photo = photos[index] ?? photos[0];
  const couleurPhoto = photo.couleur;
  const autreCouleur = couleurPhoto !== null && couleurPhoto !== couleur;
  const etat = autreCouleur
    ? `Photo en ${nomsCouleurs[couleurPhoto]?.toLowerCase()}. Pas encore de photo en ${nomsCouleurs[couleur]?.toLowerCase()}.`
    : null;
  const description = [
    `${produit.nom}${couleurPhoto ? `, en ${nomsCouleurs[couleurPhoto]?.toLowerCase()}` : ""}`,
    photos.length > 1 ? `photo ${index + 1} sur ${photos.length}` : null,
    produit.provisoire ? "photo provisoire" : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <figure className="niche-fiche" data-humeur={humeur} data-galerie={photos.length > 1 || undefined}>
      <div
        className="niche-champ glacure"
        data-humeur={humeur}
        style={{ "--q": 1, "--m": 1 } as CSSProperties}
        data-testid="visuel-produit"
      >
        <div className="alfiz" data-humeur={humeur}>
          <div className="arche">
            <div className="arche-fond" aria-hidden="true" />
            <div
              key={revele === null ? "repos" : `revele-${revele}`}
              className="niche-scene"
              data-initial={(revele !== null && !reduit) || undefined}
              data-rapide={(revele !== null && !premiere && !reduit) || undefined}
              role="img"
              aria-label={`${description}.`}
              onPointerDown={surBas}
              onPointerUp={surHaut}
              onPointerCancel={() => (depart.current = null)}
            >
              <div className="niche-objet">
                {/* eslint-disable-next-line @next/next/no-img-element -- export statique, photo déjà dimensionnée par l'Atelier */}
                <img
                  src={photo.src}
                  srcSet={photo.srcSet}
                  sizes="(max-width: 1023px) 86vw, 480px"
                  alt=""
                  width={800}
                  height={800}
                  className="niche-image"
                  fetchPriority={prioritaire ? "high" : "auto"}
                  decoding="async"
                  draggable={false}
                  style={nomTransition ? { viewTransitionName: nomTransition } : undefined}
                />
                <span className="niche-buse" aria-hidden="true" />
              </div>
            </div>
            <div className="seuil" aria-hidden="true" />
          </div>
        </div>

        <figcaption className="niche-fiche-cartel">
          {photos.length > 1 && (
            <div className="galerie" role="group" aria-label="Photos du produit">
              {photos.map((p, i) => (
                <button
                  key={p.fichier}
                  type="button"
                  className="galerie-miniature"
                  aria-pressed={i === index}
                  aria-label={
                    p.couleur ? `Photo ${i + 1}, en ${nomsCouleurs[p.couleur]?.toLowerCase()}` : `Photo ${i + 1}`
                  }
                  onClick={() => montrer(i)}
                  data-testid={`photo-${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- export statique, miniature de 600 px */}
                  <img src={p.miniature} alt="" width={600} height={600} loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          )}
          {produit.provisoire && (
            <p className="niche-fiche-ligne niche-fiche-provisoire">Photo provisoire : rendu, pas l&apos;objet imprimé</p>
          )}
          <p aria-live="polite" className={cn("niche-fiche-etat", !etat && "masque")}>
            {etat}
          </p>
        </figcaption>
      </div>
    </figure>
  );
}
