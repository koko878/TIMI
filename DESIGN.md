---
name: TIMI
description: "ThinkIt MakeIt : objets imprimés en 3D au Maroc. Le mâalem numérique, un mur de chaux et des régions d'émail."
colors:
  chaux: "#eae3d6"
  chaux-2: "#e1d8c8"
  chaux-filet: "#c9beac"
  chaux-trait: "#8c8170"
  encre: "#1a1915"
  encre-2: "#544d42"
  zellige: "#0e5a47"
  zellige-profond: "#083b2f"
  cobalt: "#1d3fa6"
  cobalt-profond: "#132b78"
  cobalt-texte: "#d3dbf5"
  email: "#f5f1e8"
  email-2: "#cfe1d9"
  safran: "#e3a21a"
  safran-clair: "#edb03a"
  safran-fonce: "#c98a0b"
  ardoise: "#d9dcdc"
  ardoise-2: "#c9ced1"
  ardoise-email: "#eef1f2"
  ardoise-texte: "#4a535a"
  ardoise-trait: "#6f7a83"
  nuit: "#1b2f45"
  nuit-profonde: "#13233a"
  nuit-claire: "#2a4560"
  nuit-filet: "#3d5470"
  petrole: "#1e4652"
  petrole-profond: "#143540"
  metal: "#aeb5bb"
  givre: "#e6ecf1"
  neon: "#c6ff3d"
  brique: "#b3261e"
typography:
  display:
    fontFamily: "Familjen Grotesk Variable, Familjen Grotesk, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 6.2vw, 5.6rem)"
    fontWeight: 650
    lineHeight: 0.94
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Familjen Grotesk Variable, Familjen Grotesk, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.4vw, 4rem)"
    fontWeight: 650
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  title-porte:
    fontFamily: "Familjen Grotesk Variable, Familjen Grotesk, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Familjen Grotesk Variable, Familjen Grotesk, Hanken Grotesk Variable, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  body-chapo:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(17px, 1.3vw, 19px)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 600
    lineHeight: 1.3
  mention:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.4
  prix:
    fontFamily: "Hanken Grotesk Variable, Hanken Grotesk, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 650
    lineHeight: 1
    fontFeature: "\"tnum\" 1, \"zero\" 1"
rounded:
  couche: "2px"
  porte: "4px"
  pierre: "6px"
  pilule: "999px"
  arche: "9999px 9999px 0 0"
spacing:
  strie: "6px"
  cible: "44px"
  gouttiere: "clamp(16px, 3.4vw, 56px)"
  section: "clamp(64px, 8vw, 120px)"
  entete: "72px"
components:
  bouton-safran:
    backgroundColor: "{colors.safran}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 22px 0 24px"
    height: "54px"
  bouton-safran-hover:
    backgroundColor: "{colors.safran-clair}"
    textColor: "{colors.encre}"
  bouton-plein:
    backgroundColor: "{colors.safran}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 24px"
    height: "52px"
  bouton-contour:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 24px"
    height: "52px"
  bouton-rond:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    size: "46px"
  puce:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 18px"
    height: "44px"
  puce-active-enfants:
    backgroundColor: "{colors.zellige}"
    textColor: "{colors.email}"
  puce-active-auto-moto:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.givre}"
  pastille-choix:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.pierre}"
    padding: "8px 16px 8px 14px"
    height: "48px"
  champ:
    backgroundColor: "{colors.email}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pierre}"
    typography: "{typography.body}"
  email-blanc:
    backgroundColor: "{colors.email}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pierre}"
  porte-zellige:
    backgroundColor: "{colors.zellige}"
    textColor: "{colors.email}"
    rounded: "{rounded.porte}"
    padding: "20px 22px 18px"
  porte-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.email}"
    rounded: "{rounded.porte}"
    padding: "20px 22px 18px"
  porte-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.givre}"
    rounded: "{rounded.porte}"
    padding: "20px 22px 18px"
  niche-champ-zellige:
    backgroundColor: "{colors.zellige}"
    textColor: "{colors.email}"
  niche-champ-nuit:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.givre}"
  mur-bande-enfants:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.email}"
  mur-bande-auto-moto:
    backgroundColor: "{colors.nuit-claire}"
    textColor: "{colors.givre}"
