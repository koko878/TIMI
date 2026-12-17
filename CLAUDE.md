# TIMI (ThinkIt MakeIt) : marketplace d'objets imprimés en 3D (Maroc)

> Marque : **TIMI**, signature « ThinkIt MakeIt ». Dans le code du site, le nom est centralisé dans `lib/marque.ts`.
> **Phase actuelle : POC hébergé sur GitHub Pages.** Pas de vente réelle (voir « Contraintes du POC »).

## Le projet en bref

Site e-commerce marocain qui vend des objets imprimés en 3D et propose de la conception sur-mesure.

- **Deux univers**, avec deux vitrines visuellement distinctes :
  - **Enfants** (prioritaire) : mur de chaux, émaux zellige et cobalt.
  - **Auto & Moto** (en parallèle) : ardoise et bleu nuit, néon réservé aux états actifs.
- **Deux parcours dans chaque univers** :
  - **Sur étagère** : produits prêts, prix fixe, choix de couleur ou de matériau.
  - **Personnalisé** : partir d'un produit de l'étagère (prénom, couleurs, adaptation véhicule) ou partir de zéro (dessin, photos, cotes, puis devis).
- **Paiement cible** : paiement à la livraison. Le personnalisé exigera un acompte de 30 % et le solde sera payé à la livraison.
- **Production** : une Bambu Lab P2S Combo (AMS), avec un volume utile d'environ 25 cm de côté.

La spec complète est dans `docs/SPEC.md`. Les maquettes de référence sont dans `design/maquettes/`.

## Stack

| Couche | Choix |
|---|---|
| Site | **Next.js (App Router, TypeScript) en export statique** (`output: 'export'`) |
| UI | **Tailwind + shadcn/ui** dans `components/ui/`, la structure attendue par les composants 21st.dev |
| Visuels produits | **Photos détourées** sur un fond neutre commun, préparées en local par `atelier/photos/preparer.py` |
| Catalogue | **Fichiers dans le repo** : `content/products/*.json` et `public/products/<slug>/` (photos WebP) |
| Commandes et demandes | **Supabase**, appelé depuis le navigateur : tables et stockage en insertion seule, protégés par Cloudflare Turnstile |
| Back-office | **L'Atelier, des outils locaux** (voir plus bas). Ils ne sont jamais déployés. |
| Rédaction des fiches | **Claude**, à partir des photos, du nom, du prix et de l'univers envoyés par Hamza |
| Déploiement POC | **GitHub Actions vers GitHub Pages** à chaque push sur `main` |
| Déploiement production | Le même build statique chez un hébergeur qui autorise le commerce (Cloudflare Pages à vérifier), avec une passerelle de paiement |

## Contraintes du POC (GitHub Pages)

1. **Statique uniquement.** Pas de routes API, pas de middleware, pas de SSR ni d'ISR, `next/image` en mode `unoptimized`. Toute page dynamique passe par `generateStaticParams` à partir de `content/`.
2. **`basePath` et `assetPrefix`** sont configurés pour le sous-chemin du repo, via une variable d'environnement, pour pouvoir passer sur un domaine racine sans toucher au code.
3. **Aucune vente réelle sur GitHub Pages.** Ses conditions interdisent de l'utiliser pour faire tourner un commerce en ligne ou des transactions. Le POC sert à la démo et à une bêta fermée. Les commandes y sont des **demandes**, confirmées par téléphone ou WhatsApp, sans paiement.
4. **Aucune donnée sensible sur le site.** Pas de paiement par carte, pas de mot de passe client. L'acompte (en production) passera par un lien de paiement hébergé chez le prestataire.
5. **Portabilité.** Rien ne doit dépendre de GitHub Pages : la migration vers l'hébergement de production ne change que la cible de déploiement.

## L'Atelier (publication d'un produit)

Objectif : passer de quelques photos à un produit en ligne en moins de 5 minutes.

