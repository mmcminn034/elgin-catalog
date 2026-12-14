-- Undo 001_soc_schema.sql (drops only SOC objects)
drop table if exists public.soc_activity, public.soc_alerts, public.soc_bots, public.soc_tenant_members, public.soc_tenants cascade;
drop function if exists public.soc_is_member(uuid);
drop function if exists public.soc_is_admin(uuid);
