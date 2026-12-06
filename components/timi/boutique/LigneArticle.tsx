"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { mediaProduit } from "@/lib/chemins";
import { formatPrix } from "@/lib/format";
import { cleLigne, type LignePanier } from "@/lib/panier";
import { cn } from "@/lib/utils";
import { Quantite } from "./Quantite";
import "./boutique.css";

/**
 * Vrai si l'image de la ligne montre l'objet dans la couleur choisie : la vignette de
 * cette couleur (« apercu-rose-bonbon-600.webp », medias.vignettes). Une autre image
 * (l'aperçu dans la couleur par défaut, un ancien panier) montrerait une autre couleur.
 */
function imageEnCouleur(l: LignePanier): boolean {
  return l.image.endsWith(`-${l.couleur.slug}-600.webp`) || l.image.endsWith(`-${l.couleur.slug}.webp`);
}

/**
 * La vignette de la ligne (règle 2 : l'objet a toujours la bonne couleur) : l'objet
 * dans le filament choisi, sinon une pastille de ce filament, jamais l'objet d'une
 * autre couleur. Le nom de la couleur est écrit à côté, dans les détails de la ligne.
 */
function Vignette({ ligne }: { ligne: LignePanier }) {
  const [echec, setEchec] = useState(false);
  const enfants = ligne.univers === "enfants";
  const image = imageEnCouleur(ligne) && !echec;
  return (
    <span
      className="vignette-alveole"
      data-email={enfants ? "cobalt" : "nuit"}
      data-vignette={image ? "objet" : "pastille"}
      aria-hidden="true"
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- export statique, vignette déjà dimensionnée
        <img
          src={mediaProduit(ligne.slug, ligne.image)}
          alt=""
          decoding="async"
          loading="lazy"
          onError={() => setEchec(true)}
          className="vignette-objet"
        />
      ) : (
        <span className="vignette-pastille" style={{ backgroundColor: ligne.couleur.hex }} />
      )}
    </span>
  );
}

/** Une ligne d'articles (tiroir, demande, reçu), modifiable ou non. */
export function LigneArticle({
  ligne,
  onQuantite,
  onRetirer,
  className,
}: {
  ligne: LignePanier;
  onQuantite?: (cle: string, q: number) => void;
  onRetirer?: (cle: string) => void;
  className?: string;
}) {
  const cle = cleLigne(ligne);
  return (
    <li className={cn("ligne-article", className)} data-testid="ligne-panier" data-cle={cle}>
      <Vignette ligne={ligne} />
      <div className="ligne-corps">
        <div className="ligne-tete">
          <span className="ligne-nom">{ligne.nom}</span>
          <span className="ligne-prix">{formatPrix(ligne.prix_unitaire_dh * ligne.quantite)}</span>
        </div>
        <span className="ligne-details">
          <span aria-hidden="true" className="ligne-nuance" style={{ backgroundColor: ligne.couleur.hex }} />
          {ligne.couleur.nom} · {ligne.materiau}
          {!onQuantite && <> · quantité {ligne.quantite}</>}
        </span>
        {onQuantite && (
          <div className="ligne-actions">
            <Quantite taille="sm" valeur={ligne.quantite} nom={ligne.nom} onChange={(q) => onQuantite(cle, q)} />
            {onRetirer && (
              <button type="button" onClick={() => onRetirer(cle)} className="ligne-retirer">
                <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
                Retirer<span className="masque"> {ligne.nom}</span>
              </button>
            )}
          </div>
        )}
        {onQuantite && ligne.quantite > 1 && (
          <span className="ligne-unite">{formatPrix(ligne.prix_unitaire_dh)} l&apos;unité</span>
        )}
      </div>
    </li>
  );
}

/** Vrai si la vignette affichée est un aperçu procédural (apercu-<couleur>-600.webp), pas un rendu final. */
const estApercu = (l: LignePanier) => /^apercu[.-]/.test(l.image) && imageEnCouleur(l);

/** Mention discrète sous une liste de vignettes, tant qu'elles sont des aperçus. */
export function MentionApercus({ lignes }: { lignes: LignePanier[] }) {
  if (!lignes.some(estApercu)) return null;
  return <p className="mention-apercus">Vignettes : aperçus 3D, rendus finaux à venir.</p>;
}
