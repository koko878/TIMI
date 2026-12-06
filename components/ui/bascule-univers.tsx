"use client";

/*
 * Adapté de Spatial Product Showcase (21st.dev) : la bascule « îlot » entre
 * deux produits, l'indicateur actif qui glisse de l'un à l'autre et le
 * panneau de détails qui arrive en cascade.
 * Adaptation TIMI : la bascule se fait entre les deux univers, Enfants (émail
 * vert zellige) et Auto & Moto (émail bleu nuit). Au survol ou au focus d'une
 * porte, la niche voisine change d'objet et d'émail ; l'indicateur, un filet
 * d'émail blanc, glisse sous la porte active. Les détails sont vrais (nom,
 * prix, matière, couleurs de filament) et s'affichent dans le cartel de la
 * niche. Sans `motion` : une transition CSS suffit et ne pèse rien.
 */

import Link from "next/link";
import type { CSSProperties } from "react";
import { Khatam } from "@/components/timi/Khatam";
import { Fleche } from "@/components/timi/Fleche";
import { cn } from "@/lib/utils";

export type Porte = {
  id: string;
  href: string;
  nom: string;
  description: string;
  humeur: "zellige" | "nuit" | "cobalt" | "acier";
  /** Lien externe (WhatsApp) : ouvert dans un nouvel onglet. */
  externe?: boolean;
  /** Libellé du pied de porte, « Entrer » par défaut. */
  action?: string;
};

export function BasculeUnivers({
  portes,
  actif,
  onSurvol,
  className,
}: {
  portes: readonly Porte[];
  /** Porte dont l'objet est dans la niche, ou null. */
  actif: string | null;
  onSurvol?: (id: string) => void;
  className?: string;
}) {
  const index = portes.findIndex((p) => p.id === actif);
  return (
    <nav aria-label="Univers" className={cn("bascule-univers", className)}>
      <ul style={{ "--portes": portes.length, "--actif": Math.max(0, index) } as CSSProperties} data-actif={index >= 0 || undefined} data-index={Math.max(0, index)}>
        {portes.map((p) => (
          <li key={p.id}>
            <Link
              href={p.href}
              className="porte"
              data-humeur={p.humeur}
              onPointerEnter={onSurvol && (() => onSurvol(p.id))}
              onFocus={onSurvol && (() => onSurvol(p.id))}
              {...(p.externe ? { target: "_blank", rel: "noopener noreferrer" } : null)}
            >
              <Khatam className="porte-marque" epaisseur={1.2} />
              <span className="porte-nom">{p.nom}</span>
              <span className="porte-desc">{p.description}</span>
              <span className="porte-pied">
                {p.action ?? "Entrer"}
                <Fleche className="size-5" />
              </span>
              {p.externe && <span className="masque"> (ouvre WhatsApp dans un nouvel onglet)</span>}
            </Link>
          </li>
        ))}
      </ul>
      <span aria-hidden="true" className="bascule-indicateur" />
    </nav>
  );
}
