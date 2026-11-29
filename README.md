# TIMI

## Déploiement

Export statique Next.js (`npm run build` → `out/`), déployé sur GitHub Pages par `.github/workflows/deploy.yml` à chaque push sur `main`. La CI (`.github/workflows/ci.yml`) vérifie lint, types, tests et build sur chaque pull request.

Avant le premier déploiement : **Settings → Pages → Source : « GitHub Actions »**. Sous-chemin, domaine racine, migration et checklist sécurité : voir [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md).

> Aucune vente réelle sur GitHub Pages : le POC ne prend que des demandes, sans paiement.
