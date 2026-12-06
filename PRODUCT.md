# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Deux publics à égalité, chacun avec son univers et sa vitrine :

- **Parents (univers Enfants)** : ils achètent pour leurs enfants (3 ans et plus) des jouets, de la déco de chambre, du rangement et des veilleuses, souvent personnalisés (prénom, couleurs) ou créés à partir d'un dessin de l'enfant. Ils sont au Maroc, sur mobile, avec un réseau moyen.
- **Motards et automobilistes (univers Auto & Moto)** : ils cherchent un accessoire ou une pièce introuvable pour leur véhicule (moto, scooter, voiture), sur étagère ou adaptée sur-mesure à partir de photos et de cotes.

## Product Purpose

TIMI (« ThinkIt MakeIt ») est une boutique marocaine d'objets imprimés en 3D à la commande. Elle vend des produits prêts (étagère, prix fixe), des produits personnalisables, et conçoit des objets sur-mesure à partir d'une idée, d'un dessin, d'une photo ou de cotes, avec un devis.

Succès : un visiteur comprend en quelques secondes qu'une idée peut devenir un objet réel, choisit un produit ou dépose une demande sur-mesure, et la commande est confirmée par téléphone ou WhatsApp.

## Positioning

Le sur-mesure est la signature : « votre idée devient un objet ». L'étagère sert de vitrine et de preuve du savoir-faire, la personnalisation fait le pont, et les pièces introuvables (auto, moto, maison) montrent ce que le sur-mesure permet. Tout est imprimé à la commande au Maroc, dans un atelier réel (une Bambu Lab P2S Combo), et payé à la livraison.

## Operating Context

- Parcours par univers : accueil, choix de l'univers, puis étagère ou personnalisé (partir d'un produit ou partir de zéro).
- Commandes en phase POC : ce sont des demandes, sans paiement, confirmées par téléphone ou WhatsApp. En production : paiement à la livraison, acompte de 30 % pour le sur-mesure.
- Suivi en 5 étapes : reçue, design 3D, validation du client, impression, livraison (l'étagère saute le design et la validation).
- Catalogue publié depuis l'Atelier, un outil local qui part du fichier d'impression (.gcode.3mf) pour produire prix, rendus et fiche.

## Capabilities and Constraints

- Site statique (Next.js en export statique), hébergé en POC sur GitHub Pages : aucune vente réelle tant que le site y est hébergé.
- Mobile d'abord sur réseau moyen : LCP inférieur à 2,5 s en 4G, Lighthouse mobile d'au moins 85. La 3D se charge en différé, après une image fixe.
- Rendus fidèles : l'objet montré est toujours le vrai modèle, à la bonne couleur et à la bonne échelle. Une IA peut générer le décor, jamais l'objet.
- Couleurs proposées limitées aux filaments en stock (`content/settings.json`). Enfants : PLA uniquement, pas de petites pièces pour les moins de 3 ans.
- Auto & Moto : aucune pièce de sécurité (freinage, commandes, ceintures, airbags, fixations de rétroviseurs, plaques).
- Pas de personnages sous licence ni de logos de marques.
- Données personnelles minimales (loi 09-08), uploads clients limités (jpg, png, webp, 10 Mo, 5 fichiers).
- Tous les montants en dirhams (DH).
- Non décidés : délais de fabrication et de livraison affichés, transporteur, hébergeur et passerelle de paiement de production, conformité réglementaire des jouets.

## Brand Commitments

- Nom : **TIMI**, signature **« ThinkIt MakeIt »** (nom centralisé dans `lib/marque.ts`).
- Langue : tout le site en **français**.
- Ton : **vouvoiement**. Les maquettes de `design/maquettes/` tutoient : leur texte est à reformuler au vouvoiement.
- Deux univers visuellement distincts, Enfants et Auto & Moto, sous une même marque.

## Evidence on Hand

- Maquettes de référence de tous les écrans : `design/maquettes/*.dc.html`.
- Catalogue de démonstration : 6 produits dans `content/products/`, avec des aperçus 3D procéduraux (`public/products/<slug>/apercu.webp`, `apercu-600.webp`, `modele.glb`, générés par `npm run apercus`), étiquetés « Aperçu 3D, rendu final à venir » en attendant les rendus Blender et les GLB issus des fichiers d'impression.
- Hypothèses de coût réelles du business case : `content/settings.json`.
- Absents, à ne jamais inventer : témoignages et avis clients, nombre de commandes, photos réelles de produits ou de l'atelier, délais garantis, partenaires ou presse.

## Product Principles

1. **L'idée d'abord.** Chaque écran rappelle qu'une idée peut devenir un objet ; l'étagère prouve le savoir-faire, le sur-mesure est la destination.
2. **Le vrai objet, toujours.** On montre ce qui sera livré, jamais un objet embelli ou inventé.
3. **Deux mondes, une maison.** Enfants et Auto & Moto ont chacun leur caractère, sous une identité TIMI commune.
4. **Confiance avant transaction.** Paiement à la livraison, prix clairs en DH, atelier réel au Maroc, aucune promesse non tenue.
5. **Rapide sur un téléphone moyen.** La beauté ne doit jamais coûter la vitesse ni la lisibilité en 4G.

## Accessibility & Inclusion

- Contrastes AA, navigation complète au clavier (étagères, fiches, configurateur), focus visible.
- Respect de `prefers-reduced-motion`.
