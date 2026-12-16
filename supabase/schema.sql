-- CIPA Ativa: banco de dados no Supabase.
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo inteiro > Run.
-- Pode rodar mais de uma vez sem problema.

-- 1) Documentos do app (inspeções, registros, extintores, reuniões, fotos etc.)
create table if not exists public.docs (
  col        text        not null,
  id         text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  updated_by uuid        default auth.uid(),
  primary key (col, id)
);

-- 2) Perfis: quem é administrador (editor) do app
create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  admin   boolean not null default false
);

-- Todo usuário novo ganha um perfil comum (sem poderes de administrador)
create or replace function public.novo_usuario()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (user_id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.novo_usuario();

-- Perfis para usuários que já existiam
insert into public.perfis (user_id) select id from auth.users on conflict do nothing;

-- Função usada nas regras: o usuário logado é administrador?
create or replace function public.eh_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select admin from public.perfis where user_id = auth.uid()), false)
$$;

-- 3) Regras de acesso (RLS)
alter table public.docs   enable row level security;
alter table public.perfis enable row level security;

drop policy if exists docs_ler      on public.docs;
drop policy if exists docs_criar    on public.docs;
drop policy if exists docs_alterar  on public.docs;
drop policy if exists docs_excluir  on public.docs;
drop policy if exists perfis_ler    on public.perfis;

-- Quem está logado lê, cria e altera. Só administrador exclui.
create policy docs_ler     on public.docs for select to authenticated using (true);
create policy docs_criar   on public.docs for insert to authenticated with check (true);
create policy docs_alterar on public.docs for update to authenticated using (true) with check (true);
create policy docs_excluir on public.docs for delete to authenticated using (public.eh_admin());

-- Cada pessoa vê só o próprio perfil e ninguém consegue se promover a administrador pelo app
create policy perfis_ler on public.perfis for select to authenticated using (user_id = auth.uid());

-- 4) Atualização em tempo real (os cipeiros veem os registros dos outros na hora)
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- 5) Primeiro administrador (troque pelo e-mail de quem vai administrar e rode esta linha depois de criar o usuário)
-- update public.perfis set admin = true where user_id = (select id from auth.users where email = 'SEU-EMAIL@exemplo.com');
