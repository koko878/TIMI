"use client";

import { Trash2 } from "lucide-react";
import { formatPrix } from "@/lib/format";
import { cleLigne, type LignePanier } from "@/lib/panier";
import { cn } from "@/lib/utils";
import { ObjetVisuel } from "./ObjetVisuel";
import { Quantite } from "./Quantite";
import "./boutique.css";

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
  const enfants = ligne.univers === "enfants";
  return (
    <li className={cn("ligne-article", className)} data-testid="ligne-panier" data-cle={cle}>
      <span className="vignette-alveole" data-email={enfants ? "cobalt" : "nuit"} aria-hidden="true">
        <ObjetVisuel
          slug={ligne.slug}
          univers={ligne.univers}
          image={ligne.image}
          couleur={ligne.couleur.hex}
          petit
          className="vignette-objet"
        />
      </span>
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

/** Vrai si la vignette est un aperçu procédural (apercu.webp, apercu.svg), pas un rendu final. */
const estApercu = (l: LignePanier) => /^apercu[.-]/.test(l.image);

/** Mention discrète sous une liste de vignettes, tant qu'elles sont des aperçus. */
export function MentionApercus({ lignes }: { lignes: LignePanier[] }) {
  if (!lignes.some(estApercu)) return null;
  return <p className="mention-apercus">Vignettes : aperçus 3D, rendus finaux à venir.</p>;
}
