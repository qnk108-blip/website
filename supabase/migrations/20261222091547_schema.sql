-- WA Studio — الجداول الأساسية
-- ---------------------------------------------------------------------------

-- مخطط خاص للدوال المساعدة. لا تعرضه واجهة Supabase API.
create schema if not exists private;

create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum ('pending', 'reviewing', 'in_progress', 'completed', 'cancelled');
create type public.content_type as enum ('text', 'image', 'service', 'template', 'step');

-- ---------------------------------------------------------------------------
-- profiles: بيانات العملاء والدور
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '' check (char_length(full_name) <= 100),
  phone text not null default '' check (char_length(phone) <= 30),
  role public.user_role not null default 'customer',
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_email_idx on public.profiles (lower(email));
create index profiles_created_at_idx on public.profiles (created_at desc);

-- ---------------------------------------------------------------------------
-- site_content: نصوص وصور وخدمات وقوالب الموقع
--   text  -> القيمة في body
--   image -> القيمة في image_url
--   service / template / step -> عنوان ووصف وسعر وصورة...
-- ---------------------------------------------------------------------------
create table public.site_content (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9_-]{2,80}$'),
  type public.content_type not null,
  section text not null default 'general' check (char_length(section) <= 40),
  label text not null check (char_length(label) between 1 and 120),
  title text not null default '' check (char_length(title) <= 160),
  body text not null default '' check (char_length(body) <= 2000),
  image_url text not null default ''
    check (char_length(image_url) <= 1000 and (image_url = '' or image_url ~ '^(https://|http://(localhost|127\.0\.0\.1):|/)')),
  link_url text not null default ''
    check (char_length(link_url) <= 1000 and (link_url = '' or link_url ~ '^https://')),
  category text not null default '' check (char_length(category) <= 40),
  price numeric(10, 2) check (price >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (type not in ('service', 'template', 'step') or char_length(title) >= 2)
);

create index site_content_type_idx on public.site_content (type, sort_order);

-- ---------------------------------------------------------------------------
-- orders: الطلبات وحالاتها
--   اسم العميل وبريده وعنوان الخدمة وسعرها نسخة محفوظة وقت الطلب،
--   فلا يتأثر الطلب إذا تغيّرت الخدمة أو حُذف الحساب لاحقاً.
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001) unique,
  customer_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null check (char_length(customer_phone) between 6 and 30),
  content_id uuid references public.site_content (id) on delete set null,
  item_type public.content_type not null check (item_type in ('service', 'template')),
  item_title text not null,
  details text not null check (char_length(details) between 10 and 3000),
  price numeric(10, 2) check (price >= 0),
  status public.order_status not null default 'pending',
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_created_at_idx on public.orders (created_at desc);
create index orders_content_idx on public.orders (content_id);

-- ---------------------------------------------------------------------------
-- السجلات. لا مفاتيح خارجية فيها عمداً: يبقى السجل حتى لو حُذف الطلب أو الحساب.
-- ---------------------------------------------------------------------------

-- order_history: كل تغيير على أي طلب
create table public.order_history (
  id bigint generated always as identity primary key,
  order_id uuid not null,
  order_number bigint not null,
  customer_id uuid,
  action text not null check (action in ('created', 'updated', 'deleted')),
  old_status public.order_status,
  new_status public.order_status,
  changes jsonb not null default '{}'::jsonb,
  changed_by uuid,
  changed_by_role text not null check (changed_by_role in ('customer', 'admin', 'system')),
  created_at timestamptz not null default now()
);

create index order_history_order_idx on public.order_history (order_id, id);
create index order_history_customer_idx on public.order_history (customer_id);

-- login_logs: كل محاولة دخول ناجحة أو فاشلة
create table public.login_logs (
  id bigint generated always as identity primary key,
  email text not null,
  user_id uuid,
  success boolean not null,
  failure_reason text,
  method text not null default 'password',
  ip text,
  user_agent text,
  device text,
  created_at timestamptz not null default now()
);

create index login_logs_email_idx on public.login_logs (email, created_at desc);
create index login_logs_ip_idx on public.login_logs (ip, created_at desc);

-- audit_logs: كل تغيير من لوحة التحكم (من، متى، القيمة قبل وبعد)
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_email text not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  table_name text not null,
  record_id text not null,
  record_label text not null default '',
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_table_idx on public.audit_logs (table_name, id desc);
create index audit_logs_record_idx on public.audit_logs (record_id);

-- ---------------------------------------------------------------------------
-- بصمة (hash) السر الذي يثبت أن كاتب سجل الدخول هو خادم الموقع.
-- السر نفسه لا يُخزَّن هنا، بل في Environment Variables فقط.
-- ---------------------------------------------------------------------------
create table private.app_secrets (
  name text primary key,
  secret_hash text not null,
  updated_at timestamptz not null default now()
);