---

# Design System: TIMI

## Overview

**Creative North Star: "Le mâalem numérique"**

L'imprimante est le mâalem d'aujourd'hui. Là où l'artisan taille le plâtre ligne par ligne et pose le zellige pièce par pièce, TIMI dépose la matière couche par couche. Le site a la tenue d'une maison de design marocaine contemporaine : un mur en enduit de chaux au grain très doux, sur lequel des émaux pleins (vert zellige, cobalt de Fès, bleu nuit) possèdent des régions entières, et un seul safran réservé à l'action. Ce monde remplace entièrement l'ancien monde « pop » des maquettes (fond crème, roses et jaunes, auto et moto noir et néon), qui est abandonné.

Deux humeurs d'une même maison. **Enfants** : mur de chaux, champs zellige et cobalt, blanc d'émail. **Auto & Moto** : mur d'ardoise claire, émail bleu nuit, métal et lumière froide, le vert acide seulement pour l'état actif. Les deux restent claires (`color-scheme: light`) : la consigne d'Hamza, « pas trop de noir », est une loi du système. Le noir n'est qu'un trait ou un texte.

La densité est celle d'une vitrine, pas d'un catalogue : un objet dans une niche en arche, des portes, des alvéoles en étoile. Le vrai objet est toujours le sujet ; tout le reste (arche, alfiz, stries, alvéoles) est l'architecture qui le présente. Le mouvement raconte une seule chose, la fabrication : l'objet s'imprime en couches, puis repose. Le site est pensé d'abord pour un téléphone moyen en 4G : image fixe d'abord, 3D ensuite, et seulement si l'appareil la porte.

**Key Characteristics:**
- Mur de chaux (Enfants) ou d'ardoise claire (Auto & Moto), avec grain fixe, jamais une surface sombre.
- Émaux pleins qui possèdent des régions entières : champ de la niche, bande de l'étagère, portes.
- L'arche en plein cintre dans son alfiz, les alvéoles khatam (étoile à huit branches), les stries au pas de 6 px.
- Safran pour l'action, et rien d'autre ; néon pour l'état actif d'Auto & Moto, et rien d'autre.
- Familjen Grotesk serrée pour les titres, Hanken Grotesk pour le texte, chiffres tabulaires pour les prix en DH.
- Une seule orchestration de mouvement, l'impression couche par couche ; tout est montré fini avec `prefers-reduced-motion`.

## Colors

Une palette de matières : un mur minéral clair, des émaux profonds et saturés qui possèdent des régions, un safran chaud pour l'action.

### Primary
- **Vert zellige** (`zellige`) : l'émail de l'univers Enfants et la couleur primaire du site. Il possède le champ pleine hauteur de la niche sur l'accueil, la porte « Enfants », les filtres et choix cochés (`--email-fort`), le défilement et le logo. Sa variante **zellige profond** (`zellige-profond`) creuse l'intérieur de l'arche.
- **Cobalt de Fès** (`cobalt`) : le second émail Enfants. Il possède la bande de l'étagère (aperçu de l'accueil, mur d'alvéoles), la surface de l'atelier sur « Comment ça marche » et la porte « Étagère » d'Enfants. **Cobalt profond** (`cobalt-profond`) remplit le creux des alvéoles ; **cobalt texte** (`cobalt-texte`) est le texte secondaire posé sur le cobalt.

### Secondary
- **Safran** (`safran`) : l'action, seulement. Bouton « Décrivez votre idée », « Ajouter au panier », « Envoyer la demande », compteur du panier, sélection de texte, buse au front de la couche en cours et barre d'impression du cartel. **Safran clair** (`safran-clair`) au survol ; **safran foncé** (`safran-fonce`) pour l'icône d'état démo du reçu, quand le safran doit se lire sur l'émail blanc.

