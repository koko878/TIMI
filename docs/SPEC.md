# Spécification TIMI (ThinkIt MakeIt)

> Phase POC sur GitHub Pages. Les éléments marqués **[PROD]** arrivent avec l'hébergement de production.

## 1. Parcours client

### 1.1 Accueil (`Main`)
- Deux panneaux plein écran, **Enfants** et **Auto & Moto**, qui mènent chacun à son univers.
- Bandeau de réassurance et lien vers « Comment ça marche ».

### 1.2 Univers (`Enfants`, `Moto`)
- Deux grands choix : **J'achète sur étagère** et **Je personnalise** (« Je fais du sur-mesure » côté auto/moto).

### 1.3 Étagère (`EnfantsEtagere`, `MotoEtagere`)
- Produits du catalogue (`content/products/`) posés sur des étagères, 4 par rangée, avec des filtres :
  - Enfants : catégorie (Jouets, Déco chambre, Rangement, Veilleuses).
  - Auto/Moto : type de véhicule (Moto, Scooter, Voiture), puis marque, modèle et année plus tard.
- Un clic ouvre la fiche en surimpression : photos détourées du produit sur fond neutre, prix, couleur (et matériau ASA ou PETG côté moto), quantité, ajout au panier.
- La fiche a aussi un lien « Personnaliser » ou « Adapter à mon véhicule ».
- Une page statique par produit (`/[univers]/produit/[slug]`) pour le référencement et le partage.

### 1.4 Personnalisé (`EnfantsPerso`, `MotoPerso`)
- **A. Partir d'un produit de l'étagère** : produits marqués `personnalisable`, chacun avec son configurateur.
- **B. Partir de zéro** : formulaire de demande envoyé dans Supabase (table `demandes` et bucket `demandes-photos`).
  - Enfants : photo ou dessin, description, âge, taille souhaitée.
  - Moto/auto : véhicule (type, marque, modèle, année), photos, cotes et usage, et une case « je peux envoyer la pièce cassée ».
  - Rappel visible des pièces de sécurité exclues, et case de consentement au traitement des données (loi 09-08).

### 1.5 Configurateur (`LampeConfig` comme premier cas)
- **Le composant est générique** : il se construit à partir du champ `options` du JSON produit (types `texte`, `choix`, `couleurs`, `taille`, chacun avec son effet sur le prix).
- **Lampe prénom** :
  - Prénom (8 caractères maximum).
  - Style des lettres : ronde, bâton ou attachée.
  - Palette : arc-en-ciel, rose et lilas, océan, soleil ou tout blanc.
  - Lumière : éteinte, blanc chaud, rose ou bleu nuit.
  - Taille : 15, 22 ou 30 cm, à S 199, M 249 et L 299 DH (à valider).
- **Aperçu en direct** pendant la frappe. Une lumière allumée fait passer la scène en mode nuit. L'écran affiche l'acompte de 30 % et le solde.

### 1.6 Panier et commande
- **Panier** en `localStorage`.
- **POC** : « Envoyer ma demande de commande ».
  - La commande est enregistrée dans la table `commandes` : articles avec leurs options, nom, téléphone WhatsApp, ville et adresse.
  - Pas de paiement. L'écran de confirmation dit qu'on rappelle le client pour confirmer.
  - Bouton secondaire : « Envoyer par WhatsApp », avec un message pré-rempli contenant le récapitulatif.
- **[PROD]** Paiement à la livraison pour l'étagère. Pour le personnalisé, acompte de 30 % via un lien de paiement hébergé par le prestataire carte (à choisir), confirmé par webhook, et solde à la livraison.
- **Livraison** : 20 DH facturés au client (réglable).

### 1.7 Confirmation (`Confirmation`)
- Récapitulatif des articles et options, coordonnées, puis sous-total, livraison et total.
- Pour le personnalisé, l'acompte et le solde sont affichés à titre indicatif tant qu'on est en POC.
- Suivi en 5 étapes : `reçue → design 3D → ta validation → impression → livraison`. Pour un produit sur étagère, on passe directement de `reçue` à `impression`.
- **[PROD]** Page de suivi avec un lien privé envoyé par e-mail ou WhatsApp.

### 1.8 Comment ça marche (`CommentCaMarche`)
- 5 postes, avec un interrupteur étagère / sur-mesure : en mode étagère, les postes Design et Validation sont sautés.
- Pour chaque poste : ce que fait le client, ce que fait l'atelier, et la durée.

## 2. L'Atelier (outil local, `AdminNouveauProduit`)

### 2.1 Ajouter un produit
Le flux tient en un message : Hamza envoie à Claude les photos du produit avec son **nom**, son **prix** (fixé à la main) et son **univers**.

1. **Photos** : Claude les prépare avec `atelier/photos/preparer.py` : détourage de l'objet, cadrage identique, ombre douce et fond neutre commun à tout le catalogue. L'objet n'est ni retouché ni recoloré (règle 2 de `CLAUDE.md`).
2. **Fiche** : Claude rédige la description, choisit la catégorie et les couleurs proposées, puis la soumet à Hamza.
3. **Garde-fous** : la confirmation « J'ai le droit de vendre ce modèle » est obligatoire, et l'option « personnalisable » demande de définir des `options`.
4. **Publier** : Claude écrit `content/products/<slug>.json` et `public/products/<slug>/*`, valide le JSON contre le schéma (§ 3), fait le commit `catalogue: ajoute <slug>` et le push. La GitHub Action redéploie.

