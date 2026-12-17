"use client";

import { createContext, use, useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import * as P from "@/lib/panier";
import type { Univers } from "@/lib/schemas/produit";
import { abonnerPanier, ecrirePanier, lirePanier, lirePanierServeur } from "./store";
import { TiroirPanier } from "./TiroirPanier";

interface ContextePanier {
  lignes: P.LignePanier[];
  /** Faux pendant le rendu serveur et l'hydratation : le compteur reste alors muet. */
  pret: boolean;
  nombre: number;
  livraison_dh: number;
  totaux: { sous_total: number; livraison: number; total: number };
  ajouter: (l: P.LignePanier) => void;
  changerQuantite: (cle: string, q: number) => void;
  retirer: (cle: string) => void;
  vider: () => void;
  /** Ouvre le tiroir, aux couleurs de l'univers d'où vient le visiteur. */
  ouvrir: (univers?: Univers) => void;
  fermer: () => void;
  tiroirOuvert: boolean;
}

const Contexte = createContext<ContextePanier | null>(null);

export function usePanier(): ContextePanier {
  const c = use(Contexte);
  if (!c) throw new Error("usePanier doit être utilisé sous <FournisseurPanier>");
  return c;
}

const toujoursVrai = () => true;
const toujoursFaux = () => false;
const sansAbonnement = () => () => {};

/** Univers d'un ensemble de lignes : le leur s'il est unique, sinon aucun (l'accueil neutre). */
export function universDesLignes(lignes: P.LignePanier[]): Univers | undefined {
  const u = new Set(lignes.map((l) => l.univers));
  return u.size === 1 ? [...u][0] : undefined;
}

/**
 * Le panier de tout le site. Ce que le navigateur a gardé n'est pas cru sur parole
 * (règle 8) : chaque ligne est revue contre le catalogue publié (prix, couleur,
 * matériau, photo), et une ligne qui ne correspond plus à rien est retirée.
 */
export function FournisseurPanier({
  livraison_dh,
  catalogue,
  children,
}: {
  livraison_dh: number;
  catalogue: P.ReferencePanier;
  children: ReactNode;
}) {
  const brutes = useSyncExternalStore(abonnerPanier, lirePanier, lirePanierServeur);
  const lignes = useMemo(() => P.reconcilier(brutes, catalogue), [brutes, catalogue]);
  const pret = useSyncExternalStore(sansAbonnement, toujoursVrai, toujoursFaux);
  const [tiroir, setTiroir] = useState<{ ouvert: boolean; univers?: Univers }>({ ouvert: false });

  /** Le panier stocké, remis d'accord avec le catalogue avant toute modification. */
  const actuel = useCallback(() => P.reconcilier(lirePanier(), catalogue), [catalogue]);
  const ajouter = useCallback((l: P.LignePanier) => ecrirePanier(P.reconcilier(P.ajouter(actuel(), l), catalogue)), [actuel, catalogue]);
  const changerQuantite = useCallback(
    (cle: string, q: number) => ecrirePanier(P.changerQuantite(actuel(), cle, q)),
    [actuel]
  );
  const retirer = useCallback((cle: string) => ecrirePanier(P.retirer(actuel(), cle)), [actuel]);
  const vider = useCallback(() => ecrirePanier([]), []);
  const ouvrir = useCallback((univers?: Univers) => setTiroir({ ouvert: true, univers }), []);
  const fermer = useCallback(() => setTiroir((t) => ({ ...t, ouvert: false })), []);

  const valeur = useMemo<ContextePanier>(
    () => ({
      lignes,
      pret,
      nombre: P.nombreArticles(lignes),
      livraison_dh,
      totaux: P.totaux(lignes, livraison_dh),
      ajouter,
      changerQuantite,
      retirer,
      vider,
      ouvrir,
      fermer,
      tiroirOuvert: tiroir.ouvert,
    }),
    [lignes, pret, livraison_dh, ajouter, changerQuantite, retirer, vider, ouvrir, fermer, tiroir.ouvert]
  );

  return (
    <Contexte value={valeur}>
      {children}
      <TiroirPanier ouvert={tiroir.ouvert} univers={tiroir.univers ?? universDesLignes(lignes)} />
    </Contexte>
  );
}
