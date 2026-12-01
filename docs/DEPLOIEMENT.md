# Déploiement

Le site est un **export statique Next.js** (`output: 'export'`) : `npm run build` produit le dossier `out/`, servi tel quel par n'importe quel hébergeur de fichiers statiques. Rien ne dépend de GitHub Pages.

## Workflows

| Fichier | Déclencheur | Rôle |
|---|---|---|
| `.github/workflows/ci.yml` | pull requests, pushs hors `main` | `npm ci`, lint, `next typegen` + `tsc --noEmit`, tests, build sous `/TIMI` **en mode démo**, vérification de `out/`, tests e2e Playwright (Chromium) sur `out/` ; rapport Playwright en artefact `rapport-playwright` (7 jours) en cas d'échec |
| `.github/workflows/deploy.yml` | push sur `main`, lancement manuel | lint, tests, build avec les variables de dépôt Supabase et Turnstile, vérifications de `out/` (pas de `/atelier`, pas de clé secrète, pas de Supabase sans Turnstile), `out/.nojekyll`, envoi de l'artefact puis déploiement sur Pages |
| `.github/dependabot.yml` | hebdomadaire (lundi) | mises à jour groupées npm et GitHub Actions |

Aucun secret GitHub n'est nécessaire, ni au lot 0 ni au lot 1. Les actions officielles sont épinglées sur leur version majeure (`checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`, `upload-artifact@v6`) ; Dependabot propose les montées de version.

## Mise en route sur GitHub Pages (une seule fois)

