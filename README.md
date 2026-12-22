# WA Studio

موقع عربي لبيع قوالب المواقع وخدمات التطوير، مع حسابات للعملاء ولوحة تحكم كاملة.
مبني بـ Next.js و Supabase، ومنشور على Vercel.

| المسار | ما فيه |
| --- | --- |
| `/` | القوالب والخدمات وخطوات الشراء والتواصل. كل المحتوى من جدول `site_content` |
| `/signup` `/login` `/forgot-password` | التسجيل والدخول واستعادة كلمة المرور |
| `/order` | نموذج طلب خدمة أو قالب |
| `/orders` | طلبات العميل وحالاتها |
| `/admin` | لوحة التحكم. لغير الأدمن تظهر صفحة 404 |

## التشغيل على جهازك

```bash
npm install
cp .env.example .env.local   # ثم املأ القيم
npm run dev
```

للفحص قبل الرفع: `npm run typecheck && npm run lint && npm run build`

## متغيرات البيئة

تُضاف في Vercel من **Settings > Environment Variables**. لا تكتب أي قيمة منها في الكود.

| المتغير | من أين |
| --- | --- |
| `SUPABASE_URL` | Supabase > Project Settings > API |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase > Project Settings > API Keys (يبدأ بـ `sb_publishable_`) |
| `LOGIN_LOG_SECRET` | نص عشوائي من 32 حرفاً أو أكثر: `openssl rand -hex 32` |
| `SITE_URL` | للتشغيل المحلي فقط. على Vercel يُستخدم دومين الإنتاج تلقائياً |

الموقع لا يحتاج مفتاح `service_role` ولا يستخدمه.

عند تغيير `LOGIN_LOG_SECRET` سجّله في قاعدة البيانات من SQL Editor، وإلا توقف تسجيل الدخول:

```sql
select private.set_login_log_secret('القيمة نفسها الموجودة في Vercel');
```

## قاعدة البيانات

ملفات `supabase/migrations` تنشئ كل شيء بالترتيب: الجداول، ثم الدوال والسجلات، ثم الصلاحيات، ثم المحتوى الأولي.
لمشروع Supabase جديد: `npx supabase link` ثم `npx supabase db push`، أو الصق الملفات بالترتيب في SQL Editor.

| الجدول | ما فيه | من يقرؤه |
| --- | --- | --- |
| `profiles` | بيانات العملاء والدور | صاحب الحساب والأدمن |
| `orders` | الطلبات وحالاتها | صاحب الطلب والأدمن |
| `order_history` | كل تغيير على أي طلب | صاحب الطلب والأدمن |
| `login_logs` | كل محاولة دخول: الوقت والجهاز و IP والسبب | الأدمن |
| `audit_logs` | كل تغيير من لوحة التحكم: من ومتى وقبل وبعد | الأدمن |
| `site_content` | نصوص الموقع وصوره وخدماته وقوالبه | الجميع |

لاختبار الصلاحيات شغّل `supabase/tests/permissions.sql` في SQL Editor. ينتهي بخطأ مقصود يبدأ بـ
`PASSED` أو `FAILED`، وبه تُمسح بيانات الاختبار كلها.

بعد تعديل الجداول حدّث الأنواع: `npx supabase gen types typescript --linked > src/lib/database.types.ts`

## إنشاء حساب الأدمن

1. في Supabase افتح **Authentication > Users > Add user > Create new user**.
2. اكتب البريد وكلمة مرور قوية، وفعّل **Auto Confirm User**، ثم **Create user**.
3. افتح **SQL Editor** وشغّل الأمر بعد تغيير البريد:

```sql
update public.profiles set role = 'admin'
where lower(email) = lower('you@example.com')
returning email, role;
```

4. إذا ظهر صف فيه `admin`، سجّل الدخول من `/login` وستفتح لوحة التحكم.

لسحب الصلاحية شغّل الأمر نفسه مع `'customer'`. تغيير الدور غير ممكن من الموقع ولا من الـ API.

## البريد (ضروري لتسجيل العملاء)

خدمة البريد المدمجة في Supabase ترسل فقط إلى أعضاء فريق المشروع. قبل استقبال العملاء فعّل
**Custom SMTP** من [إعدادات SMTP](https://supabase.com/dashboard/project/_/auth/smtp):

| الخانة | Resend (يحتاج دوميناً موثقاً) | Gmail (بلا دومين) |
| --- | --- | --- |
| Host | `smtp.resend.com` | `smtp.gmail.com` |
| Port | `465` | `465` |
| Username | `resend` | عنوان Gmail كاملاً |
| Password | مفتاح API من Resend | [كلمة مرور تطبيق](https://myaccount.google.com/apppasswords)، وتحتاج التحقق بخطوتين |
| Sender email | عنوان على دومينك الموثق | عنوان Gmail نفسه |

بعد الحفظ:

- **Email Templates:** الصق `supabase/templates/confirm-signup.html` في Confirm sign up،
  و `supabase/templates/reset-password.html` في Reset password. العنوان المقترح في أول سطر من كل ملف.
  بهذه القوالب يعمل الرابط من أي جهاز. بدونها يعمل فقط من المتصفح الذي طُلبت منه الرسالة.
- **Rate Limits:** الحد 30 رسالة في الساعة. ارفعه إذا زاد التسجيل.

## ربط الدومين

1. في Vercel: **Settings > Domains > Add Existing**، وأضف الدومين مع `www`.
2. عند مزوّد DNS أضف السجلات التي يعرضها Vercel، وعادةً تكون:

| Type | Name | Value |
| --- | --- | --- |
| `A` | `@` | `76.76.21.21` |
| `CNAME` | `www` | `cname.vercel-dns.com` |

3. احذف أي سجل `A` أو `AAAA` أو `CNAME` قديم على `@` و `www`. في Cloudflare اختر **DNS only** (السحابة الرمادية).
4. عندما يظهر **Valid Configuration** أعد النشر: **Deployments > Redeploy**. من هنا يأخذ الموقع عنوانه الجديد لروابط البريد.
5. في Supabase افتح **Authentication > URL Configuration**: ضع الدومين في **Site URL**، وأضف
   `https://الدومين/**` في **Redirect URLs**.

## الأمان

- RLS مفعّل على كل الجداول، والصلاحيات محددة على مستوى الأعمدة.
- دور الأدمن يُفحص على الخادم في كل صفحة وكل إجراء، ثم مرة ثانية في قاعدة البيانات.
- المتصفح لا يتصل بـ Supabase مباشرة، والجلسة في كوكي `httpOnly`.
- السجلات للإضافة فقط: قاعدة البيانات ترفض تعديلها أو حذفها لكل الأدوار.
- بعد 5 محاولات دخول خاطئة للبريد نفسه من العنوان نفسه يتوقف الدخول 15 دقيقة.
