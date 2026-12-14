-- PolForge Virtual SOC demo: per-tenant Risk Register (002)
-- OPTIONAL and NOT APPLIED to any live database. The demo UI keeps register state in the browser tab (sessionStorage).
-- Additive only (new soc_risk* tables, nothing existing is altered). Reuses soc_is_member / soc_is_admin from 001.
-- Undo with 002_soc_risks_down.sql. Verify with 002_soc_risks_isolation_test.sql before relying on it.
-- Every row carries tenant_id; child rows are tied to their parent risk's tenant by a composite foreign key,
-- so an action or history row can never point at another tenant's risk.

create table public.soc_risks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.soc_tenants(id) on delete cascade,
  ref text not null,                                  -- display ID, e.g. RSK-ACME-007
  title text not null,
  description text not null default '',
  category text not null check (category in ('Identity','Email','Endpoint','Cloud','Data','Third-party','Compliance','Operational')),
  source_bot text not null check (source_bot in ('ciso','analyst','hunter','redteam','detection','compliance')),
  alert_id uuid references public.soc_alerts(id) on delete set null,
  likelihood smallint not null check (likelihood between 1 and 5),
  impact smallint not null check (impact between 1 and 5),
  res_likelihood smallint not null check (res_likelihood between 1 and 5),
  res_impact smallint not null check (res_impact between 1 and 5),
  treatment text not null check (treatment in ('Mitigate','Accept','Transfer','Avoid')),
  owner_role text not null,
  status text not null default 'Open' check (status in ('Open','In treatment','Monitoring','Closed')),
  review_date date,
  frameworks text[] not null default '{}',            -- NIST CSF 2.0 subcategory IDs (illustrative mapping)
  mitre text[] not null default '{}',                 -- MITRE ATT&CK technique IDs where relevant
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, ref),
  unique (id, tenant_id)                              -- target for the composite foreign keys below
);
create index soc_risks_tenant_idx on public.soc_risks(tenant_id, status);

create table public.soc_risk_actions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  risk_id uuid not null,
  title text not null,
  owner_role text not null,
  due_date date not null,
  status text not null default 'Not started' check (status in ('Not started','In progress','Blocked','Done')),
  progress smallint not null default 0 check (progress between 0 and 100),
  notes text not null default '',
  created_at timestamptz not null default now(),
  foreign key (risk_id, tenant_id) references public.soc_risks(id, tenant_id) on delete cascade
);
create index soc_risk_actions_risk_idx on public.soc_risk_actions(tenant_id, risk_id);

create table public.soc_risk_history (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  risk_id uuid not null,
  at timestamptz not null default now(),
  actor text not null,                                -- 'you (demo)' style label or the bot name
  text text not null,
  foreign key (risk_id, tenant_id) references public.soc_risks(id, tenant_id) on delete cascade
);
create index soc_risk_history_risk_idx on public.soc_risk_history(tenant_id, risk_id, at);

alter table public.soc_risks enable row level security;
alter table public.soc_risk_actions enable row level security;
alter table public.soc_risk_history enable row level security;
revoke all on public.soc_risks, public.soc_risk_actions, public.soc_risk_history from anon, public;
grant select, insert, update, delete on public.soc_risks, public.soc_risk_actions, public.soc_risk_history to authenticated;

-- members of a tenant read and write that tenant's register; nobody else sees anything. Only tenant admins may delete a risk.
create policy soc_risks_select on public.soc_risks for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_risks_insert on public.soc_risks for insert to authenticated with check (public.soc_is_member(tenant_id));
create policy soc_risks_update on public.soc_risks for update to authenticated using (public.soc_is_member(tenant_id)) with check (public.soc_is_member(tenant_id));
create policy soc_risks_delete on public.soc_risks for delete to authenticated using (public.soc_is_admin(tenant_id));

create policy soc_risk_actions_select on public.soc_risk_actions for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_risk_actions_insert on public.soc_risk_actions for insert to authenticated with check (public.soc_is_member(tenant_id));
create policy soc_risk_actions_update on public.soc_risk_actions for update to authenticated using (public.soc_is_member(tenant_id)) with check (public.soc_is_member(tenant_id));
create policy soc_risk_actions_delete on public.soc_risk_actions for delete to authenticated using (public.soc_is_member(tenant_id));

-- history is an audit trail: members can read and append, nobody edits or deletes it (no update/delete policy)
create policy soc_risk_history_select on public.soc_risk_history for select to authenticated using (public.soc_is_member(tenant_id));
create policy soc_risk_history_insert on public.soc_risk_history for insert to authenticated with check (public.soc_is_member(tenant_id));
