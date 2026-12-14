-- Isolation test for 001_soc_schema.sql. Everything happens inside one DO block that ends by raising an exception,
-- so the two throw-away test users and all test rows are rolled back. The RESULT line is the output.
do $$
declare
  ua uuid := gen_random_uuid(); ub uuid := gen_random_uuid();
  ta uuid; tg uuid; ti uuid;
  r text := ''; n int; ok boolean := true;
begin
  select id into ta from public.soc_tenants where slug='acme';
  select id into tg from public.soc_tenants where slug='globex';
  select id into ti from public.soc_tenants where slug='initech';
  insert into auth.users (id, instance_id, aud, role, email) values
    (ua, '00000000-0000-0000-0000-000000000000','authenticated','authenticated','soc-test-a@invalid.example'),
    (ub, '00000000-0000-0000-0000-000000000000','authenticated','authenticated','soc-test-b@invalid.example');
  insert into public.soc_tenant_members values (ta, ua, 'analyst', now()), (tg, ub, 'admin', now());

  -- user A (analyst of acme)
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.soc_tenants; r := r || 'A tenants='||n; ok := ok and n=1;
  select count(*) into n from public.soc_tenants where slug<>'acme'; r := r || ' A_other_tenants='||n; ok := ok and n=0;
  select count(*) into n from public.soc_bots; r := r || ' A_bots='||n; ok := ok and n=4;
  select count(*) into n from public.soc_alerts; r := r || ' A_alerts='||n; ok := ok and n=5;
  select count(*) into n from public.soc_activity; r := r || ' A_activity='||n; ok := ok and n=4;
  select count(*) into n from public.soc_alerts where tenant_id in (tg, ti); r := r || ' A_sees_other_alerts='||n; ok := ok and n=0;
  select count(*) into n from public.soc_tenant_members; r := r || ' A_members='||n; ok := ok and n=1;
  -- A writes in acme: allowed
  insert into public.soc_alerts (tenant_id, severity, title, source) values (ta,'low','test','test');
  r := r || ' A_insert_own=ok';
  -- A writes into globex: must be blocked
  begin
    insert into public.soc_alerts (tenant_id, severity, title, source) values (tg,'low','x','x');
    r := r || ' A_insert_globex=ALLOWED'; ok := false;
  exception when others then r := r || ' A_insert_globex=blocked'; end;
  update public.soc_alerts set status='Closed' where tenant_id = tg; get diagnostics n = row_count;
  r := r || ' A_update_globex_rows='||n; ok := ok and n=0;
  delete from public.soc_bots where tenant_id = tg; get diagnostics n = row_count;
  r := r || ' A_delete_globex_rows='||n; ok := ok and n=0;
  -- A (not admin) cannot add a membership for itself in globex
  begin
    insert into public.soc_tenant_members values (tg, ua, 'admin', now());
    r := r || ' A_self_join_globex=ALLOWED'; ok := false;
  exception when others then r := r || ' A_self_join_globex=blocked'; end;
  reset role;

  -- user B (admin of globex)
  perform set_config('request.jwt.claims', json_build_object('sub', ub, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.soc_alerts; r := r || ' B_alerts='||n; ok := ok and n=5;
  select count(*) into n from public.soc_alerts where title='test'; r := r || ' B_sees_A_new_alert='||n; ok := ok and n=0;
  reset role;

  -- a signed-in user with no membership
  perform set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid(), 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.soc_alerts; r := r || ' stranger_alerts='||n; ok := ok and n=0;
  reset role;

  -- anon: no access at all
  set local role anon;
  begin
    perform 1 from public.soc_alerts limit 1; r := r || ' anon_select=ALLOWED'; ok := false;
  exception when insufficient_privilege then r := r || ' anon_select=denied'; end;
  reset role;

  raise exception 'RESULT % :: %', case when ok then 'PASS' else 'FAIL' end, r;
end $$;
