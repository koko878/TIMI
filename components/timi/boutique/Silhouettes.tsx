"use client";

import { createContext, use, type ReactNode } from "react";
import type { Silhouette, Silhouettes } from "./types";

const Contexte = createContext<Silhouettes>({});

/** Monté dans app/layout.tsx : les silhouettes servent à l'étagère, au panier et au reçu. */
export function FournisseurSilhouettes({ valeur, children }: { valeur: Silhouettes; children: ReactNode }) {
  return <Contexte value={valeur}>{children}</Contexte>;
}

export function useSilhouette(slug: string): Silhouette | undefined {
  return use(Contexte)[slug];
}
