-- CloudHub | Migration 001 - Schema Inicial
-- Módulo: Banco (MVP)

-- 1) Perfis de usuário (estende auth.users do Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Conexões com provedores de armazenamento (Google Drive, Dropbox, etc.)
create table if not exists public.storage_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in (
    'google_drive', 'mega', 'box', 'dropbox', 'onedrive', 'terabox'
  )),
  account_label text not null,
  access_token text not null,
  refresh_token text,
  expires_at timestamptz,
  status text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, account_label)
);

-- 3) RLS: cada usuário só acessa os próprios dados
alter table public.profiles enable row level security;
alter table public.storage_connections enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "storage_connections_all_own" on public.storage_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) updated_at automático
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger storage_connections_set_updated_at
  before update on public.storage_connections
  for each row execute function public.set_updated_at();

-- 5) Cria profile automaticamente quando um usuário se cadastra
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
