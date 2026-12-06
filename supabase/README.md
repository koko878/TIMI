# Supabase (commandes et demandes)

Le site est statique : il n'écrit jamais directement dans la base. Une demande de
commande part du navigateur vers l'Edge Function `creer-commande`, qui vérifie le
jeton Cloudflare Turnstile, valide la demande puis l'insère avec la clé
`service_role`. Les tables n'ont **aucune policy** pour `anon` ni `authenticated` :
pas de lecture, pas de modification, pas d'insertion directe.

Tant que `NEXT_PUBLIC_SUPABASE_URL` n'est pas défini, le site fonctionne en mode
démo : `envoyerDemande` ne fait aucun appel réseau et la commande ne part que par
WhatsApp.

```
supabase/
  migrations/0001_commandes_demandes.sql   tables commandes et demandes, RLS, bucket demandes-photos
  functions/creer-commande/index.ts        Edge Function (Deno) : Turnstile, validation, insertion
```

## 1. Créer le projet

1. Créer un projet sur <https://supabase.com/dashboard> (région la plus proche du
   Maroc, par exemple Europe de l'Ouest).
2. Installer la CLI Supabase (`npm i -g supabase` ou `brew install supabase/tap/supabase`),
   puis, à la racine du repo :

   ```bash
   supabase login
   supabase init            # crée supabase/config.toml si absent (à versionner)
   supabase link --project-ref <ref-du-projet>
   ```

## 2. Appliquer la migration

```bash
supabase db push
```

Sans la CLI : copier le contenu de `migrations/0001_commandes_demandes.sql` dans
l'éditeur SQL du tableau de bord et l'exécuter.

Vérifications après coup (tableau de bord) :
- *Table Editor* : `commandes` et `demandes` affichent « RLS enabled » et aucune policy.
- *Storage* : le bucket `demandes-photos` est privé, limité à 10 Mo, types
  `image/jpeg`, `image/png`, `image/webp`, sans policy.

## 3. Créer le widget Turnstile

Sur le tableau de bord Cloudflare, *Turnstile* → *Add widget* :
- Domaines : **uniquement** celui du site publié (par exemple `<compte>.github.io`,
  puis le domaine de production). Pas de `localhost` sur le widget de production.
- Mode : *Managed*.
- On obtient une **clé de site** (publique) et une **clé secrète**.
- Le formulaire de commande déclare l'action `commande` (`data-action`) : la
  fonction refuse un jeton portant une autre action.

**Développement local** : ne pas réutiliser la configuration de production. Utiliser
un projet Supabase de développement (ou `supabase start` en local) avec son propre
widget Turnstile pour `localhost`, ou les clés de test de Cloudflare (la clé secrète
de test « toujours valide » renvoie le hostname `example.com` : le mettre dans
`TURNSTILE_HOSTNAMES` de ce seul environnement). Le plus simple reste de laisser
`NEXT_PUBLIC_SUPABASE_URL` vide en local : le site passe en mode démo.

## 4. Déployer la fonction

```bash
supabase secrets set \
  TURNSTILE_SECRET=<clé secrète Turnstile> \
  TURNSTILE_HOSTNAMES="<compte>.github.io" \
  ALLOWED_ORIGINS="https://<compte>.github.io"

supabase functions deploy creer-commande
```

- `ALLOWED_ORIGINS` : origines exactes (schéma + hôte + port, **sans chemin**),
  séparées par des virgules. Pour GitHub Pages, l'origine est
  `https://<compte>.github.io`, même si le site est servi sous `/TIMI`.
  Ajouter le domaine de production le moment venu.
- `TURNSTILE_HOSTNAMES` : noms d'hôte (sans schéma) sur lesquels le widget a pu
  être résolu, séparés par des virgules. La fonction compare le `hostname` renvoyé
  par Cloudflare à cette liste. **Vide = toutes les demandes refusées.**
- `TURNSTILE_SECRET` absent = toutes les demandes refusées.
- `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` sont fournis automatiquement aux
  Edge Functions : ne pas les définir.
- **Vérification du JWT** : elle reste active (comportement par défaut, pas de
  `verify_jwt = false` dans `config.toml`). Le site envoie la clé `anon` (un JWT) en
  `apikey` et en `Authorization: Bearer`. Cas des nouvelles clés « publishable »
  (`sb_publishable_…`) : elles ne sont pas des JWT et la passerelle les refuse
  quand la vérification est active. Tant que le projet expose encore la clé `anon`
  historique, utiliser celle-ci dans `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Désactiver
  la vérification (`--no-verify-jwt`) seulement si la clé historique disparaît :
  la fonction reste alors protégée par l'origine, Turnstile et la validation.

Test rapide (doit répondre 403, jeton invalide) :

```bash
curl -i -X POST "https://<ref>.supabase.co/functions/v1/creer-commande" \
  -H "Origin: https://<compte>.github.io" -H "Content-Type: application/json" \
  -H "apikey: <anon>" -H "Authorization: Bearer <anon>" \
  -d '{"demande":{},"turnstileToken":"x"}'
```

## 5. Variables : où mettre quoi

| Variable | Où | Publique ? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` du site et variables du workflow de build (GitHub *Variables*) | Oui |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | idem | Oui (aucun droit sur les tables) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | idem | Oui |
| `TURNSTILE_SECRET` | `supabase secrets set` (secret de la fonction) | **Non** |
| `ALLOWED_ORIGINS` | `supabase secrets set` | Non sensible, mais côté fonction |
| `TURNSTILE_HOSTNAMES` | `supabase secrets set` | Non sensible, mais côté fonction |
| `SUPABASE_SERVICE_ROLE_KEY` | Fourni à la fonction par Supabase ; pour l'Atelier, dans `atelier/.env` (local, ignoré par git) | **Non, jamais dans le site ni dans GitHub** |

Toute variable `NEXT_PUBLIC_*` est copiée dans le JavaScript publié : n'y mettre
que les trois valeurs publiques ci-dessus.

## Règles à respecter

- Conservation des données (loi 09-08) : durée à fixer avant la bêta et purge à
  planifier (voir l'en-tête de la migration). `commandes.consentement_le` horodate
  le consentement.
- Le total stocké (`total_affiche`) est **indicatif**. L'Atelier recalcule le prix
  à partir du catalogue avant de confirmer une commande (CLAUDE.md, règle 8).
- Le schéma de validation de la fonction est une **copie** de celui de
  `lib/panier.ts` et `lib/commande.ts` (la fonction ne dépend pas du code Next) :
  modifier les deux ensemble, ainsi que les contraintes SQL.
- Photos des demandes sur-mesure (lot 3) : envoi par une Edge Function dédiée,
  jamais de lecture publique, suppression après traitement sauf accord (loi 09-08).
