"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CLE_PANIER } from "@/lib/panier";
import { CLE_DERNIERE_DEMANDE } from "@/lib/commande";
import type { Univers } from "@/lib/schemas/produit";
import { cn } from "@/lib/utils";
import { Fleche } from "../Fleche";
import { Logo } from "../Logo";
import "./boutique.css";

/**
 * Cadre des pages /commande/ : elles n'appartiennent à aucun univers dans
 * l'URL, elles prennent celui du panier (ou de la demande envoyée). Un court
 * script pose l'univers avant le premier affichage pour éviter un flash de
 * couleurs ; React prend ensuite le relais.
 */
export function CadreBoutique({
  univers,
  source,
  children,
}: {
  univers: Univers | undefined;
  source: "panier" | "demande";
  children: ReactNode;
}) {
  const script =
    source === "panier"
      ? `try{var l=JSON.parse(localStorage.getItem(${JSON.stringify(CLE_PANIER)})||"[]")}catch(e){var l=[]}`
      : `try{var d=JSON.parse(sessionStorage.getItem(${JSON.stringify(CLE_DERNIERE_DEMANDE)})||"null");var l=(d&&d.demande&&d.demande.articles)||[]}catch(e){var l=[]}`;
  const pose = `(function(){${script};var u={};for(var i=0;i<l.length;i++)u[l[i]&&l[i].univers]=1;var k=Object.keys(u);if(k.length===1&&(k[0]==="enfants"||k[0]==="auto-moto"))document.currentScript.parentElement.setAttribute("data-univers",k[0])})()`;

  const retour = univers ? `/${univers}/etagere/` : "/";
  return (
    <div
      data-univers={univers}
      data-boutique=""
      suppressHydrationWarning
      className="cadre-boutique min-h-dvh bg-background pb-16 text-foreground sm:pb-20"
    >
      <script dangerouslySetInnerHTML={{ __html: pose }} />
      <header className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-4 sm:px-10 sm:py-[22px]">
        <Logo univers={univers} />
        <Link
          href={retour}
          className={cn(
            "inline-flex h-[46px] items-center gap-2 rounded-full border-(length:--border-width) border-input px-4 text-[15px] font-semibold transition-colors hover:bg-muted sm:px-[18px]"
          )}
        >
          <Fleche sens="gauche" className="size-4" />
          {univers ? "Retour à l'étagère" : "Accueil"}
        </Link>
      </header>
      {children}
    </div>
  );
}
