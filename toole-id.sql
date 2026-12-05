-- TÕÕLé ID — à exécuter dans Supabase (SQL Editor, projet gamezone)
-- HYPOTHÈSE : table public.profiles(id uuid = auth.users.id, pseudo, full_name, avatar_url, bio).
-- Si tes colonnes ont d'autres noms, adapte uniquement la fonction toole_id_public().

create extension if not exists pgcrypto;
create sequence if not exists toole_id_seq start 1;

-- 1) Identifiants (lié au compte existant, aucun 2e système de comptes)
create table if not exists public.toole_id (
  user_id uuid primary key references auth.users(id) on delete cascade,
  id_number text unique not null,
  public_token text unique not null default encode(gen_random_bytes(16),'hex'),
  status text not null default 'actif' check (status in ('actif','suspendu')),
  created_at timestamptz not null default now()
);

-- 2) Visibilité (tout est privé par défaut)
create table if not exists public.toole_id_visibility (
  user_id uuid primary key references auth.users(id) on delete cascade,
  show_name boolean default true,
  show_photo boolean default true,
  show_bio boolean default true,
  show_phone boolean default false,
  show_email boolean default false,
  show_links boolean default false,
  show_job boolean default false,
  phone text, public_email text, links text, job text, company text
);

-- 3) Modèles de cartes
create table if not exists public.toole_card_templates (
  id serial primary key, name text not null, accent text default '#1565FF', active boolean default true
);
insert into public.toole_card_templates(name, accent) values
 ('Bleu classique','#1565FF'),('Nuit','#0B1F4D'),('Ciel','#4DA3FF') on conflict do nothing;

-- 4) Commandes d'impression
create table if not exists public.toole_card_orders (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id int references public.toole_card_templates(id),
  status text not null default 'Demande envoyée' check (status in
   ('Demande envoyée','En attente de validation','En préparation','Prête à récupérer','Carte remise','Demande annulée')),
  created_at timestamptz default now(), updated_at timestamptz default now()
);

-- 5) Équipe secrétariat (tu ajoutes les user_id à la main)
create table if not exists public.toole_id_staff (user_id uuid primary key references auth.users(id) on delete cascade);
create or replace function public.is_toole_staff() returns boolean
language sql security definer stable as $$ select exists(select 1 from toole_id_staff where user_id = auth.uid()) $$;

-- 6) Création automatique à l'inscription
create or replace function public.toole_id_create(uid uuid) returns void
language plpgsql security definer as $$
begin
  insert into toole_id(user_id, id_number)
  values (uid, 'TOOLE-ID-'||extract(year from now())::int||'-'||lpad(nextval('toole_id_seq')::text,6,'0'))
  on conflict do nothing;
  insert into toole_id_visibility(user_id) values (uid) on conflict do nothing;
end $$;

create or replace function public.toole_id_on_signup() returns trigger
language plpgsql security definer as $$ begin perform toole_id_create(new.id); return new; end $$;
drop trigger if exists trg_toole_id_signup on auth.users;
create trigger trg_toole_id_signup after insert on auth.users for each row execute function toole_id_on_signup();

-- Comptes déjà existants
select toole_id_create(id) from auth.users;

-- 7) Remplacer un QR compromis (même compte, nouveau jeton)
create or replace function public.toole_id_rotate() returns text
language plpgsql security definer as $$
declare t text := encode(gen_random_bytes(16),'hex');
begin update toole_id set public_token=t, status='actif' where user_id=auth.uid(); return t; end $$;

-- 8) Fiche publique : seulement ce que le propriétaire autorise
create or replace function public.toole_id_public(p_token text) returns json
language plpgsql security definer stable as $$
declare r record;
begin
  select i.id_number, i.user_id, v.*, p.pseudo, p.full_name, p.avatar_url, p.bio
  into r from toole_id i
  join toole_id_visibility v on v.user_id=i.user_id
  left join profiles p on p.id=i.user_id
  where i.public_token=p_token and i.status='actif';
  if not found then return null; end if;
  return json_build_object(
    'id_number', r.id_number, 'pseudo', r.pseudo,
    'name',  case when r.show_name  then r.full_name end,
    'photo', case when r.show_photo then r.avatar_url end,
    'bio',   case when r.show_bio   then r.bio end,
    'phone', case when r.show_phone then r.phone end,
    'email', case when r.show_email then r.public_email end,
    'links', case when r.show_links then r.links end,
    'job',   case when r.show_job   then r.job end,
    'company', case when r.show_job then r.company end);
end $$;
grant execute on function public.toole_id_public(text) to anon, authenticated;

-- 9) Sécurité des tables (RLS)
alter table toole_id enable row level security;
alter table toole_id_visibility enable row level security;
alter table toole_card_templates enable row level security;
alter table toole_card_orders enable row level security;
alter table toole_id_staff enable row level security;

create policy id_own_read on toole_id for select using (user_id=auth.uid() or is_toole_staff());
create policy vis_own_all on toole_id_visibility for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy tpl_read on toole_card_templates for select using (active or is_toole_staff());
create policy tpl_staff on toole_card_templates for all using (is_toole_staff()) with check (is_toole_staff());
create policy ord_read on toole_card_orders for select using (user_id=auth.uid() or is_toole_staff());
create policy ord_insert on toole_card_orders for insert with check (user_id=auth.uid() and status='Demande envoyée');
create policy ord_cancel on toole_card_orders for update using (user_id=auth.uid() and status in ('Demande envoyée','En attente de validation'))
  with check (status='Demande annulée');
create policy ord_staff on toole_card_orders for update using (is_toole_staff()) with check (is_toole_staff());
