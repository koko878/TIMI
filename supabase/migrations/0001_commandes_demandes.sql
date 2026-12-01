-- TIMI : commandes (demandes de commande du POC) et demandes sur-mesure.
-- SPEC § 3.3. Aucune policy pour anon/authenticated : personne ne lit ni n'écrit
-- directement dans ces tables depuis le navigateur. L'insertion passe par l'Edge
-- Function `creer-commande` (clé service_role, après vérification Turnstile).
-- La lecture et le traitement se font depuis l'Atelier (outil local, service_role).
--
-- CONSERVATION (loi 09-08, CNDP) : durée à fixer avant la bêta (proposition :
-- 12 mois après la livraison ou l'annulation pour `commandes`, 6 mois après la
-- clôture pour `demandes`, photos supprimées dès la fin du traitement sauf
-- accord). La purge reste à planifier (pg_cron ou tâche de l'Atelier).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Commandes
-- ---------------------------------------------------------------------------
create table if not exists public.commandes (
  id            uuid primary key default gen_random_uuid(),
  cree_le       timestamptz not null default now(),
  articles      jsonb not null,
  client        jsonb not null,
  -- Total affiché au client : INDICATIF. Toujours recalculé à partir du
  -- catalogue avant de confirmer (règle 8). Ne jamais facturer cette valeur.
  total_affiche integer not null,
  statut        text not null default 'recue',
  notes         text,
  -- Loi 09-08 : horodatage du consentement à être recontacté (posé par la fonction).
  consentement_le timestamptz not null default now(),

  constraint commandes_articles_tableau check (
    jsonb_typeof(articles) = 'array'
    and jsonb_array_length(articles) between 1 and 50
    and octet_length(articles::text) <= 32768
  ),
  constraint commandes_client_objet check (
    jsonb_typeof(client) = 'object'
    and char_length(coalesce(client->>'nom', '')) between 2 and 80
    and coalesce(client->>'telephone', '') ~ '^\+212[67][0-9]{8}$'
    and char_length(coalesce(client->>'ville', '')) between 2 and 60
    and char_length(coalesce(client->>'adresse', '')) between 5 and 200
    and octet_length(client::text) <= 4096
  ),
  constraint commandes_total check (total_affiche between 0 and 1000000),
  constraint commandes_statut check (
    statut in ('recue', 'confirmee', 'design_3d', 'validation_client', 'impression', 'livraison', 'livree', 'annulee')
  ),
  constraint commandes_notes check (notes is null or char_length(notes) <= 2000)
);

create index if not exists commandes_cree_le_idx on public.commandes (cree_le desc);
create index if not exists commandes_statut_idx on public.commandes (statut);

comment on table public.commandes is
  'Demandes de commande du site (POC : sans paiement, confirmées par téléphone ou WhatsApp).';
comment on column public.commandes.consentement_le is
  'Date du consentement du client à être recontacté (loi 09-08).';
comment on column public.commandes.total_affiche is
  'Total indicatif affiché au client, en DH. Non fiable : recalculé depuis le catalogue par l''Atelier.';

-- ---------------------------------------------------------------------------
-- Demandes sur-mesure (formulaire du lot 3)
-- ---------------------------------------------------------------------------

-- Chemins des photos dans le bucket demandes-photos : <uuid>/<nom>.jpg|png|webp
create or replace function public.chemins_photos_valides(chemins text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(c ~ '^[0-9a-f-]{36}/[A-Za-z0-9_-]{1,64}\.(jpg|jpeg|png|webp)$'), true)
  from unnest(chemins) as c
$$;

create table if not exists public.demandes (
  id                  uuid primary key default gen_random_uuid(),
  cree_le             timestamptz not null default now(),
  univers             text not null,
  description         text not null,
  vehicule            jsonb,
  cotes               text,
  envoi_piece         boolean not null default false,
  photos              text[] not null default '{}',
  consentement        boolean not null,
  statut              text not null default 'recue',
  devis_dh            integer,
  retouches_utilisees integer not null default 0,

  constraint demandes_univers check (univers in ('enfants', 'auto-moto')),
  constraint demandes_description check (char_length(description) between 10 and 3000),
  constraint demandes_vehicule check (
    vehicule is null
    or (jsonb_typeof(vehicule) = 'object' and octet_length(vehicule::text) <= 2048)
  ),
  constraint demandes_vehicule_enfants check (univers = 'auto-moto' or vehicule is null),
  constraint demandes_cotes check (cotes is null or char_length(cotes) <= 1000),
  constraint demandes_photos check (
    cardinality(photos) <= 5 and public.chemins_photos_valides(photos)
  ),
  -- Loi 09-08 : la demande n'existe qu'avec le consentement explicite.
  constraint demandes_consentement check (consentement = true),
  constraint demandes_statut check (
    statut in ('recue', 'en_etude', 'devis_envoye', 'acompte_recu', 'design_3d',
               'validation_client', 'impression', 'livraison', 'livree', 'refusee', 'annulee')
  ),
  constraint demandes_devis check (devis_dh is null or devis_dh between 0 and 1000000),
  constraint demandes_retouches check (retouches_utilisees between 0 and 20)
);

create index if not exists demandes_cree_le_idx on public.demandes (cree_le desc);
create index if not exists demandes_statut_idx on public.demandes (statut);

-- ---------------------------------------------------------------------------
-- Accès : RLS activée, AUCUNE policy. anon et authenticated n'ont aucun droit.
-- service_role contourne la RLS (Edge Function et Atelier uniquement).
-- ---------------------------------------------------------------------------
alter table public.commandes enable row level security;
alter table public.demandes  enable row level security;

revoke all on table public.commandes from anon, authenticated;
revoke all on table public.demandes  from anon, authenticated;
-- Par défaut, PostgreSQL accorde EXECUTE à PUBLIC sur toute nouvelle fonction.
revoke execute on function public.chemins_photos_valides(text[]) from public, anon, authenticated;
-- La contrainte demandes_photos l'appelle avec les droits de l'auteur de l'INSERT.
grant execute on function public.chemins_photos_valides(text[]) to service_role;

-- ---------------------------------------------------------------------------
-- Stockage : bucket privé pour les photos des demandes sur-mesure.
-- 10 Mo par fichier, jpg/png/webp. Aucune policy : ni lecture publique, ni
-- écriture directe. L'envoi passera par une Edge Function (lot 3).
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('demandes-photos', 'demandes-photos', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
