---
name: TIMI
description: "ThinkIt MakeIt : objets imprimés en 3D au Maroc, deux univers sous une même maison."
colors:
  papier: "#faf7f0"
  blanc: "#ffffff"
  encre: "#141414"
  encre-douce: "#4a4740"
  creme: "#fff6dc"
  creme-fonce: "#f1e6c8"
  rose: "#ff5da2"
  rose-ombre: "#c93a7c"
  soleil: "#ffc93c"
  soleil-ombre: "#d9a400"
  bleu: "#3d5afe"
  bleu-ombre: "#2236b0"
  vert: "#1fb57a"
  vert-ombre: "#11845a"
  orange: "#ff8a3d"
  lilas: "#b69cff"
  erreur: "#c62828"
  nuit: "#0c0e11"
  surface: "#15181c"
  surface-2: "#1e2227"
  trait: "#2a2f35"
  trait-fort: "#3a4046"
  neon: "#c6ff3d"
  acier: "#9aa3ab"
  acier-clair: "#b8bec4"
  acier-fonce: "#6b737b"
  craie: "#f2f2ee"
  erreur-nuit: "#ff6b6b"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 4.75vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-1.5px"
  title-section:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.5px"
  body:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.45
  button:
    fontFamily: "Bricolage Grotesque Variable, Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.15
  label:
    fontFamily: "Space Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "\"tnum\" 1, \"zero\" 1"
  price:
    fontFamily: "Space Mono, ui-monospace, monospace"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "\"tnum\" 1, \"zero\" 1"
  lettre-ronde:
    fontFamily: "Baloo 2 Variable, Baloo 2, system-ui, sans-serif"
    fontWeight: 700
  lettre-attachee:
    fontFamily: "Pacifico, cursive"
    fontWeight: 400
rounded:
  planche: "6px"
  etiquette: "10px"
  champ: "16px"
  carte: "24px"
  panneau-mobile: "28px"
  tiroir: "32px"
  panneau: "36px"
  geant: "40px"
  pilule: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "40px"
  gouttiere-mobile: "16px"
  gouttiere-desktop: "40px"
components:
  bouton-plein-enfants:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.blanc}"
    typography: "{typography.button}"
    rounded: "{rounded.pilule}"
    padding: "0 24px"
    height: "52px"
  bouton-plein-auto-moto:
    backgroundColor: "{colors.neon}"
    textColor: "{colors.nuit}"
    typography: "{typography.button}"
    rounded: "{rounded.pilule}"
    padding: "0 24px"
    height: "52px"
  bouton-contour:
    backgroundColor: "transparent"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 24px"
    height: "52px"
  bouton-contour-hover:
    backgroundColor: "{colors.creme-fonce}"
  bouton-rond:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    size: "46px"
  puce:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    padding: "0 20px"
    height: "46px"
  puce-active:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.blanc}"
  puce-auto-moto:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.craie}"
  puce-auto-moto-active:
    backgroundColor: "{colors.neon}"
    textColor: "{colors.nuit}"
  champ:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.encre}"
    rounded: "{rounded.champ}"
    padding: "12px 16px"
    height: "52px"
  champ-auto-moto:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.craie}"
  carte-recu:
    backgroundColor: "{colors.blanc}"
    textColor: "{colors.encre}"
    rounded: "{rounded.panneau}"
    padding: "40px"
  panneau-univers-enfants:
    backgroundColor: "{colors.soleil}"
    textColor: "{colors.encre}"
    rounded: "{rounded.geant}"
    padding: "40px"
  panneau-univers-auto-moto:
    backgroundColor: "{colors.nuit}"
    textColor: "{colors.craie}"
    rounded: "{rounded.geant}"
    padding: "40px"
---

# Design System: TIMI

## Overview

**Creative North Star: "L'atelier qui imprime sous vos yeux"**

TIMI est une maison, deux ateliers. Le site se construit comme une impression : les objets montent couche après couche, les mesures se tracent, et chaque écran rappelle qu'une idée devient un objet réel. Le système est un **thème double appliqué par l'attribut `data-univers`** : `enfants` (crème, encre, contours de 2 px, aplats de filament saturés) et `auto-moto` (nuit sur grille fine, accent néon unique, langage du dessin coté). Hors univers, l'accueil et les pages neutres reposent sur un papier chaud (`papier`) qui accueille les deux mondes côte à côte. Les variables sémantiques (`--background`, `--primary`, `--border`, `--ring`, `--border-width`…) sont neutres sur `:root` et remappées par l'univers ; un composant placé dans un univers en prend le caractère sans variante dédiée.

