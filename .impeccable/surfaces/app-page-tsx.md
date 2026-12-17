---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/[univers]/page.tsx","app/comment-ca-marche/page.tsx","app/not-found.tsx"]
---

# Vitrine : accueil, univers, comment ça marche

## Scope
Routes : `/` (accueil), `/enfants/` et `/auto-moto/` (choix étagère ou personnalisé), `/comment-ca-marche/`, la 404. Mode : **Persuade**. Refonte (lot 1 bis) : le monde pop des maquettes est remplacé.

## Brief
- Audience : parents et motards ou automobilistes au Maroc, sur mobile en 4G (PRODUCT.md).
- Action : entrer dans un univers, puis choisir l'étagère ou le sur-mesure (« Décrivez votre idée »).
- Preuves disponibles : le vrai catalogue (6 produits), le vrai atelier (Bambu Lab P2S Combo), le paiement à la livraison. Aucun avis, chiffre ou délai inventé.
- Retours d'Hamza qui ont motivé la refonte : visuels produits amateurs (dessins plats), pas assez de vie, style trop enfantin, « pas digne d'un site de designer ».
- Direction choisie par Hamza parmi trois maquettes : A, « Le mâalem numérique » (`.impeccable/mocks/decision/a.html`, captures `a-*.png`).
- Contraintes : texte au vouvoiement, LCP < 2,5 s en 4G (la photo de l'objet est le LCP ; aucun modèle 3D sur le site, décision d'Hamza), pas de surtitre.

## Direction contract
THESIS : l'imprimante est le mâalem d'aujourd'hui. Là où l'artisan taille le plâtre ligne par ligne et pose le zellige pièce par pièce, TIMI dépose la matière couche par couche. Le site a la tenue d'une maison de design marocaine contemporaine ; il refuse la boutique de jouets pop, le souk folklorique et le bandeau héros texte-image.

OWN-WORLD : mur en enduit de chaux #EAE3D6 au grain très doux, encre #1A1915. Les émaux possèdent des régions entières : vert zellige #0E5A47 (niche #083B2F), cobalt de Fès #1D3FA6 (#132B78), blanc d'émail #F5F1E8. Safran #E3A21A réservé à l'action. Auto & Moto : émail bleu nuit ou pétrole (vers #1B2F45), ardoise, métal #AEB5BB, lumière froide. Consigne d'Hamza : « pas trop de noir » ; le noir n'est qu'un trait ou un texte, jamais une grande surface. Arche en plein cintre dans son alfiz, stries de plâtre taillé, alvéoles en étoile à 8 branches comme topologie. Familjen Grotesk (titres), Hanken Grotesk (texte). Objets montrés par leurs vraies photos, détourées et posées sur le même fond neutre (atelier/photos/preparer.py), avec leur ombre de contact.

STORY : le visiteur voit un vrai objet s'imprimer dans une niche d'atelier, comprend qu'une idée devient un objet fait au Maroc et payé à la livraison, puis entre dans son univers ou décrit son idée.

FIRST VIEWPORT : 1440 : titre « Votre idée devient un objet. » sur le mur à gauche, « objet. » strié ; action safran « Décrivez votre idée » et lien « Voir l'étagère » ; deux portes d'univers (Enfants vert zellige, Auto & Moto émail bleu nuit) ; à droite, un champ vert pleine hauteur qui porte la niche en arche, la photo de l'objet qui se révèle couche par couche et son cartel (nom, prix, barre d'impression). 390 : titre, puis la niche, puis les deux portes côte à côte, puis l'action safran.

Signature : l'objet de la niche s'imprime au chargement ; au survol ou au focus d'une porte, la niche change d'objet et d'émail, puis réimprime ; au défilement, les alvéoles se remplissent en strates. Une seule orchestration ; avec prefers-reduced-motion, tout est montré fini.

FORM : direction tirée par concept-seed (rang 4 de la liste), seed:7fa91812908b2a4d, choisie par Hamza parmi trois maquettes construites.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
