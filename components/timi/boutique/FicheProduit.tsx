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
import { Quantite } from "./Quantite";
import type { ProduitVue } from "./types";
import { VisuelProduit } from "./VisuelProduit";
import "./boutique.css";

/**
 * Contenu de la fiche d'un produit (maquettes EnfantsEtagere et MotoEtagere) :
 * visuel, nom, prix, description, matériau, couleurs réelles de filament,
 * quantité, ajout au panier, personnalisation par WhatsApp.
 * Partagé par la fiche en surimpression de l'étagère et la page produit.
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
  const [slugCouleur, setSlugCouleur] = useState(materiau?.couleurs[0]?.slug ?? "");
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
  const meta = [produit.etiquette, produit.age_min_ans !== null ? `Dès ${produit.age_min_ans} ans` : null]
    .filter(Boolean)
    .join(" · ");

  const messagePerso = enfants
    ? `Bonjour ${MARQUE.nom}, je souhaite personnaliser « ${produit.nom} » (couleur : ${couleur.nom}). Voici mon idée (prénom, motif…) : `
    : `Bonjour ${MARQUE.nom}, je souhaite adapter « ${produit.nom} » à mon véhicule. Marque, modèle et année : `;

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
      image: produit.image,
    });
    setAjout((a) => ({
      n: (a?.n ?? 0) + 1,
      texte: `${quantite} × ${produit.nom} (${couleur.nom}) ajouté${quantite > 1 ? "s" : ""} au panier.`,
    }));
    setConfirme(true);
  }

  const anneau = enfants
    ? "has-[:checked]:shadow-[0_0_0_3px_#fff6dc,0_0_0_6px_#141414]"
    : "has-[:checked]:shadow-[0_0_0_3px_#15181c,0_0_0_5px_#c6ff3d]";

  return (
    <div
      className={cn(
        "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10",
        mode === "page" ? "lg:items-start" : "lg:min-h-full"
      )}
    >
      <div className={cn(mode === "page" ? "lg:sticky lg:top-6" : "px-4 pt-4 lg:sticky lg:top-0 lg:self-start lg:px-0 lg:py-8 lg:pl-8")}>
        <VisuelProduit
          produit={produit}
          couleur={couleur.hex}
          chargement={mode === "dialogue" ? "ouverture" : "geste"}
          nomTransition={nomTransition}
          prioritaire={mode === "page"}
        />
      </div>

      <div className={cn("flex min-w-0 flex-col", mode === "dialogue" && "px-5 lg:px-0 lg:pt-8 lg:pr-8")}>
        <div className="flex flex-col gap-4 sm:gap-5">
          <Titre
            id={titreId}
            className={cn(
              "pr-12 leading-[0.98] font-extrabold tracking-[-1.5px] text-balance lg:pr-14",
              mode === "page" ? "text-[44px] sm:text-[56px]" : "text-[40px] sm:text-[48px]"
            )}
          >
            {produit.nom}
          </Titre>
          <p className={cn("-mt-1 font-mono text-[13px] font-bold", enfants ? "text-bleu" : "text-neon")}>{meta}</p>

          <p className="font-mono text-[28px] leading-none font-bold tabular-nums" data-testid="prix-fiche">
            {formatPrix(produit.prix_dh * quantite)}
            {quantite > 1 && (
              <span className="ml-3 text-[15px] font-normal text-muted-foreground">
                {quantite} × {formatPrix(produit.prix_dh)}
              </span>
            )}
          </p>

          <p className="max-w-[60ch] text-[17px] leading-relaxed text-muted-foreground sm:text-lg auto-moto:text-acier-clair">
            {produit.description}
          </p>

          {produit.vehicules.length > 0 && (
            <p className="text-[15px]">
              <span className="font-bold">Compatible avec : </span>
              {produit.vehicules.join(", ")}
            </p>
          )}

          {(produit.materiaux.length > 1 || !enfants) && (
            <fieldset className="min-w-0">
              <legend className="mb-2.5 text-base font-bold">Matériau</legend>
              <div className="flex flex-wrap gap-2.5">
                {produit.materiaux.map((m, i) => (
                  <label
                    key={m.materiau}
                    className={cn(
                      "relative flex min-h-12 cursor-pointer items-center gap-2 rounded-[14px] border px-4 py-2.5 text-[15px] transition-colors",
                      "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                      enfants
                        ? "border-2 border-encre bg-card has-[:checked]:bg-soleil"
                        : "border-trait-fort bg-nuit has-[:checked]:border-neon",
                      produit.materiaux.length === 1 && "cursor-default"
                    )}
                  >
                    <input
                      type="radio"
                      name={`${idGroupe}-materiau`}
                      className="masque"
                      checked={i === iMateriau}
                      onChange={() => choisirMateriau(i)}
                    />
                    <strong>{m.materiau}</strong>
                    <span className="text-muted-foreground">{m.indication}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="min-w-0">
            <legend className="mb-2.5 text-base font-bold">
              Couleur : <span data-testid="couleur-choisie">{couleur.nom}</span>
            </legend>
            <div className="flex flex-wrap gap-2.5">
              {materiau.couleurs.map((c) => (
                <label
                  key={c.slug}
                  title={c.nom}
                  data-testid={`couleur-${c.slug}`}
                  className={cn(
                    "relative size-11 cursor-pointer rounded-full transition-shadow duration-200",
                    enfants ? "border-2 border-encre" : "border border-acier-fonce",
                    anneau,
                    "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-[7px] has-[:focus-visible]:outline-ring"
                  )}
                  style={{ backgroundColor: c.hex }}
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
        </div>

        <div
          className={cn(
            "barre-action mt-6 flex flex-col gap-3 border-t-(length:--border-width) border-border pt-4 lg:static lg:mx-0 lg:border-0 lg:px-0 lg:pt-0",
            // La barre déborde jusqu'aux bords : sa marge négative compense exactement le gouttière du conteneur.
            mode === "dialogue"
              ? "-mx-5 px-5 enfants:bg-background auto-moto:bg-card"
              : "-mx-4 px-4 sm:-mx-10 sm:px-10 bg-background lg:bg-transparent"
          )}
        >
          <div className="flex items-stretch gap-3">
            <Quantite valeur={quantite} onChange={setQuantite} />
            <button
              type="button"
              onClick={ajouterAuPanier}
              data-testid="ajouter-panier"
              className="bouton-plein min-w-0 flex-1 px-4"
            >
              {confirme ? (
                <>
                  <Check aria-hidden="true" className="size-5" strokeWidth={3} />
                  Ajouté au panier
                </>
              ) : (
                "Ajouter au panier"
              )}
            </button>
          </div>
          <p role="status" className="min-h-0 text-[15px] empty:hidden">
            {ajout && (
              <span key={ajout.n} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {ajout.texte}
                <button
                  type="button"
                  onClick={() => ouvrir(produit.univers)}
                  className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:no-underline"
                >
                  Voir le panier ({nombre})
                </button>
              </span>
            )}
          </p>
        </div>

        <div className="mt-3 flex flex-col gap-3 pb-6 lg:pb-8">
          <a
            href={lienWhatsApp(messagePerso)}
            target="_blank"
            rel="noopener noreferrer"
            className="bouton-accent"
            data-testid="lien-personnaliser"
          >
            {enfants ? "Personnaliser ce produit" : "Adapter à mon véhicule"}
            <span className="font-semibold opacity-80 max-sm:masque">sur WhatsApp</span>
            <ArrowUpRight aria-hidden="true" className="size-[18px]" strokeWidth={2.5} />
            <span className="masque"> (WhatsApp, nouvel onglet)</span>
          </a>
          {mode === "dialogue" && (
            <Link
              href={`/${produit.univers}/produit/${produit.slug}/`}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-center rounded-full px-3 text-[15px] font-semibold underline underline-offset-4 hover:no-underline"
            >
              Voir la page du produit
              <Fleche className="size-4" />
            </Link>
          )}
          <p className="text-center text-[14px] text-muted-foreground">
            {enfants
              ? "Imprimé en PLA au Maroc · Paiement à la livraison"
              : "Aucune pièce de sécurité · Paiement à la livraison"}
          </p>
        </div>
      </div>
    </div>
  );
}