### Tertiary (Auto & Moto)
- **Émail bleu nuit** (`nuit`) : l'émail d'Auto & Moto. Il possède le champ de la niche, la porte « Étagère », les filtres et choix cochés. **Nuit profonde** (`nuit-profonde`) remplit le creux des alvéoles et le fond de l'arche ; **nuit claire** (`nuit-claire`) est la bande du mur d'alvéoles ; **nuit filet** (`nuit-filet`) est le cadre de l'alfiz en humeur nuit.
- **Pétrole** (`petrole`, `petrole-profond`) : déclaré comme seconde alvéole d'Auto & Moto. Aucune surface livrée ne le pose encore ; le premier usage doit rester une région d'émail pleine, comme le bleu nuit.
- **Métal** (`metal`) et **givre** (`givre`) : le texte secondaire et le texte fort posés sur le bleu nuit. Le métal brossé donne aussi la tablette du seuil en humeur nuit.
- **Néon** (`neon`) : le témoin de l'état actif d'Auto & Moto (le point de la puce de filtre active, le témoin du choix coché). Jamais une surface, jamais du texte, jamais un trait de bordure.

### Neutral
- **Chaux** (`chaux`) : le mur et le fond du document de l'univers Enfants, de l'accueil et du parcours de commande. Également la `theme-color` du navigateur.
- **Chaux 2** (`chaux-2`) : le fond discret (`--muted`), le survol des éléments du menu et des boutons du sélecteur de mode.
- **Filet de chaux** (`chaux-filet`) : les filets fins entre lignes d'une liste de définitions sur le mur.
- **Trait de chaux** (`chaux-trait`) : la bordure porteuse de sens (champs, puces, bouton rond), à 3:1 sur la chaux.
- **Encre** (`encre`) : le texte et le focus. C'est le seul « noir » du système.
- **Encre 2** (`encre-2`) : le texte secondaire sur la chaux (chapô, notes).
- **Blanc d'émail** (`email`) : la surface des feuilles (fiche, panier), des champs, des récapitulatifs et du reçu ; le texte posé sur le zellige et le cobalt. **Émail 2** (`email-2`) est le texte secondaire sur le zellige.
- **Ardoise** (`ardoise`, `ardoise-2`, `ardoise-email`, `ardoise-texte`, `ardoise-trait`) : les mêmes rôles que la chaux (mur, fond discret, surface, texte secondaire, bordure) pour Auto & Moto.
- **Brique** (`brique`) : l'erreur (champ invalide, encart d'erreur), lisible sur la chaux et sur l'émail blanc.

