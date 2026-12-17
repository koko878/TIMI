# Sécurité

Ce document couvre le **lot 1** : le site statique (GitHub Pages) qui envoie des demandes de commande à Supabase. Il complète `docs/DEPLOIEMENT.md` et les règles 6 à 9 de `CLAUDE.md`.

## Architecture et frontières de confiance

```
Navigateur (site statique, NON fiable)
   │  POST /functions/v1/creer-commande   { demande, turnstileToken }
   │  en-têtes : apikey + Authorization Bearer <clé anon>
   ▼
Edge Function creer-commande (Supabase, fiable)
   │  1. CORS : origine dans ALLOWED_ORIGINS
   │  2. taille du corps bornée, JSON validé (mêmes règles que lib/commande.ts)
   │  3. jeton Turnstile vérifié auprès de Cloudflare (TURNSTILE_SECRET)
   │  4. insertion avec service_role
   ▼
Postgres : tables commandes / demandes
   RLS active, AUCUNE policy pour anon ou authenticated, contraintes CHECK
   ▲
   │  lecture, traitement, recalcul du prix (service_role, en local)
L'Atelier (PC d'Hamza, jamais déployé)
```

Ce qui est public et peut l'être : le code du site, l'URL Supabase, la clé `anon`, la clé de site Turnstile. Ce qui ne doit jamais quitter son emplacement : `TURNSTILE_SECRET` et `ALLOWED_ORIGINS` (secrets de l'Edge Function), `SUPABASE_SERVICE_ROLE_KEY` (fournie par Supabase à la fonction, et dans `atelier/.env`), `ANTHROPIC_API_KEY` (dans `atelier/.env`).

### Pourquoi des variables GitHub et pas des secrets

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` et `NEXT_PUBLIC_TURNSTILE_SITE_KEY` sont copiées par Next.js dans le JavaScript envoyé à chaque visiteur : n'importe qui peut les lire dans l'onglet Réseau. Les ranger en « secrets » GitHub ne les protégerait pas et donnerait une fausse impression de confidentialité, tout en les masquant dans les journaux (ce qui gêne le diagnostic). On les déclare donc en **variables de dépôt** (`vars.*`). La sécurité ne repose pas sur leur confidentialité mais sur la RLS sans policy, l'Edge Function et Turnstile.

Corollaire : un secret ne doit **jamais** porter le préfixe `NEXT_PUBLIC_`, ni être ajouté aux variables ou secrets GitHub utilisés par le build. `deploy.yml` vérifie qu'aucune clé `service_role` / `sb_secret_…` ne se retrouve dans `out/`.

## Modèle de menace du lot 1

| Menace | Impact | Parades | Reste à faire |
|---|---|---|---|
| **Spam de demandes** (robot qui remplit la table, numéros de tiers harcelés par WhatsApp) | Base polluée, temps perdu, données de tiers | Turnstile obligatoire et vérifié côté serveur (jeton à usage unique, 300 s) ; insertion uniquement par l'Edge Function ; tailles bornées par la fonction et par des `CHECK` SQL ; `deploy.yml` refuse de publier Supabase sans Turnstile | Limite de débit par IP dans la fonction si le volume le justifie ; alerte sur un pic d'insertions |
| **Accès direct à la base avec la clé anon** | Lecture des données clients, modification de commandes | RLS active, **aucune policy** pour `anon` ni `authenticated`, `revoke all` sur les tables ; bucket `demandes-photos` privé sans policy | Vérifier dans le tableau de bord (Security Advisor) après chaque migration |
| **Injection** (SQL, HTML, formules) | Exécution de code, XSS dans l'Atelier, export CSV piégé | Insertion par le client Supabase (requêtes paramétrées) ; validation Zod stricte côté fonction ; React échappe le texte côté site | L'Atelier doit afficher les champs clients en texte (jamais `innerHTML` / `dangerouslySetInnerHTML`) et neutraliser `= + - @` en tête de cellule lors d'un export CSV |
| **Prix falsifiés côté navigateur** | Commande confirmée à un prix inventé | `total_affiche` et `prix_unitaire_dh` sont **indicatifs** et documentés comme tels ; aucune vente ni paiement sur le POC ; règle 8 : l'Atelier recalcule le prix à partir de `content/products/*.json` avant toute confirmation | Afficher dans l'Atelier l'écart entre total affiché et total recalculé, et bloquer la confirmation tant qu'il n'est pas résolu |
| **Données personnelles (loi 09-08, CNDP)** | Fuite de nom, téléphone, adresse | Collecte minimale (nom, téléphone, ville, adresse) ; consentement explicite obligatoire (`consentement: true` validé) ; aucune lecture publique ; données lues uniquement en local ; pas de mot de passe ni de carte | Mention d'information sur le formulaire (finalité, durée, droit d'accès et de rectification, contact) ; durée de conservation définie et purge ; déclaration CNDP avant la bêta ouverte |
| **Abus de CORS / appel depuis un autre site** | Spam relayé par des sites tiers | `ALLOWED_ORIGINS` (origine exacte, sans chemin) ; Turnstile lie le jeton au domaine déclaré chez Cloudflare | Ajouter le domaine de production aux deux listes lors de la migration |
| **Fuite d'informations par les erreurs** | Révèle schéma, versions, secrets | La fonction renvoie des messages génériques en français ; le détail reste dans les journaux Supabase | — |
| **Chaîne d'approvisionnement CI** | Code malveillant publié sur Pages | `contents: read` par défaut, `pages: write` + `id-token: write` sur le seul job `deploy` ; pas de `pull_request_target` ; aucune expression interpolée dans `run:` ; `persist-credentials: false` ; Dependabot ; la CI tourne en mode démo, sans variable ni secret | Épingler les actions par SHA avant la production |
| **Scripts tiers** | Le script Turnstile s'exécute avec les droits de la page | Seul script tiers : `challenges.cloudflare.com`, chargé uniquement sur le formulaire et seulement si la clé de site est définie | CSP en production (ci-dessous) |

### Absence d'en-têtes de sécurité sur GitHub Pages

GitHub Pages ne permet pas de définir d'en-têtes HTTP : **pas de Content-Security-Policy, pas de `X-Frame-Options` / `frame-ancestors`, pas de `Permissions-Policy`**. Une balise `<meta http-equiv="Content-Security-Policy">` resterait partielle (pas de `frame-ancestors`, pas de rapports) et l'export Next.js utilise des scripts en ligne qui imposeraient `'unsafe-inline'` : on ne l'ajoute pas au POC. Le risque est accepté parce que le POC ne traite ni paiement ni compte client et n'affiche aucun contenu fourni par des tiers.

**En production** (Cloudflare Pages ou équivalent), fichier `_headers` :

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://<ref>.supabase.co; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
```

Remplacer `'unsafe-inline'` dans `script-src` par des empreintes (hash) si l'hébergeur le permet ; ajouter le domaine du prestataire de paiement à `connect-src` / `frame-src` / `form-action` selon son intégration ; `blob:` ne sert plus qu'à three.js (filament qui suit le curseur) : le retirer si cet effet disparaît, le site présentant désormais des photos détourées.

## Checklist d'activation (passage du mode démo à Supabase)

Tant que `NEXT_PUBLIC_SUPABASE_URL` n'est pas défini, le site reste en **mode démo** : la demande part par WhatsApp, aucun appel réseau, pas de widget Turnstile.

**Cloudflare Turnstile**
- [ ] Créer un widget (mode « Managed »), domaines autorisés : `koko878.github.io` (et `localhost` seulement pour un widget de développement séparé).
- [ ] Noter la clé de site (publique) et la clé secrète (secrète).

**Supabase**
- [ ] Créer le projet (région la plus proche, UE).
- [ ] Appliquer `supabase/migrations/` (`supabase db push`).
- [ ] Vérifier : RLS active sur `commandes` et `demandes`, **aucune policy**, bucket `demandes-photos` privé ; Security Advisor sans alerte.
- [ ] `supabase secrets set TURNSTILE_SECRET=… ALLOWED_ORIGINS=https://koko878.github.io` (origine sans `/TIMI`, sans `/` final).
- [ ] `supabase functions deploy creer-commande`.
- [ ] Tester à la main : sans jeton → refus ; origine non autorisée → refus ; `select` avec la clé anon sur `commandes` → aucune ligne / refus.
- [ ] Authentication → désactiver les inscriptions (aucun compte client au lot 1).

**GitHub** (Settings → Secrets and variables → Actions → onglet **Variables**)
- [ ] `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
- [ ] Aucun secret Supabase ni Turnstile dans GitHub.
- [ ] Relancer « Déploiement Pages » ; envoyer une demande réelle depuis un mobile et la retrouver dans l'Atelier.

**Données personnelles**
- [ ] Mention d'information 09-08 sur le formulaire et page « Données personnelles ».
- [ ] Durée de conservation décidée (ex. 12 mois après la dernière commande) et purge planifiée.
- [ ] Déclaration auprès de la CNDP avant toute ouverture au public.
