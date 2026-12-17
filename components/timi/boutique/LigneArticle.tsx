"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { mediaProduit, variantePhoto } from "@/lib/chemins";
import { formatPrix } from "@/lib/format";
import { cleLigne, type LignePanier } from "@/lib/panier";
import { cn } from "@/lib/utils";
import { Quantite } from "./Quantite";
import "./boutique.css";

/**
 * La vignette de la ligne (règle 2 : l'objet a toujours la bonne couleur) : l'objet
 * dans le filament choisi, sinon une pastille de ce filament, jamais l'objet d'une
 * autre couleur. Le nom de la couleur est écrit à côté, dans les détails de la ligne.
 * L'objet est montré sur sa photo à fond chaux (-600), posée en petite tablette :
 * un objet noir resterait invisible sur l'émail bleu nuit.
 */
function Vignette({ ligne }: { ligne: LignePanier }) {
  const [echec, setEchec] = useState(false);
  const enfants = ligne.univers === "enfants";
  // Une ligne d'un ancien panier (sans la marque de couleur) montre la pastille.
  const image = ligne.image_en_couleur === true && !echec;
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
          src={mediaProduit(ligne.slug, variantePhoto(ligne.image, "600"))}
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