La densité est généreuse sur mobile et sur desktop : de grands titres serrés en Bricolage Grotesque très gras, peu d'éléments par vue, des objets posés à leur échelle relative plutôt qu'une grille de vignettes. La vitrine e-commerce standard (bandeau héros, grille de cartes identiques, bloc d'avantages à icônes) est refusée. Le vrai objet, à sa vraie couleur de filament, est toujours le sujet ; l'interface lui sert de décor d'atelier.

Le mouvement raconte la fabrication et rien d'autre : une révélation en escalier par `clip-path` (une couche à la fois, la buse en trait au front), un tracé de cotes, un objet qu'on soulève de l'étagère. Tout est visible par défaut, joué une seule fois, et réduit à zéro sous `prefers-reduced-motion`.

**Key Characteristics:**
- Deux thèmes complets (Enfants, Auto & Moto) et un terrain neutre (papier), commutés par `data-univers` sur un conteneur.
- Signature « impression couche par couche » et motif des fines lignes de couches (2 px pleins, 4 px vides).
- Langage coté : mesures réelles en millimètres, Space Mono, traits fins à extrémités.
- Bricolage Grotesque pour la voix ; Space Mono réservée aux mesures, cotes, comptes et prix.
- Formes en pilule pour toute action, grands rayons pour les panneaux, contours plutôt qu'ombres.
- Texte en français, au vouvoiement, avec espaces fines insécables (« 99 DH »).

## Colors

Deux palettes complètes qui ne se mélangent jamais dans une même surface, réunies par l'encre et le papier de la maison.

### Primary
- **Encre d'atelier** (`encre`) : couleur d'action de l'univers Enfants et de l'accueil (bouton plein, puce active, contours de 2 px, texte). C'est aussi le trait de buse et le contour des objets dessinés.
- **Néon filament** (`neon`) : l'unique accent de l'univers Auto & Moto. Bouton plein, puce active, prix sur l'étagère, contours des objets dessinés, focus, liseré de la fiche latérale. Il ne sert jamais de fond de grande région, sauf l'action « Entrer dans l'univers » de l'accueil.

### Secondary
- **Soleil** (`soleil`) : la couleur de l'univers Enfants vu de l'extérieur. Il possède le panneau Enfants de l'accueil, la pastille « Univers Enfants » et la sélection de texte sur papier.
- **Rose bonbon** (`rose`) : soulignés de liens sur papier, flèche du bouton accent, sélection de texte dans l'univers Enfants.

### Tertiary
- **Aplats de filament** (`bleu`, `vert`, `orange`, `lilas`, avec `rose` et `soleil`) : réservés aux objets eux-mêmes (lettres du prénom, silhouettes de l'étagère, dessins). Chacun possède sa région entière ; ils ne décorent pas l'interface. `bleu` sert aussi d'anneau de focus et de ligne de métadonnées sur la fiche Enfants.
- **Ombres de filament** (`rose-ombre`, `soleil-ombre`, `bleu-ombre`, `vert-ombre`) : la face ombrée d'un objet dessiné, pour son volume. `vert-ombre` marque aussi l'état réussi du reçu.

### Neutral
- **Papier** (`papier`) : fond de l'accueil et des pages neutres (404), couleur de thème du navigateur.
- **Crème** (`creme`) : fond de l'univers Enfants. **Crème foncé** (`creme-fonce`) : survol des contours et des puces, fonds atténués, piste de défilement.
- **Blanc** (`blanc`) : cartes, champs et puces au repos dans l'univers Enfants.
- **Encre douce** (`encre-douce`) : texte secondaire sur crème et papier.
- **Nuit** (`nuit`) : fond de l'univers Auto & Moto, posé sous une grille néon à 8 % au pas de 32 px. Fond des champs et des boutons ronds dans cet univers.
- **Surface / Surface 2** (`surface`, `surface-2`) : cartes, fiche, puces au repos ; état sélectionné d'une ligne.
- **Trait / Trait fort** (`trait`, `trait-fort`) : bordures (1 px) et contours de champs de l'univers Auto & Moto.
- **Acier** (`acier`, `acier-clair`, `acier-fonce`) : texte secondaire, valeurs de cote, traits de cote pointillés.
- **Craie** (`craie`) : texte principal sur nuit.
- **Erreur** (`erreur`, `erreur-nuit`) : champ invalide et message d'erreur, une teinte par univers.

### Named Rules
**The Un Seul Néon Rule.** Dans l'univers Auto & Moto, `neon` est la seule couleur saturée. Aucun aplat de filament Enfants n'y entre, sauf la couleur réelle d'un objet choisie par le client.

**The Aplat Possède Sa Région Rule.** Une couleur de filament Enfants remplit une forme entière (une lettre, un objet, un panneau) ; elle n'est jamais un dégradé, un liseré décoratif ou une teinte de fond diluée.

**The Univers Ne Se Mélangent Pas Rule.** Une surface appartient à un seul univers. Seul l'accueil montre les deux, côte à côte, chacun dans son propre panneau ; le panier et la demande reprennent l'univers d'où vient le visiteur.

## Typography

**Display Font:** Bricolage Grotesque Variable (avec system-ui)
**Body Font:** Bricolage Grotesque Variable (avec system-ui)
**Label/Mono Font:** Space Mono (avec ui-monospace)
**Configurator Fonts:** Baloo 2 Variable (lettres rondes) et Pacifico (lettres attachées)

**Character:** Une grotesque expressive, très grasse et serrée, qui parle avec chaleur ; une mono d'atelier qui ne sert qu'à mesurer et à compter. Toutes les polices sont auto-hébergées (@fontsource), sans appel réseau.

### Hierarchy
- **Display** (800, 44 px sur mobile jusqu'à 76 px, ou `clamp(4rem, 4.75vw, 5.5rem)` sur l'accueil desktop, interligne 0,95, approche −0,04em) : le titre unique de chaque page, court et ponctué (« Votre idée devient un objet. », « L'étagère. »).
- **Headline** (800, 40 px jusqu'à 80 px, interligne 0,95, approche −0,035em) : titres des panneaux d'univers et des grands choix (étagère ou sur-mesure).
- **Title** (800, 40 à 56 px, interligne 0,98, approche −1,5 px) : nom du produit sur la fiche, titre du reçu.
- **Title section** (800, 20 à 28 px, approche −0,3 à −0,8 px) : titres de section du reçu, de la demande et du panier.
- **Body** (400, 17 px, 16 px minimum, interligne 1,45 à 1,6) : descriptions, aides. Lignes limitées à 52–62ch. `text-wrap: pretty` sur les paragraphes, `balance` sur les titres.
- **Button** (700, 17 px, 16 px pour les contours, interligne 1,15) : toutes les actions.
- **Label** (Space Mono 400 ou 700, 13 px, chiffres tabulaires et zéro barré) : cotes, comptes (« 3 objets »), métadonnées de la fiche, étiquettes du reçu. En casse normale.
- **Price** (Space Mono 700, 28 px sur la fiche, 14 px sur l'étagère, chiffres tabulaires) : tout montant en DH.

### Named Rules
**The Mono Mesure Rule.** Space Mono est réservée à ce qui se mesure ou se compte : millimètres, prix, quantités, téléphone, dates du reçu. Elle ne porte jamais un titre, une phrase ou une étiquette décorative.

**The Lettres Du Configurateur Rule.** Baloo 2 et Pacifico sont des styles de lettres que le client choisit pour son objet (configurateur de prénom). Elles n'entrent jamais dans l'interface elle-même. Les fichiers sont chargés seulement quand un texte les utilise.

**The Titre Ponctué Rule.** Les titres de page sont des phrases ou des noms courts terminés par un point, très gras et serrés. Rien ne se pose au-dessus d'eux.

## Layout

Mobile d'abord, à 390 px. Gouttière de 16 px sur mobile, 40 px sur desktop ; conteneur de 1360 px pour les étagères et les en-têtes, 860 px pour le reçu et la demande, 1000 px pour la fiche latérale, 460 px pour le tiroir du panier. Le rythme suit une base de 4 px (espacements courants 8, 12, 16, 20, 24 et 40 px), avec de grands écarts verticaux entre les rangées de l'étagère (44 px, 56 px puis 64 px).

Points de rupture : 640 px (tiroir latéral), 768 px (3 colonnes d'étagère), 1024 px (4 colonnes, fiche latérale, accueil en deux panneaux côte à côte).

L'accueil empile deux panneaux d'environ 40 svh sur mobile, Enfants d'abord, puis les place côte à côte sur desktop. L'étagère pose les objets en rangées continues : le nombre de colonnes vaut le plus petit entre le nombre d'objets et la capacité du point de rupture (2, 3, 4), la dernière rangée incomplète est centrée sur sa propre planche, plus courte. Les objets ont une hauteur proportionnelle à leur taille réelle, calés sur la planche dans un socle de 150, 190 puis 220 px.

Les filtres sont une rangée de puces défilant horizontalement sur mobile et qui passe à la ligne sur desktop. Les actions principales de la fiche se collent en bas de l'écran sur mobile, au-dessus de la zone sûre.

## Elevation & Depth

Système plat, structuré par contours : la profondeur vient de la bordure (2 px d'encre en Enfants, 1 px de trait en Auto & Moto) et du changement de surface, pas de l'ombre. L'ombre n'existe que là où l'atelier en aurait une physiquement : sous une planche et sous un objet posé. Les feuilles et tiroirs se séparent de la page par un voile, pas par une ombre portée.

### Shadow Vocabulary
- **Ombre de planche Enfants** (`box-shadow: 0 18px 24px -14px rgb(0 0 0 / 0.35)`) : sous chaque planche crème.
- **Lueur de planche Auto & Moto** (`box-shadow: 0 18px 26px -14px rgb(198 255 61 / 0.18)`) : sous chaque planche d'acier.
- **Ombre de contact** (`radial-gradient(closest-side, rgb(0 0 0 / 0.28), transparent)`, néon à 22 % en Auto & Moto) : l'ellipse sous un objet ; elle s'élargit et s'adoucit quand on le soulève.
- **Anneau de nuance** (`box-shadow: 0 0 0 3px <fond>, 0 0 0 6px #141414`, ou `0 0 0 5px #c6ff3d` en Auto & Moto) : nuance de filament sélectionnée sur la fiche.
- **Halo de focus de champ** (`box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 35%, transparent)`).
- **Voile** (`rgb(20 20 20 / 0.45)`, `rgb(0 0 0 / 0.65)` en Auto & Moto) : derrière la fiche et le panier.

### Named Rules
**The Ombre Physique Rule.** Une ombre se justifie par un objet posé sur une planche. Cartes, boutons et panneaux restent plats ; leur relief est leur contour.

## Shapes

Toute action est une pilule (999 px) : boutons pleins, contours, puces, boutons ronds de 46 px. Les conteneurs prennent de grands rayons qui grandissent avec l'écran : 16 px pour un champ, 24 px pour une carte ou un bloc du reçu, 28 px pour un panneau sur mobile, 36 à 40 px sur desktop ; feuille et tiroir n'arrondissent que leur bord intérieur (36 px et 32 px). Les petites étiquettes mono du reçu prennent 10 px, les extrémités de planche 6 px.

Les bordures portent l'univers : `--border-width` vaut 2 px en Enfants et sur l'accueil, 1 px en Auto & Moto. Les objets dessinés ont un contour d'encre épais et arrondi (3 à 4 px) en Enfants, un contour néon de 2,5 px en Auto & Moto.

**Le motif des lignes de couches** : un dégradé répété de 2 px de trait et 4 px de vide (`--couches-trait`, noir à 12 % sur clair, blanc à 6 % sur nuit), ou le motif SVG équivalent de 6 px, strie l'intérieur de chaque objet. Il rappelle la couche d'impression ; il appartient aux objets et aux panneaux de démonstration, pas au fond des pages.

**La grille fine** : deux réseaux de lignes de 1 px en néon à 8 %, au pas de 32 px, sur le fond nuit de l'univers Auto & Moto et sur son panneau d'accueil.

## Components

### Buttons
Tactiles, francs, toujours en pilule.
- **Shape:** pilule (999 px), hauteur minimale de 52 px (48 à 56 px sur l'accueil), marge horizontale de 24 px.
- **Plein :** `--primary` de l'univers (encre sur crème ou papier, néon sur nuit), texte en `--primary-foreground`. Une seule action pleine par écran ou par fiche.
- **Hover / Active :** le fond se mélange à 14 % avec le fond de page en 160 ms ease-out ; pression à 98 %. Désactivé à 55 % d'opacité.
- **Contour :** bordure à l'épaisseur de l'univers en `--input`, fond transparent, survol en `--muted`.
- **Accent (action secondaire de la fiche) :** contour d'encre de 2 px avec flèche rose en Enfants, contour néon de 1 px et texte néon en Auto & Moto. Jamais un second aplat.
- **Rond :** 46 px, fond carte (nuit en Auto & Moto), pour fermer et pour le panier.
- **Focus :** contour de 3 px à la couleur `--ring` (bleu en Enfants, néon en Auto & Moto), décalé de 3 px. Sur un panneau néon posé sur papier, l'anneau passe à l'encre pour rester visible.

### Chips
- **Style :** puces de filtre en pilule de 46 px, contour d'encre de 2 px sur blanc (Enfants) ou contour de 1 px `trait-fort` sur `surface` (Auto & Moto), 600 à 15 px. Le compte associé est en Space Mono 13 px à 70 %.
- **State :** sélectionnée = aplat `--primary` (encre ou néon) via `aria-pressed`. Survol : crème foncé, ou contour acier foncé.

### Cards / Containers
- **Corner Style :** 24 px pour les blocs, 28 px puis 36 px pour la carte du reçu.
- **Background :** blanc en Enfants, `surface` en Auto & Moto ; blocs internes en `--muted` (nuit en Auto & Moto).
- **Shadow Strategy :** aucune (voir Elevation & Depth).
- **Border :** `--border-width` en `--border`.
- **Internal Padding :** 20 px sur mobile, 40 px sur desktop.

### Inputs / Fields
- **Style :** 52 px de haut, rayon de 16 px, bordure à l'épaisseur de l'univers en `--input`, fond carte (nuit en Auto & Moto), texte à 17 px pour éviter le zoom d'iOS, placeholder en `--muted-foreground`.
- **Focus :** la bordure prend `--ring` et un halo à 35 % de 3 px ; le curseur de saisie est à la couleur `--ring`.
- **Error :** bordure et liseré de 1 px en `--destructive`, message en clair sous le champ.

### Navigation
- **En-tête d'univers :** logo TIMI, pastille de l'univers (soleil ou néon), puis à droite un bouton contour « Retour » (réduit à un rond de 46 px avec flèche sur mobile) et le bouton rond du panier avec son compteur.
- **Accueil :** logo et signature « ThinkIt MakeIt » en encre douce, lien « Comment ça marche » souligné de rose (épaisseur 2 px, décalage 0,22em), qui passe à l'encre au survol.
- **Bandeau de réassurance :** pilule bordée en pied de page, trois engagements réels séparés par de courts tirets à 35 %.

### Étagère et planche (signature)
Une vraie étagère d'atelier. Les objets sont posés à leur échelle relative sur une planche continue : crème dégradée vers crème foncé, bordée de 2 px d'encre dessus et dessous, extrémités arrondies à 6 px (Enfants) ; acier sombre dégradé avec un fil clair au-dessus (Auto & Moto). Sous chaque objet, le nom en 700 (souligné au survol) et le prix en Space Mono.

**Prendre un objet :** au survol, au focus ou au toucher, l'objet se soulève de 14 px et pivote de −3°, son ombre de contact s'élargit de 30 % et s'adoucit (420 ms, `cubic-bezier(0.16, 1, 0.3, 1)`). À l'ouverture, une transition de vue fait passer l'objet de la planche à la fiche (520 ms), en amélioration progressive.

### Cotes (signature)
Le langage du dessin technique. Sur l'étagère, un trait fin de 1 px à extrémités (encre à 55 %, ou acier foncé) et la mesure en Space Mono 11 px (« 100 mm ») suivent l'axe qui fixe la taille de l'objet. Sur la fiche Auto & Moto et l'accueil, les cotes sont pointillées en acier foncé avec des valeurs à une décimale (« 95.0 ») en Space Mono 13 px acier clair, et se tracent après l'objet.

### Fiche produit
Feuille `<dialog>` qui monte en plein écran sur mobile (480 ms) et glisse depuis la droite sur desktop (1000 px, bord intérieur arrondi à 36 px, liseré néon en Auto & Moto). Grand visuel de l'objet à gauche, puis nom (Title), métadonnées en Space Mono 13 px (bleu ou néon), prix en Space Mono 28 px, description, choix du matériau en cartes bordées, nuances de filament en pastilles rondes avec anneau, quantité et « Ajouter au panier » en bouton plein, puis l'action accent WhatsApp.

### Panier
Tiroir `<dialog>` plein écran sur mobile, latéral de 460 px dès 640 px. En-tête bordé avec le titre et le nombre d'articles en Space Mono, liste des lignes, pied bordé avec sous-total, livraison et total en Space Mono alignés à droite. État vide : pastille ronde (soleil ou surface 2), une phrase, deux liens contour vers les étagères.

### Formulaire de demande
Une colonne de 860 px : récapitulatif puis coordonnées (nom, WhatsApp, ville, adresse), champs du système, consentement explicite, envoi en bouton plein. Les erreurs se signalent sur le champ et dans un message ; le repli WhatsApp reste toujours proposé.

### Reçu
Carte unique bordée (28 px puis 36 px), statut avec icône, titre en Title, étiquettes en Space Mono dans des pastilles de 10 px, suivi en 5 étapes (étapes sautées barrées), objets dans un bloc bordé, livraison et contact en blocs atténués, montants en Space Mono.

### Impression couche par couche (signature)
L'objet se construit sous les yeux. En mode « couches », une révélation de bas en haut par `clip-path` avance d'une couche à la fois (28 couches par défaut, en escalier calculé par `linear()`, avec un ralenti exponentiel en fin d'impression) pendant 1600 ms, un trait de buse de 2 px au front, qui s'efface en 240 ms. En mode « trace », les contours se dessinent (`stroke-dashoffset`, décalage de 140 ms par tracé) puis les cotes apparaissent en 480 ms. L'objet est visible par défaut ; hors écran, il attend d'être vu à 35 % ; il ne joue qu'une fois.

### Mouvement et réduction
Les transitions d'état durent 160 ms ease-out ; les entrées utilisent `cubic-bezier(0.16, 1, 0.3, 1)` (320 à 520 ms), les sorties `cubic-bezier(0.4, 0, 1, 1)` en 180 ms. Sous `prefers-reduced-motion: reduce`, toutes les animations et transitions tombent à 0,01 ms, l'impression montre l'objet entier sans buse, et l'objet de l'étagère ne se soulève plus.

## Do's and Don'ts

### Do:
- **Do** poser `data-univers="enfants"` ou `data-univers="auto-moto"` sur le conteneur et utiliser les variables sémantiques (`--primary`, `--border`, `--ring`, `--border-width`) pour qu'un composant suive son univers.
- **Do** montrer le vrai objet à sa vraie couleur de filament, strié du motif des couches (2 px de trait, 4 px de vide).
- **Do** écrire mesures, prix, quantités et téléphones en Space Mono avec chiffres tabulaires, et séparer le nombre de « DH » ou « mm » par une espace fine insécable.
- **Do** garder une seule action pleine par écran ; l'action secondaire est un contour (accent).
- **Do** jouer la signature d'impression une seule fois par objet, contenu visible par défaut, et la couper sous `prefers-reduced-motion`.
- **Do** écrire tout le texte en français, au vouvoiement, avec des titres courts terminés par un point.
- **Do** garder des cibles tactiles d'au moins 44 px (puces et boutons ronds à 46 px, boutons à 52 px) et des champs à 16 px minimum.

### Don't:
- **Don't** poser de surtitre, de kicker ou de numéro de section au-dessus d'un titre ; seuls les 5 postes de « Comment ça marche » sont numérotés, parce que la séquence est l'information.
- **Don't** utiliser Space Mono pour un titre, une phrase ou une étiquette décorative.
- **Don't** faire entrer un aplat de filament Enfants (rose, soleil, bleu, vert, orange, lilas) dans l'univers Auto & Moto, ni un second accent à côté du néon.
- **Don't** utiliser Baloo 2 ou Pacifico dans l'interface ; elles sont réservées aux lettres choisies par le client.
- **Don't** ajouter d'ombre portée aux cartes, boutons ou panneaux ; l'ombre appartient à la planche et à l'objet posé.
- **Don't** construire une grille de vignettes identiques, un bandeau héros ou un bloc d'avantages à icônes.
- **Don't** afficher de témoignage, de chiffre de ventes, de délai garanti ou de photo inventée.
