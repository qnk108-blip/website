-- WA Studio — الصلاحيات (RLS + Grants)
-- طبقتان: الـ Grants تحدد الأعمدة والعمليات المسموحة، وRLS تحدد الصفوف.
-- ---------------------------------------------------------------------------

-- المخطط الخاص: لا شيء متاح فيه إلا دالة is_admin التي تحتاجها السياسات.
revoke all on schema private from public;
revoke all on all tables in schema private from public, anon, authenticated, service_role;
revoke all on all functions in schema private from public, anon, authenticated, service_role;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

-- Supabase يمنح كل الصلاحيات افتراضياً لأدوار الـ API، فنسحبها ثم نمنح المطلوب فقط.
revoke all on
  public.profiles, public.site_content, public.orders,
  public.order_history, public.login_logs, public.audit_logs
from anon, authenticated;

-- السجلات لا يكتبها أحد مباشرة، ولا حتى service_role.
revoke insert, update, delete, truncate on
  public.order_history, public.login_logs, public.audit_logs
from service_role;

revoke all on function
  public.begin_login(text, text, text, text, text),
  public.record_login(text, text, boolean, text, text, text, text, text)
from public, anon, authenticated, service_role;
grant execute on function
  public.begin_login(text, text, text, text, text),
  public.record_login(text, text, boolean, text, text, text, text, text)
to anon;

alter table public.profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.orders enable row level security;
alter table public.order_history enable row level security;
alter table public.login_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table private.app_secrets enable row level security;

-- ---------------------------------------------------------------------------
-- profiles: كل عميل يرى بياناته فقط. لا أحد يملك صلاحية تعديل عمود role.
-- ---------------------------------------------------------------------------
grant select on public.profiles to authenticated;
grant update (full_name, phone, is_blocked) on public.profiles to authenticated;

create policy "profiles: own row or admin can read"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "profiles: own row or admin can update"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- site_content: الزوار يقرؤون المنشور، والأدمن يدير كل شيء.
-- ---------------------------------------------------------------------------
grant select on public.site_content to anon, authenticated;
grant insert (key, type, section, label, title, body, image_url, link_url, category, price, sort_order, is_active)
  on public.site_content to authenticated;
grant update (title, body, image_url, link_url, category, price, sort_order, is_active)
  on public.site_content to authenticated;
grant delete on public.site_content to authenticated;

create policy "site_content: published content is public"
  on public.site_content for select to anon, authenticated
  using (is_active or (select private.is_admin()));

create policy "site_content: admin can insert"
  on public.site_content for insert to authenticated
  with check ((select private.is_admin()));

create policy "site_content: admin can update"
  on public.site_content for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- نصوص وصور الواجهة الأساسية تُعدَّل ولا تُحذف، لأن الموقع يعتمد على وجودها.
create policy "site_content: admin can delete list items"
  on public.site_content for delete to authenticated
  using ((select private.is_admin()) and type in ('service', 'template', 'step'));

-- ---------------------------------------------------------------------------
-- orders: العميل ينشئ طلباً ويقرأ طلباته فقط. الحالة والسعر والرد للأدمن.
-- ---------------------------------------------------------------------------
grant select, delete on public.orders to authenticated;
grant insert (content_id, customer_phone, details) on public.orders to authenticated;
grant update (status, price, admin_note) on public.orders to authenticated;

create policy "orders: own orders or admin can read"
  on public.orders for select to authenticated
  using (customer_id = (select auth.uid()) or (select private.is_admin()));

create policy "orders: customer creates own order"
  on public.orders for insert to authenticated
  with check (customer_id = (select auth.uid()));

create policy "orders: admin can update"
  on public.orders for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "orders: admin can delete"
  on public.orders for delete to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- السجلات: قراءة فقط.
-- ---------------------------------------------------------------------------
grant select on public.order_history, public.login_logs, public.audit_logs to authenticated;

create policy "order_history: own orders or admin can read"
  on public.order_history for select to authenticated
  using (customer_id = (select auth.uid()) or (select private.is_admin()));

create policy "login_logs: admin can read"
  on public.login_logs for select to authenticated
  using ((select private.is_admin()));

create policy "audit_logs: admin can read"
  on public.audit_logs for select to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- تخزين صور الموقع: القراءة عامة عبر الرابط، والرفع والحذف للأدمن فقط.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media', 'site-media', true, 4194304,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "site-media: admin can list"
  on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));

create policy "site-media: admin can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select private.is_admin()));

create policy "site-media: admin can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));
