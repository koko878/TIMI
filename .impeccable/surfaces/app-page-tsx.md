---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/[univers]/page.tsx","app/comment-ca-marche/page.tsx"]
---

# Vitrine : accueil, univers, comment ça marche

## Scope
Routes : `/` (accueil), `/enfants/` et `/auto-moto/` (choix étagère ou personnalisé), `/comment-ca-marche/`. Mode : **Persuade**. Lot 1.

## Brief
- Audience : parents et motards ou automobilistes au Maroc, sur mobile en 4G (PRODUCT.md).
- Action : entrer dans un univers, puis choisir étagère ou sur-mesure.
- Preuves disponibles : le vrai catalogue (6 produits), le vrai atelier (Bambu Lab P2S Combo), le paiement à la livraison. Aucun avis, chiffre ou délai inventé.
- Contraintes : monde visuel imposé par les maquettes (choix d'Hamza : « Élever les maquettes »), texte au vouvoiement, LCP < 2,5 s.
- Traductions imposées par le craft floor : pas de surtitre au-dessus des titres (« UNIVERS 01 », « 01 · SUR ÉTAGÈRE » des maquettes disparaissent), pas de numéros de section sauf les 5 postes de « Comment ça marche », où la séquence est l'information.

## Direction contract
THESIS : Ici, une idée devient un objet, couche après couche. Le site se construit sous vos yeux comme une impression ; il refuse la vitrine e-commerce standard (bandeau héros, grille de cartes identiques, bloc d'avantages à icônes).

OWN-WORLD : deux mondes sous une même maison. Enfants : fond crème #FFF6DC, encre #141414, contours de 2 px, aplats de filament saturés (#FF5DA2, #FFC93C, #3D5AFE, #1FB57A, #FF8A3D, #B69CFF) qui possèdent des régions entières, rayons de 24 à 40 px, objets striés de fines lignes de couches. Auto & Moto : #0C0E11 avec une grille fine, surfaces #15181C et #1E2227, un seul accent #C6FF3D, le dessin technique coté comme langage. Bricolage Grotesque pour la voix, Space Mono réservée aux mesures, cotes et prix.

STORY : le visiteur comprend en une vue qu'il y a deux mondes d'objets réels imprimés au Maroc et payés à la livraison, choisit le sien, puis choisit entre un objet prêt et une création sur-mesure.

FIRST VIEWPORT : mobile 390 px, le logo et la signature « ThinkIt MakeIt » en haut ; le titre-thèse « Votre idée devient un objet. » ; deux panneaux empilés d'environ 40 vh chacun, Enfants d'abord (le prénom LINA s'imprime couche par couche) puis Auto & Moto (un support guidon coté qui se trace) ; chaque panneau porte son action « Entrer dans l'univers » visible sans défilement pour le premier. Desktop : deux panneaux côte à côte sur toute la hauteur, le titre au-dessus.

Signature : la montée « couche par couche » (révélation en escalier par clip-path, 0,2 mm à l'échelle), jouée une seule fois par objet, désactivée par prefers-reduced-motion. Mouvement : ease-out exponentiel, contenu visible par défaut.

FORM : pinned. seed: none (pinned) « Élever les maquettes » ; « leur markup, leurs couleurs, leurs textes et la logique de leurs scripts (renderVals) sont la référence visuelle et fonctionnelle ».

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
