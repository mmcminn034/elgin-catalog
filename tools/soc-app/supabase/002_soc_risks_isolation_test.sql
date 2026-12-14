-- Isolation test for 002_soc_risks.sql. Run it only after 002 has been applied (to a test database first).
-- One DO block that ends by raising an exception, so the throw-away users and all test rows are rolled back.
-- The RESULT line is the output; it should end ok=true.
do $$
declare
  ua uuid := gen_random_uuid(); ub uuid := gen_random_uuid();
  ta uuid; tg uuid; ra uuid; rg uuid;
  r text := ''; n int; ok boolean := true;
begin
  select id into ta from public.soc_tenants where slug='acme';
  select id into tg from public.soc_tenants where slug='globex';
  insert into auth.users (id, instance_id, aud, role, email) values
    (ua, '00000000-0000-0000-0000-000000000000','authenticated','authenticated','soc-risk-test-a@invalid.example'),
    (ub, '00000000-0000-0000-0000-000000000000','authenticated','authenticated','soc-risk-test-b@invalid.example');
  insert into public.soc_tenant_members values (ta, ua, 'analyst', now()), (tg, ub, 'admin', now());
  -- seed one risk per tenant as the table owner
  insert into public.soc_risks (tenant_id, ref, title, category, source_bot, likelihood, impact, res_likelihood, res_impact, treatment, owner_role)
    values (ta, 'RSK-ACME-T01', 'test a', 'Identity', 'analyst', 3, 3, 2, 2, 'Mitigate', 'IT Manager') returning id into ra;
  insert into public.soc_risks (tenant_id, ref, title, category, source_bot, likelihood, impact, res_likelihood, res_impact, treatment, owner_role)
    values (tg, 'RSK-GLOBEX-T01', 'test g', 'Data', 'ciso', 4, 4, 2, 2, 'Mitigate', 'IT Manager') returning id into rg;
  insert into public.soc_risk_actions (tenant_id, risk_id, title, owner_role, due_date) values (ta, ra, 'a-action', 'IT Manager', current_date), (tg, rg, 'g-action', 'IT Manager', current_date);
  insert into public.soc_risk_history (tenant_id, risk_id, actor, text) values (ta, ra, 'test', 'a'), (tg, rg, 'test', 'g');

  -- user A (analyst of acme)
  perform set_config('request.jwt.claims', json_build_object('sub', ua, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.soc_risks; r := r || 'A_risks='||n; ok := ok and n=1;
  select count(*) into n from public.soc_risks where tenant_id = tg; r := r || ' A_sees_globex_risks='||n; ok := ok and n=0;
  select count(*) into n from public.soc_risk_actions; r := r || ' A_actions='||n; ok := ok and n=1;
  select count(*) into n from public.soc_risk_history; r := r || ' A_history='||n; ok := ok and n=1;
  insert into public.soc_risks (tenant_id, ref, title, category, source_bot, likelihood, impact, res_likelihood, res_impact, treatment, owner_role)
    values (ta, 'RSK-ACME-T02', 'own', 'Email', 'analyst', 2, 2, 1, 1, 'Accept', 'IT Manager');
  r := r || ' A_insert_own=ok';
  begin
    insert into public.soc_risks (tenant_id, ref, title, category, source_bot, likelihood, impact, res_likelihood, res_impact, treatment, owner_role)
      values (tg, 'RSK-GLOBEX-T02', 'x', 'Email', 'analyst', 2, 2, 1, 1, 'Accept', 'IT Manager');
    r := r || ' A_insert_globex=ALLOWED'; ok := false;
  exception when others then r := r || ' A_insert_globex=blocked'; end;
  begin
    -- an action in acme that points at globex's risk must fail (composite foreign key / RLS)
    insert into public.soc_risk_actions (tenant_id, risk_id, title, owner_role, due_date) values (ta, rg, 'cross', 'IT Manager', current_date);
    r := r || ' A_cross_tenant_action=ALLOWED'; ok := false;
  exception when others then r := r || ' A_cross_tenant_action=blocked'; end;
  update public.soc_risks set status='Closed' where tenant_id = tg; get diagnostics n = row_count;
  r := r || ' A_update_globex_rows='||n; ok := ok and n=0;
  delete from public.soc_risks where tenant_id = ta; get diagnostics n = row_count;
  r := r || ' A_delete_own_rows(not admin)='||n; ok := ok and n=0;
  update public.soc_risk_history set text='tampered' where tenant_id = ta; get diagnostics n = row_count;
  r := r || ' A_edit_history_rows='||n; ok := ok and n=0;

  -- user B (admin of globex)
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', ub, 'role','authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.soc_risks; r := r || ' B_risks='||n; ok := ok and n=1;
  select count(*) into n from public.soc_risks where tenant_id = ta; r := r || ' B_sees_acme_risks='||n; ok := ok and n=0;
  delete from public.soc_risks where tenant_id = tg; get diagnostics n = row_count;
  r := r || ' B_delete_own_rows(admin)='||n; ok := ok and n=1;

  -- anonymous
  reset role;
  perform set_config('request.jwt.claims', '{}', true);
  set local role anon;
  begin
    perform 1 from public.soc_risks; r := r || ' anon_select=ALLOWED'; ok := false;
  exception when others then r := r || ' anon_select=blocked'; end;

  reset role;
  raise exception 'RESULT % ok=%', r, ok;
end $$;