Rien de la fabrication (fichier d'impression, temps, matière, coûts) n'entre dans le repo : il est public.

### 2.2 Traiter les demandes
- Liste des `commandes` et `demandes` lues depuis Supabase avec la clé `service_role`, en local seulement.
- Changement de statut et recalcul du prix à partir du catalogue.
- Pour le sur-mesure : envoi de l'aperçu par un lien non listé, et compteur de retouches (2 incluses).

## 3. Modèle de données

### 3.1 `content/products/<slug>.json` (schéma Zod partagé entre le site et l'Atelier)

```json
{
  "slug": "dragon-articule",
  "nom": "Dragon articulé",
  "univers": "enfants",
  "categorie": "jouets",
  "type": "etagere",
  "prix_dh": 99,
  "description": "…",
  "materiaux": ["PLA"],
  "couleurs": ["vert", "rose-bonbon", "bleu"],
  "dimensions_mm": [0, 0, 0],
  "medias": { "photos": ["photo-1.webp", "photo-2.webp"] },
  "compat_vehicules": [],
  "options": [],
  "droits_confirmes": { "le": "2026-11-29", "par": "hamza" },
  "publie": true
}
```

Le schéma exact fait foi dans `lib/schemas/produit.ts`. Le prix est saisi à la main ; aucune donnée de fabrication n'y figure.

### 3.2 `content/settings.json` (réglages publics du site)

Seulement ce que le site affiche :

| Paramètre | Valeur |
|---|---|
| Devise | DH |
| Livraison facturée au client | 20 DH |
| Acompte du personnalisé | 30 % |
| Couleurs proposées | par matériau (PLA, PETG, ASA, TPU) : slug, nom et hex |

### 3.3 Supabase
- **`commandes`** : `id`, `cree_le`, `articles` (jsonb), `client` (nom, téléphone, ville, adresse), `total_affiche`, `statut`, `notes`.
- **`demandes`** : `id`, `cree_le`, `univers`, `description`, `vehicule` (jsonb), `cotes`, `envoi_piece`, `photos` (chemins), `consentement`, `statut`, `devis_dh`, `retouches_utilisees`.
- **Règles d'accès** : pour la clé anon, `INSERT` uniquement, pas de `SELECT`, `UPDATE` ni `DELETE`. Validation des longueurs et des formats par des contraintes SQL.
- **Bucket `demandes-photos`** : privé, insertion seule pour la clé anon, types et tailles limités.
- **Anti-abus** : jeton Turnstile vérifié par une Edge Function avant l'insertion. L'insertion passe donc par cette fonction et non directement par la table.

## 4. Prix

Chaque prix de vente est fixé à la main par Hamza et saisi dans la fiche (`prix_dh`). Le calcul des coûts reste hors du repo, qui est public. Avant de confirmer une commande, le prix est toujours recalculé à partir du catalogue (règle 8 de `CLAUDE.md`).

## 5. Déploiement

- **POC** : `.github/workflows/deploy.yml` (build `next build` en export statique, puis `actions/deploy-pages`). Le `basePath` est fourni par une variable d'environnement.
- **[PROD]** Le même dossier `out/` est déployé chez l'hébergeur retenu, avec un domaine propre, et le paiement est activé.

## 6. Phasage

| Lot | Contenu |
|---|---|
| **0. Socle** | Next.js statique, Tailwind et shadcn, tokens des deux univers, déploiement sur Pages, schéma produit, 3 produits de démo par univers. |
| **1. Vitrines** | Accueil, univers, étagères des deux univers, fiche produit avec photos, panier, demande de commande (Supabase et WhatsApp), confirmation, page « Comment ça marche ». |
| **2. Atelier v1** | Photos préparées par Claude (`atelier/photos/preparer.py` : détourage, fond neutre), fiche rédigée par Claude, publication git. |
| **3. Personnalisé** | Configurateur générique (lampe prénom d'abord), formulaire sur-mesure avec photos, traitement des demandes dans l'Atelier. |
| **4. [PROD]** | Hébergement commercial, domaine, paiement à la livraison, acompte par lien de paiement, suivi de commande, notifications. |

## 7. Tests attendus (agent quality)

- **Unitaires** : validation du schéma produit et des réglages publics, panier et demande de commande.
- **e2e Playwright** sur le build statique :
  - accueil vers étagère vers fiche vers panier vers demande de commande ;
  - configurateur lampe vers confirmation ;
  - demande sur-mesure avec photo.
  Supabase est simulé (mock).
- **Accessibilité** : navigation au clavier sur les étagères, les fiches et le configurateur, contrastes AA.
- **Performance** : Lighthouse mobile d'au moins 85 sur l'accueil et une étagère.

## 8. Points ouverts
- Nom de la marque et nom de domaine.
- Hébergeur de production et passerelle de paiement carte pour l'acompte.
- Transporteur.
- Réglementation des jouets.
- Délais réels à afficher.
- Statut juridique de l'activité.