1. **Settings → Pages → Build and deployment → Source : « GitHub Actions »**. Sans ce réglage, le job `deploy` échoue.
2. **Settings → Environments → `github-pages`** (créé au premier déploiement) : vérifier que la règle de branche autorise `main` uniquement.
3. **Settings → Actions → General → Workflow permissions** : laisser « Read repository contents » (les workflows déclarent eux-mêmes les droits dont ils ont besoin).
4. Pousser sur `main` (ou lancer « Déploiement Pages » depuis l'onglet Actions). Le site est servi sur `https://koko878.github.io/TIMI/`.

## Sous-chemin (`basePath`) et variable `BASE_PATH`

`next.config.ts` lit `NEXT_PUBLIC_BASE_PATH` pour `basePath` et `assetPrefix`. En CI, `deploy.yml` le calcule ainsi :

| Variable de dépôt `BASE_PATH` (Settings → Secrets and variables → Actions → Variables) | Sous-chemin utilisé |
|---|---|
| non définie, ou vide | celui renvoyé par `actions/configure-pages` (`/TIMI` aujourd'hui, vide avec un domaine personnalisé) |
| `/` | aucun (domaine racine) |
| `/autre` | `/autre` |

**Pourquoi `/` et pas une valeur vide pour « domaine racine » ?** Dans les expressions GitHub Actions, une variable non définie et une variable vide valent toutes deux `''` : impossible de les distinguer. La valeur vide signifie donc « automatique », et `/` force la racine. La valeur est normalisée (pas de `/` final) et validée (`/segment[/segment…]`, caractères `A-Z a-z 0-9 . _ ~ -`).

En local : `NEXT_PUBLIC_BASE_PATH=/TIMI npm run build` reproduit le build Pages ; sans la variable, le build vise la racine.

## Variables publiques du lot 1 (Supabase et Turnstile)

À déclarer dans **Settings → Secrets and variables → Actions → onglet « Variables »** (pas « Secrets ») :

| Variable de dépôt | Valeur |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé `anon` (ou `sb_publishable_…`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | clé de site Turnstile |

Ces valeurs sont **publiques par nature** : Next.js les copie dans le JavaScript servi à chaque visiteur. Les déclarer en secrets ne les cacherait pas ; la protection repose sur la RLS sans policy, l'Edge Function et Turnstile (voir `docs/SECURITE.md`).

- Seul `deploy.yml` les lit. La CI construit en **mode démo** (sans ces variables) : le code d'une PR n'écrit jamais dans la base de production et les tests e2e ne dépendent ni du réseau ni de Cloudflare.
- Sans ces variables, le site déployé reste en mode démo (demande par WhatsApp). C'est l'état par défaut.
- `deploy.yml` échoue si `NEXT_PUBLIC_SUPABASE_URL` est défini sans `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
- Les secrets de l'Edge Function (`TURNSTILE_SECRET`, `ALLOWED_ORIGINS`) se posent avec `supabase secrets set` ; `SUPABASE_SERVICE_ROLE_KEY` est fournie à la fonction par Supabase. Aucun de ces secrets ne va dans GitHub.

Procédure complète d'activation : `docs/SECURITE.md`, « Checklist d'activation ».

## Tests e2e en CI

Après le build, `ci.yml` installe Chromium (`npx playwright install --with-deps chromium`) puis lance `npm run e2e` avec `NEXT_PUBLIC_BASE_PATH=/TIMI`. `playwright.config.ts` sert `out/` sous `/TIMI`. En cas d'échec, `playwright-report/` et `test-results/` sont publiés en artefact `rapport-playwright` (onglet Actions → l'exécution → Artifacts).

## Migration vers un domaine racine ou Cloudflare Pages

Le même dossier `out/` se déploie partout ; seule la cible change.

- **Domaine personnalisé sur GitHub Pages** : le configurer dans Settings → Pages. `configure-pages` renverra alors un sous-chemin vide ; sinon, définir `BASE_PATH=/`.
- **Cloudflare Pages (ou autre hébergeur commercial)** : commande de build `npm run build`, dossier de sortie `out`, Node 22, `NEXT_PUBLIC_BASE_PATH` non définie. Les variables publiques (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) se déclarent dans l'interface de l'hébergeur. Ajouter le nouveau domaine à `ALLOWED_ORIGINS` (Edge Function) et aux domaines du widget Turnstile, et poser les en-têtes de sécurité (CSP, HSTS… voir `docs/SECURITE.md`). Désactiver ensuite `deploy.yml` (ou remplacer son job `deploy`).
- Vérifier, avant la production, que les conditions de l'hébergeur autorisent le commerce en ligne.

## Rappel : aucune vente réelle sur GitHub Pages

Les conditions d'utilisation de GitHub Pages interdisent de l'utiliser pour faire tourner un commerce en ligne ou traiter des transactions. Le POC sert à la démo et à une bêta fermée : les commandes y sont des **demandes**, confirmées par téléphone ou WhatsApp, **sans paiement**. Le paiement (acompte par lien de paiement hébergé chez le prestataire) n'arrive qu'en production, chez un autre hébergeur.

## Checklist sécurité (lots 0 et 1)

- [ ] Pages en source « GitHub Actions », environnement `github-pages` limité à `main`.
- [ ] Workflows : `contents: read` par défaut ; `pages: write` et `id-token: write` seulement sur le job `deploy`.
- [ ] Pas de `pull_request_target` ; aucune expression `${{ github.event.* }}` interpolée dans un `run:` (les valeurs passent par `env:`).
- [ ] `actions/checkout` avec `persist-credentials: false`.
- [ ] Aucun secret dans les workflows. Seules des valeurs **publiques** (`NEXT_PUBLIC_*` : URL Supabase, clé anon, clé de site Turnstile) sont fournies au build, en variables de dépôt, par `deploy.yml` uniquement.
- [ ] `ANTHROPIC_API_KEY` et `SUPABASE_SERVICE_ROLE_KEY` uniquement dans `atelier/.env` (local, ignoré par git), jamais en secret GitHub ni dans le front.
- [ ] `.gitignore` ignore `.env` et `.env.*` sauf `.env.example`.
- [ ] La route `/atelier` est absente de `out/` (vérifier après build : `test ! -e out/atelier`).
- [ ] Dependabot actif ; activer aussi Settings → Code security → Dependabot alerts et Secret scanning (push protection).
- [ ] Protection de branche sur `main` : PR obligatoire et CI verte avant fusion.
- [ ] Lot 1 : suivre la « Checklist d'activation » de `docs/SECURITE.md` avant de définir `NEXT_PUBLIC_SUPABASE_URL`.
