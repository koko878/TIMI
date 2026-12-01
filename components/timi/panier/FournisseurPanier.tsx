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

export function FournisseurPanier({ livraison_dh, children }: { livraison_dh: number; children: ReactNode }) {
  const lignes = useSyncExternalStore(abonnerPanier, lirePanier, lirePanierServeur);
  const pret = useSyncExternalStore(sansAbonnement, toujoursVrai, toujoursFaux);
  const [tiroir, setTiroir] = useState<{ ouvert: boolean; univers?: Univers }>({ ouvert: false });

  const ajouter = useCallback((l: P.LignePanier) => ecrirePanier(P.ajouter(lirePanier(), l)), []);
  const changerQuantite = useCallback(
    (cle: string, q: number) => ecrirePanier(P.changerQuantite(lirePanier(), cle, q)),
    []
  );
  const retirer = useCallback((cle: string) => ecrirePanier(P.retirer(lirePanier(), cle)), []);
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
