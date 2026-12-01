import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/*
 * Dessins de la vitrine, tracés à la main en SVG (aucune image téléchargée).
 * Tous sont décoratifs : le texte voisin porte l'information.
 */

type Lettre = { c: string; fond: string; ombre: string };

/**
 * Un prénom en lettres imprimées : extrusion pleine, contour d'encre de 2 px
 * à l'échelle, et les fines lignes de couches qui strient chaque lettre.
 */
export function PrenomStrie({
  id,
  lettres,
  className,
  largeur = 420,
}: {
  /** Identifiant unique sur la page (motif SVG). */
  id: string;
  lettres: readonly Lettre[];
  className?: string;
  /** Largeur de la boîte de vue, à ajuster au nombre de lettres. */
  largeur?: number;
}) {
  const motif = `couches-${id}`;
  const texte = (remplir: (l: Lettre) => string, dy = 0, contour = true) => (
    <text
      x={largeur / 2}
      y={142 + dy}
      textAnchor="middle"
      style={{ fontFamily: "var(--font-sans)" }}
      fontWeight={800}
      fontSize={150}
      letterSpacing={-4}
      stroke={contour ? "#141414" : "none"}
      strokeWidth={contour ? 4 : 0}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {lettres.map((l, i) => (
        <tspan key={i} fill={remplir(l)} dx={i === 0 ? 0 : 6}>
          {l.c}
        </tspan>
      ))}
    </text>
  );

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${largeur} 168`} className={cn("block h-auto w-full overflow-visible", className)}>
      <defs>
        {/* Couche de 0,2 mm : un trait de 2 unités toutes les 6. */}
        <pattern id={motif} width="8" height="6" patternUnits="userSpaceOnUse">
          <rect width="8" height="2" fill="rgb(0 0 0 / 0.13)" />
        </pattern>
      </defs>
      {texte((l) => l.ombre, 11)}
      {texte((l) => l.fond)}
      {texte(() => `url(#${motif})`, 0, false)}
    </svg>
  );
}

/** Le prénom LINA de l'accueil (maquette Main). */
export const LINA: readonly Lettre[] = [
  { c: "L", fond: "#FF5DA2", ombre: "#C93A7C" },
  { c: "I", fond: "#3D5AFE", ombre: "#2236B0" },
  { c: "N", fond: "#FFFFFF", ombre: "#D9A400" },
  { c: "A", fond: "#1FB57A", ombre: "#11845A" },
];

/** Le prénom SAM du panneau « Je personnalise » (maquette Enfants). */
export const SAM: readonly Lettre[] = [
  { c: "S", fond: "#FFC93C", ombre: "#D9A400" },
  { c: "A", fond: "#FFFFFF", ombre: "#C93A7C" },
  { c: "M", fond: "#3D5AFE", ombre: "#2236B0" },
];

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * Le support téléphone guidon du catalogue, en vue de face cotée.
 * Cotes réelles de la fiche : 95 mm de large, 110 mm de haut, guidon Ø 22 mm.
 * À placer dans <Impression mode="trace">.
 */
export function SupportGuidonCote({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 460 360"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full", className)}
    >
      <g stroke="#C6FF3D" strokeWidth="2.5">
        <path className="trace" style={i(0)} pathLength={1} d="M164 52 H296 Q322 52 322 78 V220 Q322 246 296 246 H164 Q138 246 138 220 V78 Q138 52 164 52 Z" />
        <path className="trace" style={i(1)} pathLength={1} d="M138 86 H322 M138 212 H322" />
        <path className="trace" style={i(2)} pathLength={1} d="M164 52 V246 M296 52 V246" />
        <path className="trace" style={i(3)} pathLength={1} d="M214 246 V276 M246 246 V276" />
        <circle className="trace" style={i(4)} pathLength={1} cx="230" cy="300" r="26" />
        <circle className="trace" style={i(5)} pathLength={1} cx="230" cy="300" r="11" />
      </g>
      <g className="trace-apres">
        <g stroke="#6B737B" strokeWidth="1.2" strokeDasharray="4 5">
          <path d="M96 52 V326 M86 52 H112 M86 326 H112" />
          <path d="M138 24 H322 M138 14 V36 M322 14 V36" />
          <path d="M268 300 H372" />
        </g>
        <g fill="#B8BEC4" style={{ fontFamily: "var(--font-mono)" }} fontSize="17">
          <text x="230" y="17" textAnchor="middle">95.0</text>
          <text x="80" y="194" textAnchor="end">110.0</text>
          <text x="380" y="306">Ø 22</text>
        </g>
      </g>
    </svg>
  );
}

/** Une pièce conçue de zéro, cotée (maquette Moto, panneau sur-mesure). */
export function PieceSurMesure({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 230"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full", className)}
    >
      <g stroke="#0C0E11" strokeWidth="3">
        <path className="trace" style={i(0)} pathLength={1} d="M60 170 L120 60 L280 60 L330 110 L250 190 L80 190 Z" />
        <circle className="trace" style={i(1)} pathLength={1} cx="215" cy="125" r="28" />
        <circle className="trace" style={i(2)} pathLength={1} cx="215" cy="125" r="10" />
        <path className="trace" style={i(3)} pathLength={1} d="M120 60 L120 30 M280 60 L280 30" />
      </g>
      <g className="trace-apres">
        <g stroke="#0C0E11" strokeWidth="1.5" strokeDasharray="5 5">
          <path d="M120 22 L280 22" />
          <path d="M350 110 L350 190" />
        </g>
        <g fill="#0C0E11" style={{ fontFamily: "var(--font-mono)" }} fontSize="15" fontWeight={700}>
          <text x="180" y="15">92.0</text>
          <text x="360" y="155">48.0</text>
        </g>
      </g>
    </svg>
  );
}

/** Le dessin d'enfant d'où part une création (maquette Enfants). */
export function DessinEnfant({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 130"
      fill="none"
      stroke="#141414"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full", className)}
    >
      <path d="M30 40c-6-20 10-32 26-26 14-12 34 4 26 22 14 10 8 34-8 34l4 40M44 70l-6 44M56 30h.1M72 32h.1M50 50c6 6 14 6 20 0" />
    </svg>
  );
}

/** Étoile imprimée, striée de couches (maquettes Main et Enfants). */
export function EtoileImprimee({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 70 74" className={cn("block h-auto", className)}>
      <defs>
        <pattern id={`etoile-${id}`} width="6" height="5" patternUnits="userSpaceOnUse">
          <rect width="6" height="1.6" fill="rgb(0 0 0 / 0.14)" />
        </pattern>
      </defs>
      <path d="M35 9l8 22 23 1-18 14 6 23-19-13-19 13 6-23L4 32l23-1z" fill="#C93A7C" stroke="#141414" strokeWidth="3" strokeLinejoin="round" />
      <path d="M35 4l8 22 23 1-18 14 6 23-19-13-19 13 6-23L4 27l23-1z" fill="#FF5DA2" stroke="#141414" strokeWidth="3" strokeLinejoin="round" />
      <path d="M35 4l8 22 23 1-18 14 6 23-19-13-19 13 6-23L4 27l23-1z" fill={`url(#etoile-${id})`} />
    </svg>
  );
}
