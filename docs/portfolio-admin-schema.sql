create schema if not exists portfolio_private;
revoke all on schema portfolio_private from public;
create table portfolio_private.admin_emails (email text primary key check (email=lower(email)));
alter table portfolio_private.admin_emails enable row level security;
create function portfolio_private.is_portfolio_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u join portfolio_private.admin_emails a on a.email=lower(u.email)
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
  );
$$;
revoke all on function portfolio_private.is_portfolio_admin() from public;
grant usage on schema portfolio_private to authenticated;
grant execute on function portfolio_private.is_portfolio_admin() to authenticated;
create table public.portfolio_content (
  key text primary key check (key = 'home' or key ~ '^(commercial|film):[0-9]+$'),
  value jsonb not null check (jsonb_typeof(value)='array' and jsonb_array_length(value)<=40),
  updated_at timestamptz not null default now()
);
alter table public.portfolio_content enable row level security;
revoke all on public.portfolio_content from anon, authenticated;
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;
create policy "Public portfolio read" on public.portfolio_content for select to anon, authenticated using (true);
create policy "Portfolio admins insert" on public.portfolio_content for insert to authenticated with check ((select portfolio_private.is_portfolio_admin()));
create policy "Portfolio admins update" on public.portfolio_content for update to authenticated using ((select portfolio_private.is_portfolio_admin())) with check ((select portfolio_private.is_portfolio_admin()));
create table public.portfolio_admin_access (id int primary key);
insert into public.portfolio_admin_access values (1);
alter table public.portfolio_admin_access enable row level security;
revoke all on public.portfolio_admin_access from anon,authenticated;
grant select on public.portfolio_admin_access to authenticated;
create policy "Admin access check" on public.portfolio_admin_access for select to authenticated using ((select portfolio_private.is_portfolio_admin()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('portfolio-stills','portfolio-stills',true,6291456,array['image/jpeg','image/png','image/webp']);
create policy "Portfolio admins upload stills" on storage.objects for insert to authenticated with check (bucket_id='portfolio-stills' and (select portfolio_private.is_portfolio_admin()));
