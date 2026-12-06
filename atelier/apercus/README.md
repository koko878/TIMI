# Aperçus 3D procéduraux

**Ce ne sont pas des rendus des produits.** Ce sont des modèles three.js construits à la main
(`objets3d.js`), qui donnent une idée de l'objet en attendant les vrais fichiers de l'Atelier
(rendus Blender et GLB tirés du `.gcode.3mf`). Leur forme, leurs proportions et leurs détails
sont des approximations.

## Règle d'affichage (CLAUDE.md, règle 2)

Tant qu'un produit n'a pas de rendu Blender, le site affiche la mention
**« Aperçu 3D, rendu final à venir »** à côté de l'image ou du visualiseur.

Un produit est considéré comme « en aperçu » quand `medias.rendus` ne contient que des fichiers
`apercu*` (et `medias.glb` vaut `modele.glb` produit ici). L'Atelier remplacera ces fichiers par
ses propres rendus en publiant le produit.

## Provenance

| Champ | Valeur |
|---|---|
| Origine | aperçu procédural three.js généré par `atelier/apercus/generer.mjs`, pas un rendu du fichier d'impression |
| Où elle est écrite | XMP `dc:description` dans chaque WebP, sidecar `<fichier>.webp.json` (format `impeccable embed-prompt`), `extras.provenance` du nœud racine du GLB |
| Vérification | `.claude/skills/impeccable/scripts/impeccable embed-prompt --scan public/products` |

## Générer

```bash
npm run apercus                    # les 6 produits
npm run apercus -- dragon-articule # un seul
```

Le script ouvre `rendu.html` dans Chromium (Playwright, WebGL logiciel SwiftShader), puis pour
chaque `content/products/<slug>.json` :

- `public/products/<slug>/modele.glb` : échelle réelle en mètres (la plus grande dimension du
  modèle = la plus grande valeur de `dimensions_mm`), posé sur y = 0, centré. Une maille par
  matériau ; le filament porte `extras.imprime = true` (à recolorer), les composants non imprimés
  (joint, vis, insert laiton) `imprime = false` (à ne pas recolorer). Le décor (tube de guidon)
  n'est pas exporté. Cible < 300 Ko.
- `apercu.webp` (1200 px) et `apercu-600.webp` (600 px), fond transparent, ombre de contact,
  trois-quarts face en légère plongée. Cibles < 120 Ko et < 45 Ko.
- `apercu-<couleur>-600.webp` : la vignette du panier, de la demande et du reçu, dans chaque
  couleur proposée par le produit (même cadrage, cible < 36 Ko), listée dans `medias.vignettes`
  (slug de couleur → fichier). Sans vignette dans la couleur choisie, le site montre une pastille
  du filament, jamais l'objet d'une autre couleur. `npm run apercus -- --vignettes` ne refait
  qu'elles.
- `medias.rendus = ["apercu.webp", "apercu-600.webp"]`, `medias.glb = "modele.glb"`.
  L'ancien `apercu.svg` reste sur le disque mais sort de la liste.

## Choix assumés

- **Couleur** : la première couleur du JSON (table `content/settings.json`). Pour l'univers
  Auto & Moto, la première couleur **non noire** proposée (consigne d'Hamza, « pas trop de noir ») :
  gris acier pour le support guidon, le boîtier et les clips. La liste `couleurs` n'est pas modifiée.
- **Une seule couleur par objet** (`couleurs_ams = 1`) : les creux (yeux, fente, bouche) sont des
  ombres dans la même teinte, pas une seconde couleur de filament.
- **Lignes de couches** : 0,2 mm réels, mais exagérées sur les images fixes quand elles feraient
  moins de 4 px à 1200 px (environ ×4 à ×8 selon la taille de l'objet), sinon elles disparaissent.
  Le GLB n'a pas de lignes : le visualiseur les ajoute avec `lib/couches3d.ts`.
- **Clips de carénage** : `dimensions_mm` décrit un clip ; l'aperçu montre 5 clips (sur 10) en
  tas, chacun à l'échelle réelle, donc la boîte du GLB dépasse 25 mm.
- Le tube de guidon de l'image du support est du décor (Ø 22 mm), absent du GLB.
