"use client";

import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { formatPrix } from "@/lib/format";
import type { Univers } from "@/lib/schemas/produit";
import { cn } from "@/lib/utils";
import { LigneArticle } from "../boutique/LigneArticle";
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
      className="tiroir bg-background text-foreground"
      onClose={fermer}
      onCancel={(e) => {
        e.preventDefault();
        fermer();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) fermer();
      }}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b-(length:--border-width) border-border px-5 py-4 sm:px-7 sm:py-5">
          <h2 id="titre-panier" className="text-[28px] leading-none font-extrabold tracking-[-0.8px]">
            Votre panier
            {nombre > 0 && (
              <span className="ml-2.5 align-middle font-mono text-[15px] font-bold tracking-normal text-muted-foreground tabular-nums">
                {nombre} article{nombre > 1 ? "s" : ""}
              </span>
            )}
          </h2>
          <button type="button" onClick={fermer} aria-label="Fermer le panier" className="bouton-rond">
            <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </button>
        </header>

        {vide ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-5 px-5 pb-10 sm:px-7">
            <span
              aria-hidden="true"
              className="grid size-16 place-items-center rounded-full bordure enfants:bg-soleil auto-moto:bg-surface-2"
            >
              <ShoppingBag className="size-7" strokeWidth={2} />
            </span>
            <p className="text-[22px] leading-tight font-bold">Votre panier est vide.</p>
            <p className="max-w-[34ch] text-[17px] leading-normal text-muted-foreground">
              Prenez un objet sur l&apos;étagère, choisissez sa couleur, et ajoutez-le ici.
            </p>
            <div className="flex flex-wrap gap-3">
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
            <ul className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7" aria-label="Articles">
              {lignes.map((l) => (
                <LigneArticle
                  key={`${l.slug}|${l.couleur.slug}|${l.materiau}`}
                  ligne={l}
                  onQuantite={changerQuantite}
                  onRetirer={retirer}
                />
              ))}
            </ul>
            <footer className="border-t-(length:--border-width) border-border px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7">
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-[16px]">
                <dt className="text-muted-foreground">Sous-total</dt>
                <dd className="text-right font-mono tabular-nums">{formatPrix(totaux.sous_total)}</dd>
                <dt className="text-muted-foreground">Livraison</dt>
                <dd className="text-right font-mono tabular-nums">{formatPrix(totaux.livraison)}</dd>
                <dt className="pt-1.5 text-lg font-extrabold">Total indicatif</dt>
                <dd className="pt-1.5 text-right font-mono text-[22px] font-bold tabular-nums auto-moto:text-neon">
                  {formatPrix(totaux.total)}
                </dd>
              </dl>
              <Link
                href="/commande/"
                onClick={fermer}
                data-testid="aller-commande"
                className={cn("bouton-plein mt-4 w-full")}
              >
                Demander cette commande
              </Link>
              <p className="mt-3 text-[14px] leading-snug text-muted-foreground">
                Aucun paiement en ligne : TIMI vous rappelle pour confirmer, vous payez à la livraison.
              </p>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
