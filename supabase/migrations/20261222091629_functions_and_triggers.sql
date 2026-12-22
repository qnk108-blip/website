-- WA Studio — الدوال والـ triggers
-- ---------------------------------------------------------------------------

-- هل المستخدم الحالي أدمن؟ (تُستخدم في سياسات RLS)
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and not is_blocked
  );
$$;

-- ---------------------------------------------------------------------------
-- الحسابات
-- ---------------------------------------------------------------------------

-- إنشاء profile لكل مستخدم جديد. الدور دائماً customer،
-- ولا يُقرأ أبداً من بيانات التسجيل التي يرسلها المستخدم.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100),
    left(btrim(coalesce(new.raw_user_meta_data ->> 'phone', '')), 30)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function private.sync_user_email();

-- حارس الصلاحيات: أي طلب قادم من الموقع أو الـ API لا يستطيع تغيير الدور،
-- حتى لو كان صاحبه أدمن. تغيير الدور متاح فقط من SQL Editor في Supabase.
create function private.guard_profile_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated', 'service_role') then
    if new.role is distinct from old.role then
      raise exception 'role can only be changed from the Supabase SQL editor'
        using errcode = '42501';
    end if;
    if new.id is distinct from old.id
      or new.email is distinct from old.email
      or new.created_at is distinct from old.created_at then
      raise exception 'this field is read-only' using errcode = '42501';
    end if;
    if new.is_blocked is distinct from old.is_blocked
      and (old.role = 'admin' or not private.is_admin()) then
      raise exception 'not allowed to change account status' using errcode = '42501';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger guard_profile_update
  before update on public.profiles
  for each row execute function private.guard_profile_update();

create function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger touch_site_content
  before update on public.site_content
  for each row execute function private.touch_updated_at();

create trigger touch_orders
  before update on public.orders
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- الطلبات
-- ---------------------------------------------------------------------------

-- يملأ الخادم صاحب الطلب والعنوان والسعر والحالة بنفسه،
-- فلا يستطيع العميل إرسال سعر مختلف أو طلب باسم غيره.
create function private.prepare_order()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_profile public.profiles;
  v_item public.site_content;
begin
  select * into v_profile from public.profiles where id = v_uid;
  if not found or v_profile.is_blocked then
    raise exception 'account_not_allowed' using errcode = '42501';
  end if;

  select * into v_item
  from public.site_content
  where id = new.content_id and is_active and type in ('service', 'template');
  if not found then
    raise exception 'item_not_available' using errcode = 'P0001';
  end if;

  if (
    select count(*) from public.orders
    where customer_id = v_uid and created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'too_many_orders' using errcode = 'P0001';
  end if;

  new.customer_id := v_uid;
  new.customer_name := v_profile.full_name;
  new.customer_email := v_profile.email;
  new.item_type := v_item.type;
  new.item_title := v_item.title;
  new.price := v_item.price;
  new.status := 'pending';
  new.admin_note := '';
  return new;
end;
$$;

create trigger prepare_order
  before insert on public.orders
  for each row execute function private.prepare_order();

-- ---------------------------------------------------------------------------
-- كتابة السجلات
-- ---------------------------------------------------------------------------

-- يعيد الحقول التي تغيّرت فقط: {"status": {"old": "pending", "new": "completed"}}
create function private.changed_fields(p_old jsonb, p_new jsonb)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_object_agg(n.key, jsonb_build_object('old', p_old -> n.key, 'new', n.value)),
    '{}'::jsonb
  )
  from jsonb_each(p_new) as n
  where n.key <> 'updated_at'
    and (p_old -> n.key) is distinct from n.value;
$$;

create function private.log_order_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_changes jsonb := '{}'::jsonb;
  v_row public.orders;
begin
  if tg_op = 'UPDATE' then
    v_changes := private.changed_fields(to_jsonb(old), to_jsonb(new));
    if v_changes = '{}'::jsonb then
      return null;
    end if;
  end if;

  if tg_op = 'DELETE' then
    v_row := old;
  else
    v_row := new;
  end if;

  insert into public.order_history (
    order_id, order_number, customer_id, action, old_status, new_status,
    changes, changed_by, changed_by_role
  )
  values (
    v_row.id,
    v_row.order_number,
    v_row.customer_id,
    case tg_op when 'INSERT' then 'created' when 'UPDATE' then 'updated' else 'deleted' end,
    case when tg_op <> 'INSERT' then old.status end,
    case when tg_op <> 'DELETE' then new.status end,
    v_changes,
    v_uid,
    case
      when v_uid is null then 'system'
      when private.is_admin() then 'admin'
      else 'customer'
    end
  );
  return null;
end;
$$;

create trigger log_order_change
  after insert or update or delete on public.orders
  for each row execute function private.log_order_change();

-- يسجّل تغييرات الأدمن، وكذلك التغييرات اليدوية من SQL Editor (مثل منح دور admin).
-- أفعال العملاء على بياناتهم لا تُسجَّل هنا، والطلبات لها order_history.
create function private.log_admin_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_actor text;
  v_old jsonb;
  v_new jsonb;
  v_row jsonb;
  v_changes jsonb;
