"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { lienWhatsApp } from "@/lib/commande";
import { formatPrix } from "@/lib/format";
import { MARQUE } from "@/lib/marque";
import { cn } from "@/lib/utils";
import { usePanier } from "../panier/FournisseurPanier";
import { Fleche } from "../Fleche";
import { NicheFiche } from "./NicheFiche";
import { Quantite } from "./Quantite";
import type { ProduitVue } from "./types";
import "./boutique.css";

/**
 * La fiche d'un produit : l'objet dans sa niche à gauche (en haut sur
 * mobile), et à côté son nom, son prix, sa description, le matériau, les
 * couleurs réelles de filament, la quantité, l'ajout au panier et la
 * personnalisation sur WhatsApp. Partagée par la fiche ouverte depuis
 * l'étagère et la page produit.
 */
export function FicheProduit({
  produit,
  mode,
  titreId,
  nomTransition,
}: {
  produit: ProduitVue;
  mode: "dialogue" | "page";
  titreId: string;
  nomTransition?: string;
}) {
  const enfants = produit.univers === "enfants";
  const { ajouter, ouvrir, nombre } = usePanier();
  const [iMateriau, setIMateriau] = useState(0);
  const materiau = produit.materiaux[iMateriau] ?? produit.materiaux[0];
  // Couleur de départ : celle de la photo principale, pour que l'objet montré soit celui choisi.
  const couleurPhoto = produit.photos[0]?.couleur;
  const [slugCouleur, setSlugCouleur] = useState(
    couleurPhoto && materiau?.couleurs.some((c) => c.slug === couleurPhoto)
      ? couleurPhoto
      : (materiau?.couleurs[0]?.slug ?? ""),
  );
  const couleur = materiau?.couleurs.find((c) => c.slug === slugCouleur) ?? materiau?.couleurs[0];
  const [quantite, setQuantite] = useState(1);
  const [ajout, setAjout] = useState<{ n: number; texte: string } | null>(null);
  const idGroupe = useId();

  // Le bouton revient à « Ajouter au panier » après un court instant ; le message reste.
  const [confirme, setConfirme] = useState(false);
  useEffect(() => {
    if (!confirme) return;
    const t = window.setTimeout(() => setConfirme(false), 2200);
    return () => window.clearTimeout(t);
  }, [confirme]);

  if (!materiau || !couleur) return null;

  const Titre = mode === "page" ? "h1" : "h2";
  const meta = [produit.etiquette, produit.age_min_ans !== null ? `Dès ${produit.age_min_ans} ans` : null, produit.taille]
    .filter(Boolean)
    .join(" · ");
  const nomsCouleurs = Object.fromEntries(produit.materiaux.flatMap((m) => m.couleurs).map((c) => [c.slug, c.nom]));

  const messagePerso = enfants
    ? `Bonjour ${MARQUE.nom}, je souhaite personnaliser « ${produit.nom} » (couleur : ${couleur.nom}). Voici mon idée (prénom, motif…) : `
    : `Bonjour ${MARQUE.nom}, je souhaite adapter « ${produit.nom} » à mon véhicule. Marque, modèle et année : `;

  /** Photo de l'objet dans cette couleur (« photo-2.webp »), s'il y en a une. */
  function photoDeCouleur(slug: string): string | undefined {
    return produit.photos.find((x) => x.couleur === slug)?.fichier;
  }

  function choisirMateriau(i: number) {
    setIMateriau(i);
    const m = produit.materiaux[i];
    // Garde la même couleur si elle existe dans le nouveau matériau.
    if (m && !m.couleurs.some((c) => c.slug === slugCouleur)) setSlugCouleur(m.couleurs[0]?.slug ?? "");
  }

  function ajouterAuPanier() {
    if (!couleur || !materiau) return;
    ajouter({
      slug: produit.slug,
      univers: produit.univers,
      nom: produit.nom,
      prix_unitaire_dh: produit.prix_dh,
      quantite,
      couleur: { slug: couleur.slug, nom: couleur.nom, hex: couleur.hex },
      materiau: materiau.materiau,
      // La vignette du panier montre l'objet dans la couleur choisie, sinon une pastille (règle 2).
      image: photoDeCouleur(couleur.slug) ?? produit.photos[0].fichier,
      image_en_couleur: photoDeCouleur(couleur.slug) !== undefined,
    });
    setAjout((a) => ({
      n: (a?.n ?? 0) + 1,
      texte: `${quantite} × ${produit.nom} (${couleur.nom}) ajouté${quantite > 1 ? "s" : ""} au panier.`,
    }));
    setConfirme(true);
  }

  return (
    <div className={cn("fiche", mode === "page" ? "fiche-page" : "fiche-dialogue")}>
      <div className="fiche-niche">
        <NicheFiche
          produit={produit}
          couleur={couleur.slug}
          nomsCouleurs={nomsCouleurs}
          couleursChoisissables={materiau.couleurs.map((c) => c.slug)}
          onCouleur={setSlugCouleur}
          imprimer={mode === "page"}
          nomTransition={nomTransition}
          prioritaire={mode === "page"}
        />
      </div>

      <div className="fiche-corps">
        <div className="fiche-tete">
          <Titre id={titreId} className="fiche-titre">
            {produit.nom}
          </Titre>
          <p className="fiche-meta">{meta}</p>
          <p className="fiche-prix" data-testid="prix-fiche">
            {formatPrix(produit.prix_dh * quantite)}
            {quantite > 1 && (
              <span className="fiche-prix-unite">
                {quantite} × {formatPrix(produit.prix_dh)}
              </span>
            )}
          </p>
        </div>

        <p className="fiche-description">{produit.description}</p>

        {produit.vehicules.length > 0 && (
          <p className="fiche-compat">
            <strong>Compatible avec : </strong>
            {produit.vehicules.join(", ")}
          </p>
        )}

        {(produit.materiaux.length > 1 || !enfants) && (
          <fieldset className="fiche-groupe">
            <legend>Matériau</legend>
            <div className="fiche-choix">
              {produit.materiaux.map((m, i) => (
                <label key={m.materiau} className="pastille-choix" data-seul={produit.materiaux.length === 1 || undefined}>
                  <input
                    type="radio"
                    name={`${idGroupe}-materiau`}
                    className="masque"
                    checked={i === iMateriau}
                    onChange={() => choisirMateriau(i)}
                  />
                  <span aria-hidden="true" className="pastille-temoin" />
                  <strong>{m.materiau}</strong>
                  <span className="pastille-note">{m.indication}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="fiche-groupe">
          <legend>
            Couleur : <span data-testid="couleur-choisie">{couleur.nom}</span>
          </legend>
          <div className="fiche-choix fiche-couleurs">
            {materiau.couleurs.map((c) => (
              <label
                key={c.slug}
                title={c.nom}
                data-testid={`couleur-${c.slug}`}
                className="nuance"
                style={{ "--nuance": c.hex } as React.CSSProperties}
              >
                <input
                  type="radio"
                  name={`${idGroupe}-couleur`}
                  value={c.slug}
                  className="masque"
                  checked={c.slug === couleur.slug}
                  onChange={() => setSlugCouleur(c.slug)}
                  aria-label={c.nom}
                />
              </label>
            ))}
          </div>
        </fieldset>

        {produit.options.length > 0 && (
          <div className="fiche-options">
            <p className="fiche-options-titre">Sur demande</p>
            <ul>
              {produit.options.map((o) =>
                o.valeurs.length > 0 ? (
                  <li key={o.label} className="fiche-option-choix">
                    <span>{o.label}, au choix :</span>
                    <ul>
                      {o.valeurs.map((v) => (
                        <li key={v.label}>
                          <span>{v.label}</span>
                          <span className="tabular-nums">
                            {v.supplement_dh > 0 ? `+ ${formatPrix(v.supplement_dh)}` : "sans supplément"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={o.label}>
                    <span>{o.label}</span>
                    {o.supplement_dh > 0 && <span className="tabular-nums">+ {formatPrix(o.supplement_dh)}</span>}
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        <div className="barre-action">
          <div className="barre-action-ligne">
            <Quantite valeur={quantite} onChange={setQuantite} />
            <button type="button" onClick={ajouterAuPanier} data-testid="ajouter-panier" className="bouton-plein flex-1">
              {confirme ? (
                <>
                  <Check aria-hidden="true" className="size-5" strokeWidth={2.5} />
                  Ajouté au panier
                </>
              ) : (
                <span>
                  {/* Sur mobile, la barre collée porte le prix : il n'est pas encore à l'écran. */}
                  Ajouter<span className="max-lg:masque"> au panier</span>
                  <span className="tabular-nums"> · {formatPrix(produit.prix_dh * quantite)}</span>
                </span>
              )}
            </button>
          </div>
          <p role="status" className="fiche-statut">
            {ajout && (
              <span key={ajout.n} className="fiche-statut-texte">
                {ajout.texte}
                <button type="button" onClick={() => ouvrir(produit.univers)} className="lien-trait">
                  Voir le panier ({nombre})
                </button>
              </span>
            )}
          </p>
        </div>

        <div className="fiche-pied">
          <a
            href={lienWhatsApp(messagePerso)}
            target="_blank"
            rel="noopener noreferrer"
            className="bouton-contour"
            data-testid="lien-personnaliser"
          >
            <span>
              {enfants ? "Personnaliser ce produit" : "Adapter à mon véhicule"}
              <span className="max-sm:masque"> sur WhatsApp</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="size-[18px]" strokeWidth={2.25} />
            <span className="masque"> (WhatsApp, nouvel onglet)</span>
          </a>
          {mode === "dialogue" && (
            <Link href={`/${produit.univers}/produit/${produit.slug}/`} className="lien-trait fiche-lien-page">
              Voir la page du produit
              <Fleche className="size-4" />
            </Link>
          )}
          <p className="fiche-note">
            {enfants
              ? "Imprimé en PLA au Maroc. Paiement à la livraison."
              : "Aucune pièce de sécurité. Paiement à la livraison."}
          </p>
        </div>
      </div>
    </div>
  );
}
