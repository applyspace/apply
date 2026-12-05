-- Beta waitlist for the public website (WEB-16, Dec 2026).
-- Visitors (anon) can only insert one row with their email; nobody can read the list through the API.
create extension if not exists citext with schema extensions;

create table public.beta_signups (
  id uuid primary key default gen_random_uuid(),
  email extensions.citext not null unique check (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  locale text not null default 'en' check (char_length(locale) <= 8),
  source text not null default 'home' check (char_length(source) <= 32),
  created_at timestamptz not null default now()
);

comment on table public.beta_signups is 'Emails left on the website to join the beta. Insert-only for visitors; read from the dashboard.';

alter table public.beta_signups enable row level security;

create policy "Visitors can join the beta"
  on public.beta_signups
  for insert
  to anon, authenticated
  with check (true);

revoke all on public.beta_signups from anon, authenticated;
grant insert (email, locale, source) on public.beta_signups to anon, authenticated;
