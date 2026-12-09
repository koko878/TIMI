-- TIMI : durée de conservation des données personnelles (loi 09-08, CNDP).
-- Décision d'Hamza (9 décembre 2026) :
--   - commandes : supprimées 12 mois après leur clôture (livrée ou annulée) ;
--   - demandes sur-mesure : supprimées 6 mois après leur clôture
--     (livrée, refusée ou annulée).
-- La date de clôture est posée par un trigger au passage dans un statut final,
-- et effacée si la commande ou la demande est rouverte.
-- La purge tourne chaque nuit avec pg_cron.
-- Photos des demandes : le bucket demandes-photos n'est pas encore utilisé.
-- Leur suppression après traitement viendra avec le lot 3.

create extension if not exists pg_cron;

alter table public.commandes add column if not exists cloture_le timestamptz;
alter table public.demandes  add column if not exists cloture_le timestamptz;

comment on column public.commandes.cloture_le is
  'Passage en livree ou annulee. Suppression 12 mois plus tard (loi 09-08).';
comment on column public.demandes.cloture_le is
  'Passage en livree, refusee ou annulee. Suppression 6 mois plus tard (loi 09-08).';

-- Schéma non exposé par l'API : ni anon ni authenticated n'y ont accès.
create schema if not exists prive;
revoke all on schema prive from public, anon, authenticated;

create or replace function prive.poser_cloture()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  finaux text[] := case tg_table_name
    when 'commandes' then array['livree', 'annulee']
    else array['livree', 'refusee', 'annulee']
  end;
begin
  if new.statut = any (finaux) then
    if tg_op = 'INSERT' or old.statut is distinct from new.statut or new.cloture_le is null then
      new.cloture_le := coalesce(new.cloture_le, now());
    end if;
  else
    new.cloture_le := null;
  end if;
  return new;
end;
$$;

revoke execute on function prive.poser_cloture() from public, anon, authenticated;

drop trigger if exists commandes_cloture on public.commandes;
create trigger commandes_cloture
  before insert or update of statut on public.commandes
  for each row execute function prive.poser_cloture();

drop trigger if exists demandes_cloture on public.demandes;
create trigger demandes_cloture
  before insert or update of statut on public.demandes
  for each row execute function prive.poser_cloture();

create or replace function prive.purger_donnees_expirees()
returns table (commandes_supprimees bigint, demandes_supprimees bigint)
language plpgsql
set search_path = ''
as $$
declare
  nc bigint;
  nd bigint;
begin
  delete from public.commandes where cloture_le < now() - interval '12 months';
  get diagnostics nc = row_count;
  delete from public.demandes where cloture_le < now() - interval '6 months';
  get diagnostics nd = row_count;
  return query select nc, nd;
end;
$$;

revoke execute on function prive.purger_donnees_expirees() from public, anon, authenticated;

-- Chaque nuit à 3 h 17 (UTC). Ré-exécutable : cron.schedule remplace un job du même nom.
select cron.schedule('purge-loi-09-08', '17 3 * * *', 'select prive.purger_donnees_expirees()');
