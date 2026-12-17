---
version: 1
slug: "app-univers-etagere-page-tsx"
primary_target: "app/[univers]/etagere/page.tsx"
related_targets: ["app/[univers]/produit/[slug]/page.tsx","app/commande/page.tsx","app/commande/confirmation/page.tsx"]
---

# Boutique : étagères, fiche produit, panier, demande, confirmation

## Scope
Routes : `/enfants/etagere/`, `/auto-moto/etagere/`, `/[univers]/produit/[slug]/`, panier (tiroir global), `/commande/` (demande), `/commande/confirmation/`. Mode : **Operate** (achat), avec la fiche en Persuade. Lot 1 bis (refonte).

## Brief
- Tâche : trouver un objet (filtre catégorie ou véhicule), le voir de près, choisir couleur, matériau et quantité, l'ajouter, envoyer une demande de commande sans paiement (Supabase si configuré, sinon WhatsApp), voir le récapitulatif.
- États : vide (aucun produit pour un filtre, panier vide), chargement (photo détourée, dimensions réservées), erreur d'envoi (message clair et repli WhatsApp), succès.
- Contraintes : prix toujours recalculés côté atelier (le total affiché est indicatif), couleurs limitées aux filaments en stock, consentement loi 09-08, vouvoiement, clavier complet, pas de surtitre.

## Direction contract
THESIS : l'étagère est un mur d'atelier marocain : les objets sont posés dans des alvéoles géométriques (étoile à 8 branches, carrés tournés), en photos détourées, comme des pièces dans les niches d'un riad. On refuse la grille de vignettes e-commerce et l'étagère de jouets pop.

OWN-WORLD : le monde de la vitrine (mâalem numérique). Enfants : mur de chaux #EAE3D6, alvéoles et grands champs cobalt #1D3FA6 ou vert zellige #0E5A47, blanc d'émail #F5F1E8, safran #E3A21A pour l'action. Auto & Moto : émail bleu nuit ou pétrole (vers #1B2F45), ardoise, métal #AEB5BB, lumière froide (consigne d'Hamza : « pas trop de noir », le noir n'est qu'un trait ou un texte), un seul accent vert acide (néon) réservé à l'état actif. Familjen Grotesk et Hanken Grotesk ; chiffres tabulaires pour les prix. Formulaire et panier dans la même matière.

STORY : le visiteur filtre, prend un objet, voit sa photo se révéler couche par couche, parcourt ses photos, choisit sa couleur réelle de filament (la photo de cette couleur vient dans la niche), l'ajoute, remplit nom, WhatsApp, ville, adresse, envoie et reçoit un reçu avec les 5 étapes de suivi.

FIRST VIEWPORT : étagère mobile 390 px : en-tête compact avec le panier, titre « L'étagère. », filtres défilables, puis les deux premières alvéoles visibles avec objet, nom et prix. La fiche s'ouvre en feuille plein écran sur mobile (dialogue latéral sur desktop), l'objet dans sa niche en arche, action « Ajouter au panier » collée en bas.

Signature : l'objet s'imprime en strates à son arrivée dans l'alvéole ; à l'ouverture, il passe de l'alvéole à la niche de la fiche.

FORM : direction tirée par concept-seed (rang 4 de la liste), seed:7fa91812908b2a4d, même direction que la vitrine (A, mâalem numérique), choisie par Hamza.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
