-- Martijn Captures: database. Plak dit helemaal in Supabase > SQL Editor > Run.
-- LET OP: vervang onderaan JOUW_EMAILADRES door je eigen beheerders-e-mailadres.

create table if not exists public.admin_emails (email text primary key);
alter table public.admin_emails enable row level security; -- geen policies: niemand kan dit lezen via de API

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_emails a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  )
$$;

create table if not exists public.articles (
  id bigint generated always as identity primary key,
  title text not null, category text not null default 'Regio',
  intro text not null default '', body text not null default '',
  image_url text, breaking boolean not null default false,
  author text not null default 'Martijn', views integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.comments (
  id bigint generated always as identity primary key,
  article_id bigint not null references public.articles(id) on delete cascade,
  user_id uuid, name text not null, body text not null,
  approved boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  title text not null, place text not null default '', body text not null default '',
  verified boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.events (
  id bigint generated always as identity primary key,
  title text not null, starts_at timestamptz not null, place text not null default '',
  description text not null default '', created_at timestamptz not null default now()
);
create table if not exists public.videos (
  id bigint generated always as identity primary key,
  title text not null, youtube_url text not null, description text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.photos (
  id bigint generated always as identity primary key,
  title text not null, category text not null default 'Overig', image_url text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.tips (
  id bigint generated always as identity primary key,
  kind text not null default 'Nieuwstip', name text not null, email text not null default '',
  body text not null, handled boolean not null default false, created_at timestamptz not null default now()
);

-- Alles beveiligen
alter table public.articles enable row level security;
alter table public.comments enable row level security;
alter table public.reports enable row level security;
alter table public.events enable row level security;
alter table public.videos enable row level security;
alter table public.photos enable row level security;
alter table public.tips enable row level security;

-- Iedereen mag lezen, alleen de beheerder mag schrijven
do $$ declare t text; begin
  foreach t in array array['articles','reports','events','videos','photos'] loop
    execute format('drop policy if exists "lezen" on public.%I', t);
    execute format('create policy "lezen" on public.%I for select using (true)', t);
    execute format('drop policy if exists "beheer" on public.%I', t);
    execute format('create policy "beheer" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Reacties: goedgekeurde zijn openbaar. Leden plaatsen direct, gasten wachten op goedkeuring.
drop policy if exists "lezen" on public.comments;
create policy "lezen" on public.comments for select using (approved = true or public.is_admin());
drop policy if exists "plaatsen" on public.comments;
create policy "plaatsen" on public.comments for insert with check (
  (auth.uid() is not null and user_id = auth.uid() and approved = true and length(body) <= 2000)
  or (user_id is null and approved = false and length(body) <= 2000 and length(name) <= 40)
);
drop policy if exists "beheer" on public.comments;
create policy "beheer" on public.comments for all using (public.is_admin()) with check (public.is_admin());

-- Tips: iedereen mag insturen, alleen de beheerder leest ze
drop policy if exists "insturen" on public.tips;
create policy "insturen" on public.tips for insert with check (handled = false and length(body) <= 4000 and length(name) <= 80 and length(email) <= 120);
drop policy if exists "beheer" on public.tips;
create policy "beheer" on public.tips for all using (public.is_admin()) with check (public.is_admin());

-- Weergaven tellen (basis-statistieken)
create or replace function public.increment_views(p_id bigint) returns void
language sql security definer set search_path = public as $$
  update public.articles set views = views + 1 where id = p_id;
$$;
grant execute on function public.increment_views(bigint) to anon, authenticated;

-- Opslag voor foto's
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
drop policy if exists "media lezen" on storage.objects;
create policy "media lezen" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media beheer" on storage.objects;
create policy "media beheer" on storage.objects for all using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());

-- Instellingen (bijv. de tekst van de Over-pagina): iedereen leest, alleen de beheerder past aan
create table if not exists public.site_settings (key text primary key, value text not null default '');
alter table public.site_settings enable row level security;
drop policy if exists "lezen" on public.site_settings;
create policy "lezen" on public.site_settings for select using (true);
drop policy if exists "beheer" on public.site_settings;
create policy "beheer" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

-- STAP LAATSTE: zet hier JOUW beheerders-e-mailadres tussen de aanhalingstekens
insert into public.admin_emails (email) values ('JOUW_EMAILADRES') on conflict do nothing;