- **Entrée** : Hamza envoie à Claude les photos du produit, avec son **nom**, son **prix** (fixé à la main) et son **univers**.
- **Photos** : Claude les prépare avec `atelier/photos/preparer.py` (détourage, cadrage identique, ombre douce, fond neutre commun). L'objet n'est jamais retouché (règle 2).
- **Publication** : Claude rédige la fiche, la fait relire, puis écrit `content/products/<slug>.json` et `public/products/<slug>/*`, fait le commit et le push. La GitHub Action redéploie le site.
- **Cuisine interne** : le repo est public. Aucun coût, temps d'impression, poids de filament, fichier d'impression ou modèle 3D n'y entre. Les documents privés restent hors du repo (`atelier/prive/` est ignoré par git).
- **Maquette de référence** : `design/maquettes/AdminNouveauProduit.dc.html` (pour l'écran ; son flux à partir du `.gcode.3mf` est abandonné).

## Organisation des agents

L'agent principal orchestre quatre sous-agents :

| Agent | Périmètre |
|---|---|
| **frontend** | Pages Next.js, composants React, intégration des maquettes et des composants 21st.dev. Charge obligatoirement les skills `impeccable` (directeur artistique) et `ui-ux-pro-max` (designer). |
| **backend** | Schéma Supabase et règles d'accès, outils locaux de l'Atelier (préparation des photos, publication git). |
| **devsecops** | GitHub Actions, configuration de Pages, secrets, règles Supabase en insertion seule, Turnstile, sécurité des uploads. |
| **quality** | Tests unitaires (schémas du catalogue et des réglages, panier), tests e2e Playwright, accessibilité, performance mobile. |

## Direction artistique (consigne d'Hamza)

L'application doit être au plus haut niveau de qualité de design : elle représente ce que TIMI sait faire.

- **Impeccable** (`.claude/skills/impeccable`) est le **directeur artistique** : toute création, refonte, critique, audit ou finition d'interface passe par lui (`/impeccable …`), en suivant ses références (`craft-floor`, `new-work`, `polish`, `audit`).
- **UI UX Pro Max** (`.claude/skills/ui-ux-pro-max`) est le **designer** : il fournit les recommandations concrètes (styles, palettes, typographie, règles UX, stack Next.js et Tailwind).
- Le contexte produit est dans `PRODUCT.md` et le système visuel dans `DESIGN.md`. Les deux font autorité pour tout travail d'interface.
- Rien n'est livré sans vérification visuelle du rendu (mobile et desktop) et sans passage du détecteur d'Impeccable.
- L'agent frontend charge ces deux skills avant toute modification d'interface.

## Règles non négociables

1. **Mobile d'abord, réseau moyen.** Les photos sont servies en WebP à la bonne taille (vignettes légères, grande photo seulement sur la fiche). Viser un LCP inférieur à 2,5 s en 4G et un Lighthouse mobile d'au moins 85.
2. **Photos fidèles.** L'objet est toujours la vraie photo du produit, dans la bonne couleur. On ne génère ni ne retouche l'objet, seulement le fond.
3. **Aucune pièce de sécurité** côté auto/moto : freinage, commandes, ceintures, zones d'airbag, fixations de rétroviseurs, plaques.
4. **Propriété intellectuelle.** Pas de personnages sous licence, pas de logos de marques. Aucune publication sans la confirmation « J'ai le droit de vendre ce modèle ».
5. **Jouets enfants.** Pas de petites pièces pour les moins de 3 ans, PLA uniquement. La conformité réglementaire est à valider avant la vente.
6. **Données personnelles.** Respecter la loi 09-08 (CNDP). Collecte minimale, et suppression des photos clients après traitement sauf accord.
7. **Uploads clients.** Bucket Supabase en insertion seule : types autorisés jpg, png et webp, 10 Mo maximum par fichier, 5 fichiers maximum, Turnstile obligatoire, aucune lecture publique.
8. **Ne jamais faire confiance aux prix envoyés par le navigateur.** L'Atelier ou l'admin recalcule toujours le prix à partir du catalogue avant de confirmer une commande.
9. **Secrets.** La clé Supabase publique (anon) est la seule clé présente dans le front. La clé `service_role` reste dans le `.env` local, qui est dans `.gitignore`.
10. **Tout le texte du site est en français, au vouvoiement**, et tous les montants sont en dirhams (DH). Les maquettes tutoient : reformuler leur texte.

## Arborescence cible

```
app/                     pages Next.js
components/ui/           shadcn et composants 21st.dev adaptés
components/timi/         composants métier (Etagere, FicheProduit, Configurateur…)
content/products/        un JSON par produit
content/settings.json    réglages publics (livraison facturée, acompte, couleurs)
public/products/<slug>/  photos détourées (WebP)
atelier/photos/          préparation locale des photos (détourage, fond neutre)
atelier/prive/           documents privés, ignorés par git
supabase/                migrations SQL et règles d'accès
design/maquettes/        maquettes de référence (.dc.html)
docs/                    SPEC.md
.github/workflows/       déploiement sur GitHub Pages
```

## Maquettes de référence (`design/maquettes/`)

Les fichiers `.dc.html` viennent d'un canvas de design. Ils ne s'exécutent pas tels quels, mais leur markup, leurs couleurs, leurs textes et la logique de leurs scripts (`renderVals`) sont la référence visuelle et fonctionnelle.

| Fichier | Écran |
|---|---|
| `Main` | Accueil : choix de l'univers |
| `Enfants`, `Moto` | Choix étagère ou personnalisé |
| `EnfantsEtagere`, `MotoEtagere` | Catalogue en étagères, filtres, fiche en surimpression |
| `EnfantsPerso`, `MotoPerso` | Partir d'un produit ou partir de zéro |
| `LampeConfig` | Configurateur lampe prénom avec aperçu en direct |
| `Confirmation` | Confirmation de commande (acompte et solde) |
| `CommentCaMarche` | L'atelier en 5 postes, modes étagère et sur-mesure |
| `AdminNouveauProduit` | L'Atelier : de la photo à la fiche publiée |

**Système visuel :** les maquettes `.dc.html` gardent leur logique et leurs écrans, mais pas leur style. Le site a adopté la direction « mâalem numérique », choisie par Hamza. **`DESIGN.md` fait autorité** (tokens dans `.impeccable/design.json`). En bref :
- Enfants : mur de chaux `#EAE3D6`, encre `#1A1915` (texte et traits seulement), émaux zellige `#0E5A47` et cobalt `#1D3FA6`, safran `#E3A21A` réservé à l'action.
- Auto & Moto : mur d'ardoise, émail bleu nuit `#1B2F45`, métal ; le néon `#C6FF3D` ne marque qu'un état actif. **Pas de grande surface noire** (consigne d'Hamza).
- Polices : Familjen Grotesk (titres), Hanken Grotesk (texte) ; Baloo 2 et Pacifico restent réservées aux styles de lettres du configurateur.
- Formes : l'arche dans son alfiz, les alvéoles khatam, et les fines stries qui rappellent les couches d'impression.

## Composants 21st.dev à intégrer (adaptés)

- **Product Shelf** : les étagères des deux univers, avec les photos détourées des produits.
- **Robot Hero** : la mascotte de l'univers Enfants.
- **Color Picker** : le configurateur, limité aux couleurs de filament en stock (`content/settings.json`).
- **Works Wheel** : la galerie « Nos créations sur-mesure ».
- **Spatial Product Showcase** : l'avant/après du sur-mesure.
- **Agentic Factory 3D** : l'inspiration de « Comment ça marche ». La version CSS des maquettes suffit pour le POC.
- **Receipt** : la confirmation de demande ou de commande.

Vérifier la licence de chaque composant et conserver les mentions d'auteur demandées.
