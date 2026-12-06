"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CLE_PANIER } from "@/lib/panier";
import { CLE_DERNIERE_DEMANDE } from "@/lib/commande";
import type { Univers } from "@/lib/schemas/produit";
import { EnTete } from "../EnTete";
import { Fleche } from "../Fleche";
import { PiedDePage } from "../PiedDePage";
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
      className="vitrine enduit cadre-boutique"
    >
      <script dangerouslySetInnerHTML={{ __html: pose }} />
      <EnTete univers={univers} />
      <div className="boutique-page boutique-page-commande">
        <Link href={retour} className="lien-retour">
          <Fleche sens="gauche" className="size-4" />
          {univers ? "Retour à l'étagère" : "Accueil"}
        </Link>
        {children}
      </div>
      <PiedDePage />
    </div>
  );
}