### Named Rules
**The Black-Is-a-Line Rule.** Le noir (l'encre) n'est qu'un trait ou un texte, jamais une grande surface. Les régions sombres sont des émaux colorés (zellige, cobalt, bleu nuit) et même le fond de l'arche « nuit » descend vers un bleu, jamais vers le noir.

**The Owned-Region Rule.** Un émail possède une région entière et pleine (le champ de la niche, la bande de l'étagère, une porte) ; il ne se dilue pas en teintes pâles ni en fondus délavés. Deux émaux qui se touchent sont séparés par un joint de chaux.

**The Saffron-Is-Action Rule.** Le safran signale ce qu'on peut faire, et la buse qui imprime. Aucun titre, fond de section ou décoration n'est safran, sauf la goutte d'émail de « Idée », placée sous le mot.

**The Neon-Is-State Rule.** Le vert acide ne marque qu'un état actif dans Auto & Moto, en témoin de 7 à 9 px. Il n'est jamais un fond, une bordure, un texte ni une lueur.

## Typography

**Display Font:** Familjen Grotesk (variable, auto-hébergée via `@fontsource-variable/familjen-grotesk`, avec repli Hanken Grotesk puis `system-ui`)
**Body Font:** Hanken Grotesk (variable, auto-hébergée via `@fontsource-variable/hanken-grotesk`, avec repli `system-ui`)

**Character:** une grotesque serrée et légèrement excentrique pour les titres, tenue très serrée (−0,04 em) et interlignage sous 1, contre une grotesque calme et ouverte pour le texte. Aucune police n'est chargée depuis un CDN. Baloo 2 et Pacifico restent importées pour les styles de lettres du futur configurateur (lampe prénom) ; elles n'appartiennent pas à la typographie du site.

### Hierarchy
- **Display** (`display`) : le titre du premier écran (« Votre idée devient un objet. »), des pages univers (légèrement réduit, `clamp(2.7rem, 5.4vw, 5rem)`), de « Comment ça marche », de l'étagère et de la 404. Sur mobile étroit, `clamp(2.3rem, 11.2vw, 3.1rem)`.
- **Headline** (`headline`) : les titres de section (étagère, sur-mesure), bornés à 14 ch. Le titre de fiche descend à `clamp(2.1rem, 4.2vw, 3.2rem)`, le reçu à `clamp(2.2rem, 5vw, 3.4rem)`.
- **Title de porte** (`title-porte`) : le nom d'une porte d'univers (22 px sous 560 px).
- **Title** (`title`) : les noms d'objets dans le cartel et les alvéoles, les termes d'une liste de définitions, les noms de postes de l'atelier (20 px). Toujours en Familjen Grotesk.
- **Body** (`body`) : le texte courant, 17 px, interligne 1,55. Descriptions bornées à 60 ch, chapôs à 46-52 ch. Les champs de formulaire sont à 17 px (au-dessus de 16 px, pas de zoom iOS).
- **Chapô** (`body-chapo`) : l'introduction sous un titre, en encre 2 (ou texte secondaire de l'univers).
- **Label** (`label`) : étiquettes de champ, légendes de groupes de choix, titres d'options. Graisse 600, jamais en capitales.
- **Mention** (`mention`) : mentions d'aperçu, notes de bas de liste, unités. 13,5 à 14,5 px.
- **Prix** (`prix`) : prix de fiche ; partout ailleurs (cartel, alvéoles, totaux), les prix sont en graisse 650 et en chiffres tabulaires, au format « 1 500 DH » (espace fine insécable).

### Named Rules
**The No-Kicker Rule.** Aucun surtitre, aucune étiquette en capitales espacées au-dessus d'un titre. Un état se dit dans une note sous le titre (comme l'état du reçu), jamais dans une pastille au-dessus du H1.

**The Tabular-Price Rule.** Prix, quantités, cotes et numéros de poste sont en chiffres tabulaires (`font-variant-numeric: tabular-nums`), et tout montant s'écrit en dirhams, « DH ».

## Layout

Mobile d'abord. Le système repose sur une gouttière fluide (`gouttiere`) appliquée par l'en-tête, les sections et le pied de page, et sur des régions d'émail qui débordent de cette gouttière jusqu'aux bords de l'écran (marges négatives de la valeur de la gouttière).

