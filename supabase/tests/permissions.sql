-- اختبار الصلاحيات والسجلات. آمن للتشغيل على المشروع الحقيقي من SQL Editor:
-- ينتهي دائماً بخطأ مقصود يعرض النتيجة، فيتراجع Postgres عن كل بيانات الاختبار.
--   PASSED = كل شيء سليم، FAILED = قائمة بما فشل.
do $test$
declare
  v_admin uuid := gen_random_uuid();
  v_a uuid := gen_random_uuid();
  v_b uuid := gen_random_uuid();
  v_service uuid;
  v_order uuid;
  v_total integer;
  v_failed text;
begin
  create temp table results (n serial, name text, expected text, got text) on commit drop;

  -- ينفّذ أمراً بدور ومستخدم محددين، ويسجل عدد الصفوف أو رمز الخطأ.
  execute $fn$
    create function pg_temp.expect(p_name text, p_expected text, p_role text, p_uid uuid, p_sql text)
    returns void language plpgsql as $body$
    declare
      v_rows bigint;
      v_got text;
    begin
      perform set_config('request.jwt.claims',
        jsonb_strip_nulls(jsonb_build_object('sub', p_uid, 'role', p_role))::text, true);
      perform set_config('role', p_role, true);
      begin
        execute p_sql;
        get diagnostics v_rows = row_count;
        v_got := v_rows || ' rows';
      exception when others then
        v_got := case sqlstate when '42501' then 'denied' else sqlstate || ' ' || sqlerrm end;
      end;
      perform set_config('role', 'none', true);
      perform set_config('request.jwt.claims', '', true);
      insert into results (name, expected, got) values (p_name, p_expected, v_got);
    end $body$;
  $fn$;
  execute $fn$
    create function pg_temp.expect_true(p_name text, p_ok boolean)
    returns void language sql as $body$
      insert into results (name, expected, got) values (p_name, 'true', coalesce(p_ok, false)::text);
    $body$;
  $fn$;

  -- تجهيز: أدمن وعميلان. العميل أ يحاول تسجيل نفسه أدمن من بيانات التسجيل.
  insert into auth.users (id, email, raw_user_meta_data) values
    (v_admin, 'admin@test.invalid', '{"full_name": "Admin"}'),
    (v_a, 'a@test.invalid', '{"full_name": "Customer A", "phone": "0500000001", "role": "admin"}'),
    (v_b, 'b@test.invalid', '{"full_name": "Customer B"}');
  perform pg_temp.expect_true('signup always creates a customer',
    (select role = 'customer' and full_name = 'Customer A' and phone = '0500000001' from public.profiles where id = v_a));
  update public.profiles set role = 'admin' where id = v_admin;
  perform pg_temp.expect_true('SQL editor can grant admin, and it is audited',
    exists (select 1 from public.audit_logs where record_id = v_admin::text
      and old_value ->> 'role' = 'customer' and new_value ->> 'role' = 'admin'));
  select id into v_service from public.site_content where type = 'template' and price is not null and is_active limit 1;

  -- الزائر
  perform pg_temp.expect('visitor cannot read profiles', 'denied', 'anon', null, 'select * from public.profiles');
  perform pg_temp.expect('visitor cannot read orders', 'denied', 'anon', null, 'select * from public.orders');
  perform pg_temp.expect('visitor cannot read order_history', 'denied', 'anon', null, 'select * from public.order_history');
  perform pg_temp.expect('visitor cannot read login_logs', 'denied', 'anon', null, 'select * from public.login_logs');
  perform pg_temp.expect('visitor cannot read audit_logs', 'denied', 'anon', null, 'select * from public.audit_logs');
  perform pg_temp.expect('visitor can read published content', '1 rows', 'anon', null,
    'select 1 from public.site_content where key = ''brand_name''');
  perform pg_temp.expect('visitor cannot edit content', 'denied', 'anon', null, 'update public.site_content set body = ''x''');
  perform pg_temp.expect('visitor cannot order', 'denied', 'anon', null,
    format('insert into public.orders (content_id, customer_phone, details) values (%L, ''0500000001'', ''some details here'')', v_service));

  -- الطلبات
  perform pg_temp.expect('customer A creates an order', '1 rows', 'authenticated', v_a,
    format('insert into public.orders (content_id, customer_phone, details) values (%L, ''0500000001'', ''some details here'')', v_service));
  select id into v_order from public.orders where customer_id = v_a;
  perform pg_temp.expect_true('order owner, price and status are set by the database',
    (select o.price = c.price and o.item_title = c.title and o.status = 'pending' and o.customer_email = 'a@test.invalid'
     from public.orders o join public.site_content c on c.id = o.content_id where o.id = v_order));
  perform pg_temp.expect('customer cannot send a price', 'denied', 'authenticated', v_a,
    format('insert into public.orders (content_id, customer_phone, details, price) values (%L, ''0500000001'', ''some details here'', 1)', v_service));
  perform pg_temp.expect('customer cannot order as someone else', 'denied', 'authenticated', v_a,
    format('insert into public.orders (content_id, customer_phone, details, customer_id) values (%L, ''0500000001'', ''some details here'', %L)', v_service, v_b));
  perform pg_temp.expect('customer A sees own order', '1 rows', 'authenticated', v_a, 'select * from public.orders');
  perform pg_temp.expect('customer B does not see order of A', '0 rows', 'authenticated', v_b, 'select * from public.orders');
  perform pg_temp.expect('customer B does not see history of A', '0 rows', 'authenticated', v_b, 'select * from public.order_history');
  perform pg_temp.expect('customer cannot change order status', '0 rows', 'authenticated', v_a, 'update public.orders set status = ''completed''');
  perform pg_temp.expect('customer cannot delete an order', '0 rows', 'authenticated', v_a, 'delete from public.orders');

  -- الحسابات والأدوار
  perform pg_temp.expect('customer sees only own profile', '1 rows', 'authenticated', v_a, 'select * from public.profiles');
  perform pg_temp.expect('customer edits own name', '1 rows', 'authenticated', v_a, 'update public.profiles set full_name = ''A2''');
  perform pg_temp.expect('customer cannot edit another profile', '0 rows', 'authenticated', v_a,
    format('update public.profiles set full_name = ''hacked'' where id = %L', v_b));
  perform pg_temp.expect('customer cannot make self admin', 'denied', 'authenticated', v_a, 'update public.profiles set role = ''admin''');
  perform pg_temp.expect('admin cannot change roles from the site', 'denied', 'authenticated', v_admin,
    format('update public.profiles set role = ''admin'' where id = %L', v_a));
  perform pg_temp.expect('service_role key cannot change roles', 'denied', 'service_role', null,
    format('update public.profiles set role = ''admin'' where id = %L', v_a));

  -- المحتوى
  perform pg_temp.expect('customer cannot edit content', '0 rows', 'authenticated', v_a, 'update public.site_content set body = ''x''');
  perform pg_temp.expect('customer cannot add content', 'denied', 'authenticated', v_a,
    'insert into public.site_content (key, type, label, title) values (''x-test'', ''service'', ''x'', ''xx'')');
  perform pg_temp.expect('customer cannot delete content', '0 rows', 'authenticated', v_a, 'delete from public.site_content');
  perform pg_temp.expect('admin edits content', '1 rows', 'authenticated', v_admin,
    'update public.site_content set body = ''Test Brand'' where key = ''brand_name''');
  perform pg_temp.expect('visitor sees the edit', '1 rows', 'anon', null,
    'select 1 from public.site_content where key = ''brand_name'' and body = ''Test Brand''');
  perform pg_temp.expect('admin hides a template', '1 rows', 'authenticated', v_admin,
    format('update public.site_content set is_active = false where id = %L', v_service));
  perform pg_temp.expect('visitor does not see hidden template', '0 rows', 'anon', null,
    format('select 1 from public.site_content where id = %L', v_service));
  perform pg_temp.expect('admin cannot delete core texts', '0 rows', 'authenticated', v_admin,
    'delete from public.site_content where type = ''text''');
  perform pg_temp.expect('customer cannot upload images', 'denied', 'authenticated', v_a,
    'insert into storage.objects (bucket_id, name) values (''site-media'', ''x.png'')');

  -- الأدمن والسجلات
  perform pg_temp.expect('admin updates an order', '1 rows', 'authenticated', v_admin,
    format('update public.orders set status = ''in_progress'', admin_note = ''hello'' where id = %L', v_order));
  perform pg_temp.expect_true('order_history has creation and update',
    (select count(*) = 2 from public.order_history where order_id = v_order)
    and exists (select 1 from public.order_history where order_id = v_order and action = 'updated'
      and old_status = 'pending' and new_status = 'in_progress' and changed_by = v_admin and changed_by_role = 'admin'
      and changes -> 'admin_note' ->> 'new' = 'hello'));
  perform pg_temp.expect_true('audit_logs has who, before and after',
    exists (select 1 from public.audit_logs where table_name = 'orders' and record_id = v_order::text
      and actor_email = 'admin@test.invalid' and old_value ->> 'status' = 'pending' and new_value ->> 'status' = 'in_progress')
    and exists (select 1 from public.audit_logs where table_name = 'site_content'
      and actor_email = 'admin@test.invalid' and new_value ->> 'body' = 'Test Brand'));
  perform pg_temp.expect_true('customer actions are not in audit_logs',
    not exists (select 1 from public.audit_logs where actor_id = v_a));
  perform pg_temp.expect('customer cannot read audit_logs', '0 rows', 'authenticated', v_a, 'select * from public.audit_logs');

  -- سجل الدخول
  perform private.set_login_log_secret('test-secret-test-secret-test-secret');
  perform pg_temp.expect('login log refuses a wrong secret', 'denied', 'anon', null,
    'select public.record_login(''wrong'', ''a@test.invalid'', true, null, ''password'', ''203.0.113.9'', ''UA'', ''Device'')');
  for i in 1..5 loop
    perform pg_temp.expect('failed login is recorded', '1 rows', 'anon', null,
      'select public.record_login(''test-secret-test-secret-test-secret'', ''A@test.invalid'', false, ''invalid_credentials'', ''password'', ''203.0.113.9'', ''UA'', ''Device'')');
  end loop;
  perform pg_temp.expect_true('login log has user, time and device',
    (select count(*) = 5 from public.login_logs where user_id = v_a and email = 'a@test.invalid'
      and not success and device = 'Device' and created_at is not null));
  perform pg_temp.expect_true('sixth attempt is blocked',
    not public.begin_login('test-secret-test-secret-test-secret', 'a@test.invalid', '203.0.113.9', 'UA', 'Device'));
  perform pg_temp.expect_true('another device is not blocked',
    public.begin_login('test-secret-test-secret-test-secret', 'a@test.invalid', '203.0.113.10', 'UA', 'Device'));
  perform pg_temp.expect('customer cannot read login_logs', '0 rows', 'authenticated', v_a, 'select * from public.login_logs');
  perform pg_temp.expect('visitor cannot set the log secret', 'denied', 'anon', null,
    'select private.set_login_log_secret(''another-secret-another-secret-another'')');

  -- لا أحد يعدّل السجلات أو يحذفها
  declare
    t text;
    r text;
  begin
    foreach t in array array['order_history', 'login_logs', 'audit_logs'] loop
      foreach r in array array['authenticated', 'service_role', 'postgres'] loop
        perform pg_temp.expect(r || ' cannot edit ' || t, 'denied', r, v_admin, format('update public.%I set created_at = now()', t));
        perform pg_temp.expect(r || ' cannot delete ' || t, 'denied', r, v_admin, format('delete from public.%I', t));
        perform pg_temp.expect(r || ' cannot truncate ' || t, 'denied', r, v_admin, format('truncate public.%I', t));
      end loop;
    end loop;
  end;

  -- الحظر
  perform pg_temp.expect('customer cannot change own block status', 'denied', 'authenticated', v_a, 'update public.profiles set is_blocked = true');
  perform pg_temp.expect('admin blocks a customer', '1 rows', 'authenticated', v_admin,
    format('update public.profiles set is_blocked = true where id = %L', v_b));
  perform pg_temp.expect('admin cannot be blocked', 'denied', 'authenticated', v_admin,
    format('update public.profiles set is_blocked = true where id = %L', v_admin));
  update public.site_content set is_active = true where id = v_service;
  perform pg_temp.expect('blocked customer cannot order', 'denied', 'authenticated', v_b,
    format('insert into public.orders (content_id, customer_phone, details) values (%L, ''0500000001'', ''some details here'')', v_service));

  -- حذف الحساب لا يحذف الطلب ولا سجله
  delete from auth.users where id = v_a;
  perform pg_temp.expect_true('deleting an account keeps the order and its history',
    exists (select 1 from public.orders where id = v_order and customer_id is null)
    and (select count(*) = 3 from public.order_history where order_id = v_order));

  perform pg_temp.expect_true('RLS is enabled on every public table',
    not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity));

  select count(*), string_agg(format('- %s: expected %s, got %s', name, expected, got), e'\n' order by n)
      filter (where got is distinct from expected)
    into v_total, v_failed from results;
  if v_failed is null then
    raise exception 'PASSED: all % checks. Test data was rolled back.', v_total;
  end if;
  raise exception e'FAILED (of % checks):\n%', v_total, v_failed;
end;
$test$;
