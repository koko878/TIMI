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
- Un clic ouvre la fiche en surimpression : GLB qu'on fait tourner au doigt (image fixe en attendant le chargement), prix, couleur (et matériau ASA ou PETG côté moto), quantité, ajout au panier.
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
1. **Dépôt** du `.gcode.3mf` exporté de Bambu Studio. Un `.3mf` ou un `.stl` est accepté, avec saisie manuelle du temps et du poids.
2. **Lecture automatique** dans l'archive (métadonnées de tranchage) : temps d'impression, poids par filament, nombre de couleurs AMS et boîte englobante en mm.
3. **Prix** : coût de revient selon le § 4, puis 3 prix proposés, dont un conseillé. La marge s'affiche en vert au-dessus de 30 % et en orange en dessous, avec une alerte.
4. **Rendus Blender** sur le GPU local : studio, ambiance de l'univers, macro sur les couches, et export GLB compressé (Draco, moins de 2 Mo). La couleur suit le filament choisi. Chaque rendu peut être retenu ou écarté, et on peut ajouter de vraies photos.
5. **Fiche rédigée par Claude** : nom, description, univers, catégorie, mots-clés, à relire.
6. **Garde-fous** : la case « droit de vendre ce modèle » est obligatoire, et l'option « personnalisable » propose de définir des `options`.
7. **Publier** : l'Atelier écrit le JSON et les médias, valide le JSON contre le schéma (§ 3), fait le commit `catalogue: ajoute <slug>` et le push. La GitHub Action redéploie.

### 2.2 Traiter les demandes
- Liste des `commandes` et `demandes` lues depuis Supabase avec la clé `service_role`, en local seulement.
- Changement de statut et recalcul du prix à partir du catalogue.
- Pour le sur-mesure : export du GLB d'aperçu vers un lien non listé, et compteur de retouches (2 incluses).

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
  "impression": { "minutes": 180, "filament_g": { "PLA": 60 }, "couleurs_ams": 1 },
  "dimensions_mm": [0, 0, 0],
  "medias": { "rendus": ["studio.webp", "chambre.webp"], "glb": "model.glb", "photos": [] },
  "compat_vehicules": [],
  "options": [],
  "droits_confirmes": { "le": "2026-11-29", "par": "hamza" },
  "publie": true
}
```

### 3.2 `content/settings.json` (hypothèses du business case)

| Paramètre | Valeur |
|---|---|
| Prix de l'imprimante | 11 500 DH, amortis sur 24 mois |
| Puissance moyenne | 0,15 kW à 1,4 DH/kWh |
| Maintenance | 1,5 DH par heure |
| Taux d'échec | 10 % |
| Main d'œuvre | 60 DH/h |
| Emballage | 8 DH |
| Transporteur | 35 DH, dont 20 DH facturés au client |
| Taux de refus | 25 % catalogue, 5 % personnalisé avec acompte |
| Impôt sur le chiffre d'affaires | 1 % |
| Acompte | 30 % |
| Filaments | PLA 200, PETG 200, ASA 220, TPU 280 DH/kg, avec les couleurs proposées (nom et hex) |

### 3.3 Supabase
- **`commandes`** : `id`, `cree_le`, `articles` (jsonb), `client` (nom, téléphone, ville, adresse), `total_affiche`, `statut`, `notes`.
- **`demandes`** : `id`, `cree_le`, `univers`, `description`, `vehicule` (jsonb), `cotes`, `envoi_piece`, `photos` (chemins), `consentement`, `statut`, `devis_dh`, `retouches_utilisees`.
- **Règles d'accès** : pour la clé anon, `INSERT` uniquement, pas de `SELECT`, `UPDATE` ni `DELETE`. Validation des longueurs et des formats par des contraintes SQL.
- **Bucket `demandes-photos`** : privé, insertion seule pour la clé anon, types et tailles limités.
- **Anti-abus** : jeton Turnstile vérifié par une Edge Function avant l'insertion. L'insertion passe donc par cette fonction et non directement par la table.

## 4. Formule du coût de revient

```
matière       = poids_g / 1000 × prix_kg(matériau) × (1 + taux_échec)
machine       = heures × (maintenance_h + kW × prix_kWh) × (1 + taux_échec)
main_d_oeuvre = minutes / 60 × taux_horaire
logistique    = étagère      : transport / (1 − refus_catalogue) − livraison_facturée
                personnalisé : transport / (1 − refus_perso)
                               + refus_perso / (1 − refus_perso) × (composants + matière + machine)
                               − livraison_facturée
impôt         = prix × taux_impôt
coût          = composants + matière + machine + main_d_oeuvre + emballage + logistique + impôt
```

Prix conseillé : le plus petit prix se terminant par 9 qui donne au moins 30 % de marge.

**Cas de test de référence** : le dragon articulé (60 g de PLA, 180 min d'impression, 10 min de main d'œuvre, sur étagère, prix 99 DH) doit donner un coût d'environ 64,5 DH et une marge d'environ 35 %.

## 5. Déploiement

- **POC** : `.github/workflows/deploy.yml` (build `next build` en export statique, puis `actions/deploy-pages`). Le `basePath` est fourni par une variable d'environnement.
- **[PROD]** Le même dossier `out/` est déployé chez l'hébergeur retenu, avec un domaine propre, et le paiement est activé.

## 6. Phasage

| Lot | Contenu |
|---|---|
| **0. Socle** | Next.js statique, Tailwind et shadcn, tokens des deux univers, déploiement sur Pages, schéma produit, 3 produits de démo par univers. |
| **1. Vitrines** | Accueil, univers, étagères des deux univers, fiche produit avec GLB, panier, demande de commande (Supabase et WhatsApp), confirmation, page « Comment ça marche ». |
| **2. Atelier v1** | Analyse du .gcode.3mf, calcul du prix, fiche rédigée par Claude, publication git. Photos téléversées à la main. |
| **3. Personnalisé** | Configurateur générique (lampe prénom d'abord), formulaire sur-mesure avec photos, traitement des demandes dans l'Atelier. |
| **4. Atelier v2** | Rendus Blender automatiques et export GLB. |
| **5. [PROD]** | Hébergement commercial, domaine, paiement à la livraison, acompte par lien de paiement, suivi de commande, notifications. |

## 7. Tests attendus (agent quality)

- **Unitaires** : formule de prix (cas de référence du § 4), analyse d'un .gcode.3mf de test versionné dans `atelier/tests/fixtures/`, validation du schéma produit.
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