- **Premier écran (accueil, univers, comment ça marche)** : sur grand écran, une grille de deux colonnes, le mur à gauche (titre, chapô, actions, portes, seuil) et à droite un champ d'émail pleine hauteur (`minmax(540px, 46vw)`) qui porte la niche et son cartel. Hauteur minimale `max(740px, 100svh - 72px)`. Le seuil d'émail blanc traverse le mur jusqu'à la niche. Sous 1080 px, une seule colonne : titre, niche pleine largeur, portes côte à côte, action, chapô.
- **En-tête** : 72 px (64 px sous 560 px). Navigation en ligne au-dessus de 1080 px, bouton « Menu » en pilule et panneau d'émail blanc en dessous.
- **Sections** : rythme vertical `section` (environ 64 à 120 px). La bande de l'étagère et l'atelier sont des régions d'émail pleine largeur.
- **Mur d'alvéoles** : 2 colonnes sous 700 px, 3 de 700 à 1079 px, puis 1 à 4 colonnes de 420 px au plus, centrées, selon le nombre d'objets, sans case vide. Écart horizontal 14, 28 puis 40 px ; écart vertical 30, 44 puis 56 px.
- **Feuilles** : la fiche s'ouvre en feuille plein écran sur mobile, en panneau latéral de `min(1080px, 96vw)` à partir de 1024 px ; le tiroir du panier en panneau de 460 px à partir de 640 px. Sur mobile, la barre d'action de la fiche reste collée en bas.
- **Parcours de commande** : la lecture est bornée à 1180 px, alignée sur la gouttière de l'en-tête.
- **Points de rupture observés** : 560, 640, 700, 900, 1024, 1080 px.
- **Cibles tactiles** : 44 px au moins (puces, liens d'action, quantité), 46 px pour le bouton rond, 52 à 54 px pour les boutons d'action.

## Elevation & Depth

Hybride, et toujours chaud. Les régions d'émail sont plates ; la profondeur vient de la matière (grain de l'enduit, glaçure de l'émail, stries) et de trois gestes précis : le creux de l'arche (ombres internes), le seuil d'émail blanc qui avance (dégradé et ombre portée courte), et des ombres portées douces teintées de brun (`rgb(40 30 10)` ou `rgb(120 80 0)` sous le safran), jamais d'un noir neutre. L'objet seul porte une ombre portée neutre (`drop-shadow`) pour se poser dans sa niche ou son alvéole.

### Shadow Vocabulary
- **Bouton safran** (`0 1px 0 rgb(255 255 255 / 0.4) inset, 0 8px 18px -10px rgb(120 80 0 / 0.7)`) : relief d'émail de l'action ; s'allonge au survol (`0 14px 24px -12px`).
- **Porte** (`0 1px 1px rgb(40 30 10 / 0.1), 0 10px 24px -16px rgb(40 30 10 / 0.5)`) : la porte se détache du mur ; au survol, elle monte de 3 px et l'ombre s'allonge (`0 22px 34px -18px rgb(40 30 10 / 0.6)`).
- **Émail blanc** (`inset 0 1px 0 rgb(255 255 255 / 0.6), 0 22px 40px -34px rgb(40 30 10 / 0.5)`) : récapitulatif, reçu, états vides.
- **Panneau de menu** (`0 18px 34px -18px rgb(40 30 10 / 0.45)`) : le menu mobile.
- **Creux de l'arche** (`inset 0 18px 30px -8px rgb(0 0 0 / 0.42)` et ombres latérales internes) : la niche est creusée dans le mur.
- **Objet posé** (`drop-shadow(0 18px 18px rgb(0 0 0 / 0.28))` dans la niche, `0 12px 12px` dans les alvéoles, `0 6px 6px` en vignette).

### Named Rules
**The Warm-Shadow Rule.** Une ombre de surface est brune et diffuse, avec un décalage négatif (spread) qui la garde sous l'élément. Aucune ombre dure décalée, aucune lueur colorée.

## Shapes

La pierre est taillée, pas arrondie. Les panneaux, champs, choix et cartes ont un angle de 6 px (`pierre`) ; les portes 4 px (`porte`) ; les couches du suivi de commande 2 px (`couche`). La pilule (`pilule`) est réservée à ce qu'on actionne : boutons, puces de filtre, bouton rond, sélecteur de mode, quantité, compteur.

Trois formes signatures portent le monde :

- **L'arche dans son alfiz.** Une arche en plein cintre (`arche`), cernée d'un filet d'émail décalé de 8 px, posée dans un cadre rectangulaire (l'alfiz) à double filet dont les écoinçons sont striés au pas de 6 px. L'arche est le creux où l'objet s'imprime ; un seuil d'émail blanc (métal brossé en humeur nuit) la ferme en bas. On la retrouve sur l'accueil, les pages univers, « Comment ça marche », la fiche et la 404.
- **L'alvéole khatam.** L'étoile à huit branches (deux carrés croisés, `components/timi/Khatam.tsx`) est la topologie du monde : alvéoles de l'étagère en alternance avec des carrés tournés (losanges) reliés par de petits losanges filetés, postes de l'atelier, vignettes du panier et du reçu, états vides, marque des portes (débordant du coin haut droit, à 20 % d'opacité) et logo (khatam dont la moitié basse est imprimée).
- **Les stries.** Un même pas de 6 px (1 px de trait, 5 px de vide) dit à la fois le plâtre taillé et les couches d'impression : écoinçons de l'alfiz, « objet. » strié du titre et son prolongement jusqu'à l'alfiz, filet du pied de page, bord du reçu, bande d'émail de l'étagère, couches levées d'une porte active. Les alvéoles en portent une version plus fine (5 px).

**The Stone-Cut Rule.** Un panneau ou une carte ne dépasse jamais 6 px d'angle ; seules l'arche et les pilules sont rondes.

## Components

### Buttons
Tactiles et chauds : une pilule d'émail safran qui se soulève d'un pixel.
- **Shape :** pilule (`pilule`).
- **Action safran** (`bouton-safran`, `bouton-plein`) : safran, texte encre, graisse 650 à 16,5 px, hauteur 52 à 54 px, flèche SVG de 18 px à droite. Au survol, safran clair, montée de 1 px, ombre allongée, flèche qui avance de 3 px. À l'appui, `scale(0.98)`. Désactivé : opacité 0,6 et curseur de progression.
- **Contour** (`bouton-contour`) : transparent, filet d'encre à 55 %, texte encre en graisse 600 ; au survol, filet plein et voile d'encre à 5 %.
- **Rond** (`bouton-rond`) : 46 px, filet de bordure de l'univers, transparent ; panier, fermer.
- **Lien d'action** (`lien-trait`) : texte souligné à 6 px de la ligne, soulignement à 45 % qui se fonce au survol. Hauteur 44 px.
- **Bouton de niche** (`bouton-niche`) : pilule à filet d'émail blanc sur le champ d'émail, « Faire tourner en 3D ».
- **Focus :** contour de 2 px à la couleur de l'anneau de l'univers (encre), décalé de 3 px ; blanc d'émail sur une région d'émail.

### Chips
- **Style** (`puce`) : pilule de 44 px, filet de bordure de l'univers, transparente, texte en graisse 550. Au survol, voile d'encre à 6 %.
- **État actif** : la puce prend l'émail fort de l'univers (zellige pour Enfants, bleu nuit pour Auto & Moto) et gagne un témoin rond de 7 px à gauche, safran pour Enfants, néon pour Auto & Moto. Sur mobile, la rangée de filtres défile à l'horizontale jusqu'aux bords.

### Cards / Containers
- **Émail blanc** (`email-blanc`) : surface d'émail (`--card`), filet léger, angle de 6 px, ombre « Émail blanc ». Récapitulatif de commande, reçu, états vides.
- **Feuille** : `<dialog>` modal, fond d'émail, voile d'encre à 42 % (bleu nuit à 45 % pour Auto & Moto). Monte de bas en haut en 480 ms sur mobile, glisse de côté en 420 ms sur grand écran, sort en 180 ms.
- **Choix** (`pastille-choix`) : case de 48 px, angle de 6 px, filet de bordure ; cochée, elle prend l'émail fort et son témoin s'allume.
- **Nuance de filament** (`nuance`) : rond de la vraie couleur de filament ; choisi, un anneau d'émail de 3 px puis un anneau d'encre de 1,5 px.

### Inputs / Fields
- **Style** (`champ`) : fond d'émail, filet de 1 px (`--input`), angle de 6 px, texte à 17 px, caret à l'émail fort.
- **Focus :** filet d'encre et halo de 3 px de l'émail fort à 30 %.
- **Erreur :** filet et liseré brique, message en brique graisse 600 sous le champ ; encart d'erreur en tête de formulaire, filet brique sur émail teinté à 6 %.
- **Consentement** : case de 6 px d'angle ; cochée, fond légèrement teinté de l'émail fort et case à l'émail fort.

### Navigation
- **En-tête** : logo à gauche, liens Hanken 500 à 15,5 px, soulignement de 1 px qui se trace de gauche à droite au survol et reste pour la page courante. Panier en bouton rond avec compteur safran.
- **Mobile** : bouton « Menu » en pilule de 46 px ; panneau d'émail blanc de 232 px au moins, liens de 48 px, page courante sur chaux 2.
- **Pied de page** : filet de plâtre strié de 13 px en tête, liens de 44 px.

### Signature : la niche et son cartel
Le champ d'émail (zellige ou nuit) porte l'alfiz, l'arche et l'objet. L'image fixe s'affiche d'abord (LCP) ; elle s'imprime au chargement par un découpage en 56 couches avec la buse safran au front. La 3D (react-three-fiber) prend ensuite sa place, en différé. Sous l'arche, le cartel : nom en Familjen 600 (animé lettre par lettre), prix tabulaire, pastilles de couleurs de filament, barre d'impression safran et lignes de progression (une couche par objet) qui avancent seules et s'arrêtent au survol, au focus ou hors écran. Au survol ou au focus d'une porte, une bulle d'émail se répand depuis la porte, la niche change d'objet et d'émail, puis réimprime.

### Signature : les portes d'univers
Deux portes d'émail côte à côte sur le seuil (`porte-zellige`, `porte-cobalt`, `porte-nuit`) : nom en `title-porte`, description, pied avec action et flèche. Un khatam fileté déborde du coin haut droit. La porte active (son objet est dans la niche) garde ses couches levées : des stries d'émail qui montent au survol en 24 pas.

### Signature : le mur d'alvéoles
Une bande d'émail pleine largeur (cobalt pour Enfants, nuit claire pour Auto & Moto) striée au pas de 6 px, où les alvéoles khatam et losange sont creusées en frise. À l'arrivée, chaque alvéole se remplit en strates (20 pas), puis l'objet s'imprime (40 pas) avec la buse safran, en cascade de 140 ms. Une mention « Aperçus 3D, rendus finaux à venir » coiffe la bande tant que les objets sont des aperçus. À l'ouverture de la fiche, l'objet passe de l'alvéole à la niche par une transition de vue (560 ms).

### Mouvement
Une seule courbe de sortie (`cubic-bezier(0.16, 1, 0.3, 1)`) pour les transitions d'état ; les révélations d'impression sont en marches (`steps()`), une couche à la fois. Un ressort (`cubic-bezier(0.34, 1.4, 0.64, 1)`) seulement pour l'entrée de l'image dans la niche. Ce qui est sous la ligne de flottaison attend d'être vu. Avec `prefers-reduced-motion`, une règle globale ramène animations et transitions à 0,01 ms, et chaque surface est montrée finie : objet entier, alvéoles remplies, lignes de progression pleines, buse masquée, émaux en fusion immobiles, 3D tenue dans sa pose.

### 3D et aperçus
- **Garde WebGL** (`lib/webgl.ts`) : la 3D ne se lance d'elle-même que si WebGL est présent, que le visiteur n'a pas demandé l'économie de données et que le rendu n'est pas logiciel (SwiftShader, llvmpipe…). Sinon, l'image fixe reste et le bouton « Faire tourner en 3D » la lance à la demande. Le filament qui suit le curseur obéit à la même garde.
- **Poses** (`lib/poses3d.ts`) : les objets qui ne se lisent que sous un angle sont tenus dans leur pose (fusée de face, lune presque de face) sur un plateau immobile ; les autres tournent lentement depuis le trois-quarts.
- **Stries de couches** (`lib/couches3d.ts`) : le matériau porte des sillons horizontaux au pas réel de 0,2 mm, relevé pour qu'une strie mesure au moins environ 3 px à l'écran (anti-moiré).
- **Aperçus procéduraux étiquetés** : tant que les rendus Blender et les GLB des fichiers d'impression ne sont pas publiés, chaque objet est un aperçu procédural, toujours étiqueté (« Aperçu 3D, rendu final à venir » dans la niche, « Aperçus 3D, rendus finaux à venir » sur le mur, « Vignettes : aperçus 3D, rendus finaux à venir » dans le panier et le reçu).

### Composants 21st.dev adaptés
Chaque fichier garde en tête la mention « Adapté de <nom> (21st.dev) ». On garde la mécanique, pas les habits : ni fond noir, ni néon, ni image stock, ni chiffre inventé, ni script de CDN.
- **Bascule d'univers** (`components/ui/bascule-univers.tsx`, d'après Spatial Product Showcase) : les portes ; l'indicateur actif est la porte elle-même.
- **Lignes de progression** (`components/ui/lignes-progression.tsx`, d'après Lumina Interactive List) : une couche par objet de la niche ; la bulle d'émail et le titre lettre par lettre vivent dans la niche.
- **Mosaïque d'alvéoles** (`components/ui/mosaique-alveoles.tsx`, d'après Ultra Quality Showcase Grid) : l'aperçu de l'étagère de l'accueil, une grande alvéole sur 2 × 2 et une bascule en `rotateX` au défilement.
- **Émaux en fusion** (`components/ui/emaux-fusion.tsx`, d'après Animated Blobs) : trois émaux pleins (zellige, cobalt, safran) séparés par un joint de chaux de 4 px, derrière le mot « Idée » ; usage unique, ne tourne qu'à l'écran.
- **Filament qui suit le curseur** (`components/ui/filament-curseur.tsx`, d'après Neon Flow) : trois tubes mats aux couleurs des bobines en stock, sur ordinateur seulement, chargé en différé ; un clic change de bobine.

## Do's and Don'ts

### Do:
- **Do** poser chaque page sur un mur clair : chaux (`#eae3d6`) pour Enfants, l'accueil et la commande, ardoise (`#d9dcdc`) pour Auto & Moto, avec le grain d'enduit fixe.
- **Do** donner à chaque émail une région entière et pleine : le champ de la niche, la bande de l'étagère, une porte.
- **Do** réserver le safran (`#e3a21a`) à l'action et à la buse, et le néon (`#c6ff3d`) au témoin d'état actif d'Auto & Moto.
- **Do** présenter un objet dans une arche, une alvéole khatam ou un losange, jamais dans une vignette rectangulaire nue.
- **Do** afficher l'image fixe d'abord, puis la 3D en différé, seulement si `peutLancerLa3D()` l'autorise ; sinon proposer « Faire tourner en 3D ».
- **Do** étiqueter tout aperçu procédural tant que le rendu final n'est pas publié.
- **Do** montrer chaque surface finie avec `prefers-reduced-motion` et faire attendre hors écran ce qui s'imprime.
- **Do** écrire au vouvoiement, en français, et chaque montant en dirhams avec des chiffres tabulaires (« 1 500 DH »).
- **Do** garder 44 px de cible au moins, un focus visible de 2 px, et des contrastes AA (texte secondaire de l'univers sur son émail : émail 2, cobalt texte, métal).

### Don't:
- **Don't** poser une grande surface noire ou presque noire : pas de fond `#0c0e11`, `#15181c` ni `#1e2227`, pas de fond d'arche qui descend au noir. Le noir n'est qu'un trait ou un texte.
- **Don't** utiliser le néon en fond, en bordure, en texte ou en lueur, ni dans l'univers Enfants.
- **Don't** revenir à l'ancien monde pop : fond crème `#fff6dc`, roses, jaunes, oranges et lilas, bordures noires de 2 px, rayons de 24 à 40 px, Space Mono.
- **Don't** arrondir un panneau ou une carte au-delà de 6 px ; la pilule est réservée à ce qu'on actionne.
- **Don't** mettre un surtitre, une étiquette en capitales espacées ou une pastille au-dessus d'un titre.
- **Don't** utiliser d'ombre dure décalée, de lueur colorée ou d'ombre d'un noir neutre sur une surface.
- **Don't** mélanger les émaux en fondus délavés ou en dégradés entre deux émaux ; ils se touchent par un joint de chaux.
- **Don't** montrer un objet embelli, inventé ou recoloré hors des filaments en stock ; une IA peut générer le décor, jamais l'objet.
- **Don't** utiliser d'image stock, de personnage sous licence ni de logo de marque.
- **Don't** charger une police, un script ou un décodeur depuis un CDN : tout est auto-hébergé pour l'export statique.
- **Don't** inventer de chiffre (avis, délais, nombre de commandes, jauges) pour habiller un composant.
