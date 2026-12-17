-- Parties, their guests, their expenses, and which guest shares which expense.
--
-- Only the app's server reads and writes these tables, with the secret key, which bypasses row
-- level security. RLS is on with no policies, and the public roles have no grants, so the
-- publishable (anon) key can't see or change anything.

create table public.parties (
  id         text primary key,
  name       text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

create table public.guests (
  id         uuid primary key default gen_random_uuid(),
  -- Joining order: splits give leftover cents to the earliest guests.
  seq        bigint generated always as identity,
  party_id   text not null references public.parties (id) on delete cascade,
  -- The secret in a guest's cookie and personal link.
  token      text not null unique check (char_length(token) >= 24),
  name       text not null check (char_length(name) between 1 and 60),
  is_host    boolean not null default false,
  created_at timestamptz not null default now()
);

create index guests_party_id_idx on public.guests (party_id, seq);
create unique index guests_one_host_idx on public.guests (party_id) where is_host;

create table public.expenses (
  id          uuid primary key default gen_random_uuid(),
  seq         bigint generated always as identity,
  party_id    text not null references public.parties (id) on delete cascade,
  description text not null check (char_length(description) between 1 and 60),
  cents       integer not null check (cents > 0),
  created_at  timestamptz not null default now()
);

create index expenses_party_id_idx on public.expenses (party_id, seq);

create table public.shares (
  expense_id uuid not null references public.expenses (id) on delete cascade,
  guest_id   uuid not null references public.guests (id) on delete cascade,
  primary key (expense_id, guest_id)
);

create index shares_guest_id_idx on public.shares (guest_id);

alter table public.parties  enable row level security;
alter table public.guests   enable row level security;
alter table public.expenses enable row level security;
alter table public.shares   enable row level security;

revoke all on public.parties, public.guests, public.expenses, public.shares
  from anon, authenticated;

-- Creates a party and its host in one transaction.
create function public.create_party(
  party_id   text,
  party_name text,
  host_name  text,
  host_token text
) returns void
language sql
set search_path = ''
as $$
  insert into public.parties (id, name) values (party_id, party_name);
  insert into public.guests (party_id, token, name, is_host)
    values (party_id, host_token, host_name, true);
$$;

revoke execute on function public.create_party(text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.create_party(text, text, text, text) to service_role;