begin
  if v_uid is not null then
    select email into v_actor from public.profiles where id = v_uid and role = 'admin';
    if not found then
      return null;
    end if;
  elsif session_user in ('postgres', 'supabase_admin') then
    v_actor := 'SQL Editor (Supabase)';
  else
    return null;
  end if;

  if tg_op <> 'INSERT' then v_old := to_jsonb(old) - 'updated_at'; end if;
  if tg_op <> 'DELETE' then v_new := to_jsonb(new) - 'updated_at'; end if;
  v_row := coalesce(v_new, v_old);

  if tg_op = 'UPDATE' then
    v_changes := private.changed_fields(v_old, v_new);
    if v_changes = '{}'::jsonb then
      return null;
    end if;
    select jsonb_object_agg(c.key, c.value -> 'old'), jsonb_object_agg(c.key, c.value -> 'new')
      into v_old, v_new
      from jsonb_each(v_changes) as c;
  end if;

  insert into public.audit_logs (
    actor_id, actor_email, action, table_name, record_id, record_label, old_value, new_value
  )
  values (
    v_uid,
    v_actor,
    lower(tg_op),
    tg_table_name,
    v_row ->> 'id',
    case tg_table_name
      when 'orders' then '#' || (v_row ->> 'order_number') || ' ' || (v_row ->> 'item_title')
      when 'profiles' then v_row ->> 'email'
      else coalesce(nullif(v_row ->> 'title', ''), v_row ->> 'label')
    end,
    v_old,
    v_new
  );
  return null;
end;
$$;

create trigger audit_orders
  after insert or update or delete on public.orders
  for each row execute function private.log_admin_change();

-- إنشاء الـ profile يحدث عند التسجيل وليس من لوحة التحكم، لذلك لا يُسجَّل هنا.
create trigger audit_profiles
  after update or delete on public.profiles
  for each row execute function private.log_admin_change();

create trigger audit_site_content
  after insert or update or delete on public.site_content
  for each row execute function private.log_admin_change();

-- ---------------------------------------------------------------------------
-- السجلات للإضافة فقط: التعديل والحذف مرفوضان لكل الأدوار.
-- ---------------------------------------------------------------------------
create function private.forbid_log_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'logs are append-only' using errcode = '42501';
end;
$$;

create trigger order_history_append_only
  before update or delete on public.order_history
  for each row execute function private.forbid_log_change();
create trigger login_logs_append_only
  before update or delete on public.login_logs
  for each row execute function private.forbid_log_change();
create trigger audit_logs_append_only
  before update or delete on public.audit_logs
  for each row execute function private.forbid_log_change();

create trigger order_history_no_truncate
  before truncate on public.order_history
  for each statement execute function private.forbid_log_change();
create trigger login_logs_no_truncate
  before truncate on public.login_logs
  for each statement execute function private.forbid_log_change();
create trigger audit_logs_no_truncate
  before truncate on public.audit_logs
  for each statement execute function private.forbid_log_change();

-- ---------------------------------------------------------------------------
-- سجل الدخول: يكتبه خادم الموقع فقط بعد إثبات هويته بالسر LOGIN_LOG_SECRET.
-- ---------------------------------------------------------------------------
create function private.set_login_log_secret(p_secret text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if char_length(coalesce(p_secret, '')) < 32 then
    raise exception 'secret must be at least 32 characters';
  end if;
  insert into private.app_secrets (name, secret_hash)
  values ('login_log', encode(sha256(convert_to(p_secret, 'UTF8')), 'hex'))
  on conflict (name) do update
    set secret_hash = excluded.secret_hash, updated_at = now();
end;
$$;

create function private.assert_site_server(p_secret text)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.app_secrets
    where name = 'login_log'
      and secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  ) then
    raise exception 'invalid LOGIN_LOG_SECRET' using errcode = '42501';
  end if;
end;
$$;

-- تُستدعى قبل محاولة الدخول. تعيد false (وتسجّل المحاولة) إذا تجاوز
-- البريد من نفس الجهاز 5 محاولات خاطئة، أو تجاوز عنوان IP عشرين، خلال 15 دقيقة.
create function public.begin_login(
  p_secret text, p_email text, p_ip text, p_user_agent text, p_device text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := left(lower(btrim(coalesce(p_email, ''))), 320);
  v_ip text := left(p_ip, 64);
  v_email_fails integer;
  v_ip_fails integer;
begin
  perform private.assert_site_server(p_secret);

  select count(*) filter (where email = v_email), count(*)
    into v_email_fails, v_ip_fails
    from public.login_logs
    where ip = v_ip
      and failure_reason = 'invalid_credentials'
      and created_at > now() - interval '15 minutes';

  if v_email_fails >= 5 or v_ip_fails >= 20 then
    insert into public.login_logs (email, user_id, success, failure_reason, ip, user_agent, device)
    values (
      v_email,
      (select id from public.profiles where lower(email) = v_email limit 1),
      false, 'rate_limited', v_ip, left(p_user_agent, 500), left(p_device, 120)
    );
    return false;
  end if;
  return true;
end;
$$;

create function public.record_login(
  p_secret text, p_email text, p_success boolean, p_reason text, p_method text,
  p_ip text, p_user_agent text, p_device text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := left(lower(btrim(coalesce(p_email, ''))), 320);
begin
  perform private.assert_site_server(p_secret);

  insert into public.login_logs (
    email, user_id, success, failure_reason, method, ip, user_agent, device
  )
  values (
    v_email,
    (select id from public.profiles where lower(email) = v_email limit 1),
    p_success,
    case when p_success then null else left(coalesce(p_reason, 'unknown'), 60) end,
    left(coalesce(p_method, 'password'), 30),
    left(p_ip, 64),
    left(p_user_agent, 500),
    left(p_device, 120)
  );
end;
$$;
