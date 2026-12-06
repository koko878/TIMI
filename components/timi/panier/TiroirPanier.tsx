"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatPrix } from "@/lib/format";
import type { Univers } from "@/lib/schemas/produit";
import { Khatam } from "../Khatam";
import { LigneArticle, MentionApercus } from "../boutique/LigneArticle";
import { fermerAvecSortie } from "../boutique/dialogue";
import "../boutique/boutique.css";
import { usePanier } from "./FournisseurPanier";

/**
 * Tiroir du panier : <dialog> modal natif (focus piégé, Échap, retour du focus
 * au bouton d'ouverture), aux couleurs de l'univers du visiteur.
 */
export function TiroirPanier({ ouvert, univers }: { ouvert: boolean; univers?: Univers }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { lignes, nombre, totaux, changerQuantite, retirer, fermer } = usePanier();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) fermerAvecSortie(d);
  }, [ouvert]);

  const vide = lignes.length === 0;

  return (
    <dialog
      ref={ref}
      data-univers={univers}
      data-boutique=""
      aria-labelledby="titre-panier"
      data-testid="tiroir-panier"
      className="tiroir"
      onClose={fermer}
      onCancel={(e) => {
        e.preventDefault();
        fermer();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fermer();
      }}
    >
      <div className="tiroir-cadre">
        <header className="tiroir-tete">
          <h2 id="titre-panier" className="tiroir-titre">
            Votre panier
            {nombre > 0 && (
              <span className="tiroir-compte">
                {nombre} article{nombre > 1 ? "s" : ""}
              </span>
            )}
          </h2>
          <button type="button" onClick={fermer} aria-label="Fermer le panier" className="bouton-rond">
            <X aria-hidden="true" className="size-5" strokeWidth={2} />
          </button>
        </header>

        {vide ? (
          <div className="tiroir-vide">
            <Khatam className="tiroir-vide-khatam" epaisseur={0.9} />
            <p className="tiroir-vide-titre">Votre panier est vide.</p>
            <p className="tiroir-vide-texte">Prenez un objet sur l&apos;étagère, choisissez sa couleur, et ajoutez-le ici.</p>
            <div className="tiroir-vide-actions">
              <Link href="/enfants/etagere/" onClick={fermer} className="bouton-contour">
                Étagère Enfants
              </Link>
              <Link href="/auto-moto/etagere/" onClick={fermer} className="bouton-contour">
                Étagère Auto &amp; Moto
              </Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="tiroir-lignes" aria-label="Articles">
              {lignes.map((l) => (
                <LigneArticle
                  key={`${l.slug}|${l.couleur.slug}|${l.materiau}`}
                  ligne={l}
                  onQuantite={changerQuantite}
                  onRetirer={retirer}
                />
              ))}
            </ul>
            <footer className="tiroir-pied">
              <MentionApercus lignes={lignes} />
              <dl className="totaux">
                <dt>Sous-total</dt>
                <dd>{formatPrix(totaux.sous_total)}</dd>
                <dt>Livraison</dt>
                <dd>{formatPrix(totaux.livraison)}</dd>
                <dt className="totaux-total">Total indicatif</dt>
                <dd className="totaux-total">{formatPrix(totaux.total)}</dd>
              </dl>
              <Link href="/commande/" onClick={fermer} data-testid="aller-commande" className="bouton-plein w-full">
                Demander cette commande
              </Link>
              <p className="tiroir-note">
                Aucun paiement en ligne : TIMI vous rappelle pour confirmer, vous payez à la livraison.
              </p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
