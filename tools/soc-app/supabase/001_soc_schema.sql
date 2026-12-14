-- Polforge Virtual SOC demo: multi-tenant schema (001) 
-- Lives in the existing project as soc_-prefixed tables in schema public (exposing a new schema would
-- have meant changing the project's API settings). Additive only; undo with 001_soc_schema_down.sql.
-- Every table has RLS on, no anon access, and an authenticated user only sees/writes rows of tenants they belong to.

create table public.soc_tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.soc_tenant_members (
  tenant_id uuid not null references public.soc_tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('ciso','analyst','hunter','redteam','admin')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index soc_tenant_members_user_idx on public.soc_tenant_members(user_id);

create table public.soc_bots (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.soc_tenants(id) on delete cascade,
  name text not null,
  role text not null,
  status text not null default 'online' check (status in ('online','busy','offline')),
  unique (tenant_id, name)
);

create table public.soc_alerts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.soc_tenants(id) on delete cascade,
  severity text not null check (severity in ('critical','high','medium','low')),
  title text not null,
  source text not null,
  status text not null default 'Open',
  created_at timestamptz not null default now()
);
create index soc_alerts_tenant_idx on public.soc_alerts(tenant_id, created_at desc);

create table public.soc_activity (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.soc_tenants(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
create index soc_activity_tenant_idx on public.soc_activity(tenant_id, created_at desc);

-- SECURITY DEFINER helpers (bypass RLS on soc_tenant_members, so policies never recurse)
create function public.soc_is_member(_tenant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.soc_tenant_members m where m.tenant_id = _tenant and m.user_id = auth.uid());
$$;
create function public.soc_is_admin(_tenant uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.soc_tenant_members m where m.tenant_id = _tenant and m.user_id = auth.uid() and m.role = 'admin');
$$;
revoke all on function public.soc_is_member(uuid), public.soc_is_admin(uuid) from public, anon;
grant execute on function public.soc_is_member(uuid), public.soc_is_admin(uuid) to authenticated;

-- RLS on, no anon access at all
alter table public.soc_tenants enable row level security;
alter table public.soc_tenant_members enable row level security;
alter table public.soc_bots enable row level security;
alter table public.soc_alerts enable row level security;
alter table public.soc_activity enable row level security;
revoke all on public.soc_tenants, public.soc_tenant_members, public.soc_bots, public.soc_alerts, public.soc_activity from anon, public;
grant select, insert, update, delete on public.soc_tenants, public.soc_tenant_members, public.soc_bots, public.soc_alerts, public.soc_activity to authenticated;

-- tenants: members read; only a tenant admin can rename. Creating/deleting tenants is a service-role job.
create policy soc_tenants_select on public.soc_tenants for select to authenticated using (public.soc_is_member(id));
create policy soc_tenants_update on public.soc_tenants for update to authenticated using (public.soc_is_admin(id)) with check (public.soc_is_admin(id));

-- membership: members can see who is in their tenant; only admins manage it (a plain member cannot grant themselves access)
create policy soc_members_select on public.soc_tenant_members for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_members_insert on public.soc_tenant_members for insert to authenticated with check (public.soc_is_admin(tenant_id));
create policy soc_members_update on public.soc_tenant_members for update to authenticated using (public.soc_is_admin(tenant_id)) with check (public.soc_is_admin(tenant_id));
create policy soc_members_delete on public.soc_tenant_members for delete to authenticated using (public.soc_is_admin(tenant_id));

-- bots / alerts / activity: full read+write for members of the tenant, nothing else
create policy soc_bots_select on public.soc_bots for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_bots_insert on public.soc_bots for insert to authenticated with check (public.soc_is_member(tenant_id));
create policy soc_bots_update on public.soc_bots for update to authenticated using (public.soc_is_member(tenant_id)) with check (public.soc_is_member(tenant_id));
create policy soc_bots_delete on public.soc_bots for delete to authenticated using (public.soc_is_member(tenant_id));

create policy soc_alerts_select on public.soc_alerts for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_alerts_insert on public.soc_alerts for insert to authenticated with check (public.soc_is_member(tenant_id));
create policy soc_alerts_update on public.soc_alerts for update to authenticated using (public.soc_is_member(tenant_id)) with check (public.soc_is_member(tenant_id));
create policy soc_alerts_delete on public.soc_alerts for delete to authenticated using (public.soc_is_member(tenant_id));

create policy soc_activity_select on public.soc_activity for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_activity_insert on public.soc_activity for insert to authenticated with check (public.soc_is_member(tenant_id));
create policy soc_activity_update on public.soc_activity for update to authenticated using (public.soc_is_member(tenant_id)) with check (public.soc_is_member(tenant_id));
create policy soc_activity_delete on public.soc_activity for delete to authenticated using (public.soc_is_member(tenant_id));

-- Seed: three demo tenants with the sample bots, alerts and activity from soc/assets/js/dashboard.js
insert into public.soc_tenants (slug, name) values ('acme','Acme Corp'), ('globex','Globex Inc'), ('initech','Initech');

insert into public.soc_bots (tenant_id, name, role, status)
select t.id, b.name, b.role, b.status from public.soc_tenants t cross join (values
  ('CISO Agent','Risk posture & reporting','online'),
  ('Cyber Analyst','Alert triage & investigation','online'),
  ('Threat Hunter','Proactive hunting','busy'),
  ('Red Team','Simulation & assessment','online')) as b(name, role, status);

insert into public.soc_alerts (tenant_id, severity, title, source, status, created_at)
select t.id, a.severity, a.title, a.source, a.status, now() - a.age from public.soc_tenants t cross join (values
  ('critical','Suspicious login from new location','Entra ID','Open', interval '12 minutes'),
  ('high','Phishing email reported by user','Defender for Office','Investigating', interval '34 minutes'),
  ('medium','Unusual MFA prompt volume','Entra ID','Open', interval '1 hour'),
  ('high','Potential malware on endpoint','Defender for Endpoint','Contained', interval '2 hours'),
  ('low','Failed login attempts','Entra ID','Closed', interval '4 hours')) as a(severity, title, source, status, age);

insert into public.soc_activity (tenant_id, text, created_at)
select t.id, a.text, now() - a.age from public.soc_tenants t cross join (values
  ('Threat Hunter completed hypothesis scan on Acme Corp — no new findings', interval '2 minutes'),
  ('Analyst recommended quarantine for phishing report #PH-4821', interval '8 minutes'),
  ('CISO generated daily risk summary for Globex Inc', interval '15 minutes'),
  ('Red Team simulation completed — 2 configuration findings noted', interval '27 minutes')) as a(text, age);
