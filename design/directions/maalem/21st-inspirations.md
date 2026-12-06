# Composants 21st.dev retenus par Hamza (6 décembre 2026)

Hamza a partagé cinq composants 21st.dev qui l'attirent. Ils s'intègrent dans `components/ui/`, **adaptés au monde « mâalem numérique »**. On garde leur mécanique et leur énergie, pas leurs habits.

Règles d'adaptation communes :
- pas de fond noir ni de néon : consigne d'Hamza « pas trop de noir » ;
- pas d'images stock : on utilise nos rendus produits ;
- textes en français, au vouvoiement ;
- aucun chiffre inventé (batterie, latence, pourcentages…) ;
- `prefers-reduced-motion` respecté ;
- aucun script chargé depuis un CDN au moment de l'exécution : tout passe par npm, pour que l'export statique soit autonome ;
- three.js est déjà présent ; gsap (licence standard sans frais), `motion` (ex-framer-motion) et `threejs-components` (ISC) sont à installer au besoin ;
- conserver en tête de fichier la mention d'origine : « Adapté de <nom> (21st.dev) ».

| Composant 21st | Mécanique qui plaît | Adaptation TIMI | Où |
|---|---|---|---|
| **Spatial Product Showcase** (`spatial-product-showcase`) | Bascule « îlot » entre deux produits : l'objet entre en ressort, avec rotation et flou qui se dissipe ; le panneau de détails arrive en cascade ; l'indicateur actif glisse (`layoutId`) ; la mise en page se miroite gauche/droite. | Bascule **Enfants ↔ Auto & Moto** (ou **dessin ↔ objet** pour l'avant/après du sur-mesure). La niche change d'objet et d'émail ; les détails sont vrais (nom, prix, matière, couleurs de filament). Pas de jauges inventées. | Accueil (porte des univers) ou section sur-mesure (avant/après). |
| **Ultra Quality Showcase Grid** (`ultra-quality-showcase-grid`) | Mosaïque (bento) avec une grande pièce sur 2 × 2 ; apparition en cascade avec une légère bascule en 3D (rotateX) ; léger agrandissement au survol. | Mosaïque d'**alvéoles** : une grande niche avec l'objet phare et des alvéoles plus petites, avec de vrais objets et de vrais prix. Pas de grille de cartes identiques ni d'image stock avec dégradé noir. | Aperçu de l'étagère (accueil), pages univers. |
| **Lumina Interactive List** (`lumina-interactive-list`) | Transition WebGL en **bulle de verre** (révélation circulaire avec réfraction et aberration chromatique), titre animé lettre par lettre, navigation à fines lignes de progression, défilement automatique. | Transition entre objets de la niche : une bulle d'émail ou de verre révèle l'objet suivant. Le titre de l'objet s'anime lettre par lettre, et une navigation à lignes de progression (couches) avance seule et s'arrête au survol ou au focus. three.js est déjà présent : on écrit le shader dans notre code, sans three r128 ni gsap chargés par CDN. | Niche de l'accueil (défilement automatique des objets). |
| **Neon Flow** (`neon-flow`, `threejs-components` tubes cursor) | Des tubes lumineux suivent le curseur ; un clic change leurs couleurs. | **Filament qui suit le curseur** : des tubes aux couleurs des filaments en stock (`content/settings.json`) sur fond chaux ou émail, sans néon ni fond noir. Un clic change de bobine. Seulement sur ordinateur, avec un pointeur fin ; rien sur mobile ni si `prefers-reduced-motion` ; chargé en différé. | Section « Décrivez votre idée » ou 404. |
| **Animated Blobs** (`blobs`) | Formes organiques superposées en rotation lente, fondues (`mix-blend`), avec un mot géant au centre. | Les **couleurs d'émail en fusion** (vert, cobalt, safran) derrière un mot géant : « Idée ». Sur fond clair, utiliser `multiply` plutôt que `screen`. Usage unique, discret. | Ouverture de la section sur-mesure, ou 404. |

Vérifier la licence de chaque composant sur 21st.dev avant mise en production, et conserver les mentions d'auteur demandées (CLAUDE.md).
