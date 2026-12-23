-- Éclat : statistiques anonymes, écriture publique limitée, lecture réservée au propriétaire.
create table public.eclat_analytics_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.eclat_analytics_admins enable row level security;
revoke all on public.eclat_analytics_admins from public, anon, authenticated;
grant select on public.eclat_analytics_admins to authenticated;
create policy eclat_analytics_admin_self on public.eclat_analytics_admins
for select to authenticated using ((select auth.uid()) = user_id);

create table public.eclat_analytics_events (
  id uuid primary key default gen_random_uuid(),
  hour_bucket timestamptz not null default date_trunc('hour', now()),
  event_kind text not null check (event_kind in ('visit','session','card_created','card_opened','share_click')),
  device text not null check (device in ('mobile','tablet','desktop','unknown')),
  occasion text check (occasion in ('christmas','newyear','birthday','thanks','celebrate','other')),
  music text check (music in ('none','custom','jingle-bells','we-wish','deck-halls','o-tannenbaum','joy-to-world','sugar-plum','silent-night','first-noel','fete-kinshasa','lelo','mulunge','auditorat','grand-monde','eloko','yo-pe','loi','yolele','bilolo','likolo','other')),
  constraint eclat_analytics_dimensions check (
    (event_kind in ('visit','session') and occasion is null and music is null)
    or (event_kind in ('card_created','card_opened') and occasion is not null and music is not null)
    or (event_kind = 'share_click' and occasion is not null and music is null)
  )
);
create index eclat_analytics_events_hour_idx on public.eclat_analytics_events (hour_bucket);
alter table public.eclat_analytics_events enable row level security;
revoke all on public.eclat_analytics_events from public, anon, authenticated;
grant insert (event_kind,device,occasion,music) on public.eclat_analytics_events to anon, authenticated;
grant select on public.eclat_analytics_events to authenticated;
create policy eclat_analytics_events_insert on public.eclat_analytics_events
for insert to anon, authenticated with check (hour_bucket = date_trunc('hour', now()));
create policy eclat_analytics_events_owner_read on public.eclat_analytics_events
for select to authenticated using (
  exists(select 1 from public.eclat_analytics_admins a where a.user_id=(select auth.uid()))
);
create view public.eclat_analytics_hourly with (security_invoker=true) as
select hour_bucket,event_kind,device,occasion,music,count(*)::bigint as total
from public.eclat_analytics_events
group by hour_bucket,event_kind,device,occasion,music;
revoke all on public.eclat_analytics_hourly from public, anon, authenticated;
grant select on public.eclat_analytics_hourly to authenticated;
