-- Éclat: stockage de cartes à accès par lien, sans table publique ni clé privilégiée côté navigateur.
-- Le contenu protégé par mot de passe arrive déjà chiffré par le navigateur.
begin;
create schema if not exists eclat_private;
revoke all on schema eclat_private from public, anon, authenticated;
grant usage on schema eclat_private to anon, authenticated;

create table if not exists eclat_private.cards (
  code text primary key check (code ~ '^[A-Za-z0-9_-]{16}$'),
  payload text not null check (length(payload) between 10 and 15000 and payload ~ '^[23][A-Za-z0-9_-]+$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '90 days')
);
alter table eclat_private.cards enable row level security;
revoke all on table eclat_private.cards from public, anon, authenticated;
create index if not exists eclat_cards_expiry_idx on eclat_private.cards(expires_at);
create index if not exists eclat_cards_created_idx on eclat_private.cards(created_at);

-- La fonction privée n'est pas exposée à PostgREST. Aucun accès direct à la table.
create or replace function eclat_private.create_card(p_payload text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_code text;
  v_count int;
begin
  if p_payload is null or pg_catalog.length(p_payload) not between 10 and 15000 or p_payload !~ '^[23][A-Za-z0-9_-]+$' then
    raise exception 'Invalid card payload' using errcode = '22023';
  end if;
  -- Limites globales de sécurité pour un service anonyme; à ajuster après mesure du trafic.
  perform pg_catalog.pg_advisory_xact_lock(462088172);
  delete from eclat_private.cards where expires_at <= pg_catalog.now();
  select count(*) into v_count from eclat_private.cards where created_at > pg_catalog.now() - interval '1 minute';
  if v_count >= 120 then raise exception 'Please retry in a minute' using errcode = 'P0001'; end if;
  select count(*) into v_count from eclat_private.cards;
  if v_count >= 10000 then raise exception 'Storage limit reached' using errcode = 'P0001'; end if;
  loop
    -- 16 caractères base64url issus d'un UUID aléatoire: code difficile à deviner.
    v_code := substring(pg_catalog.replace(pg_catalog.replace(pg_catalog.encode(pg_catalog.uuid_send(pg_catalog.gen_random_uuid()),'base64'),'+','-'),'/','_') from 1 for 16);
    insert into eclat_private.cards(code,payload) values(v_code,p_payload) on conflict (code) do nothing;
    if found then return v_code; end if;
  end loop;
end;
$$;
create or replace function eclat_private.read_card(p_code text)
returns text language sql security definer set search_path = '' stable
as $$
  select payload from eclat_private.cards
  where p_code ~ '^[A-Za-z0-9_-]{16}$' and code=p_code and expires_at>pg_catalog.now()
  limit 1
$$;
revoke all on function eclat_private.create_card(text), eclat_private.read_card(text) from public, anon, authenticated;
grant execute on function eclat_private.create_card(text), eclat_private.read_card(text) to anon, authenticated;

-- Wrappers invoker exposés par l'API; seules ces deux opérations sont publiques.
create or replace function public.eclat_create_card(p_payload text)
returns text language sql security invoker set search_path = ''
as $$ select eclat_private.create_card(p_payload) $$;
create or replace function public.eclat_read_card(p_code text)
returns text language sql security invoker set search_path = '' stable
as $$ select eclat_private.read_card(p_code) $$;
revoke all on function public.eclat_create_card(text), public.eclat_read_card(text) from public, anon, authenticated;
grant execute on function public.eclat_create_card(text), public.eclat_read_card(text) to anon, authenticated;
commit;
