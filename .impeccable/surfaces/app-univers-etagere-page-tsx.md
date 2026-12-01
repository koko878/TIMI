---
version: 1
slug: "app-univers-etagere-page-tsx"
primary_target: "app/[univers]/etagere/page.tsx"
related_targets: ["app/[univers]/produit/[slug]/page.tsx","app/commande/page.tsx","app/commande/confirmation/page.tsx"]
---

# Boutique : étagères, fiche produit, panier, demande, confirmation

## Scope
Routes : `/enfants/etagere/`, `/auto-moto/etagere/`, `/[univers]/produit/[slug]/`, panier (tiroir global), `/commande/` (demande), `/commande/confirmation/`. Mode : **Operate** (achat), avec la fiche en Persuade. Lot 1.

## Brief
- Tâche : trouver un objet (filtre catégorie ou véhicule), le voir de près, choisir couleur, matériau et quantité, l'ajouter, envoyer une demande de commande sans paiement (Supabase si configuré, sinon WhatsApp), voir le récapitulatif.
- États : vide (aucun produit pour un filtre, panier vide), chargement (3D différée, image fixe d'abord), erreur d'envoi (message clair et repli WhatsApp), succès.
- Contraintes : prix toujours recalculés côté atelier (le total affiché est indicatif), couleurs limitées aux filaments en stock, consentement loi 09-08, vouvoiement, clavier complet, pas de surtitre.

## Direction contract
THESIS : Une vraie étagère d'atelier où l'on prend un objet en main. On refuse la grille de vignettes e-commerce : les objets sont posés sur des planches, à leur échelle relative, et la fiche s'ouvre depuis l'objet lui-même.

OWN-WORLD : mêmes mondes que la vitrine. Enfants : planches crème à liseré noir de 2 px et ombre portée douce, objets saturés striés de couches. Auto & Moto : rayonnage sombre sur grille fine, contours néon de 1,8 px, cotes en Space Mono. Panier et formulaire reprennent les surfaces de l'univers d'où vient le visiteur.

STORY : le visiteur filtre, prend un objet, le voit tourner (image fixe, puis GLB quand il existe), choisit sa couleur réelle de filament, l'ajoute, remplit nom, WhatsApp, ville, adresse, envoie et reçoit un reçu avec les 5 étapes de suivi.

FIRST VIEWPORT : étagère mobile 390 px : en-tête d'univers compact avec le panier, titre « L'étagère. », filtres en puces défilables horizontalement, première planche de 2 objets visible avec noms et prix. La fiche s'ouvre en feuille montante plein écran sur mobile (dialogue latéral sur desktop), l'objet grandissant depuis sa place sur la planche (View Transitions, amélioration progressive), action « Ajouter au panier » collée en bas.

Signature : prendre un objet. Au survol ou au toucher, il se soulève et pivote légèrement, son ombre s'élargit ; à l'ouverture il passe de la planche à la fiche sans rupture.

FORM : pinned. seed: none (pinned) « Élever les maquettes » ; « leur markup, leurs couleurs, leurs textes et la logique de leurs scripts (renderVals) sont la référence visuelle et fonctionnelle ».

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
