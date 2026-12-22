-- WA Studio — المحتوى الأولي (من نموذج الموقع). كله قابل للتعديل من لوحة التحكم.
-- ---------------------------------------------------------------------------

-- إدخال المحتوى الأولي ليس تغييراً من لوحة التحكم، فلا نسجله في audit_logs.
alter table public.site_content disable trigger audit_site_content;

insert into public.site_content (key, type, section, label, body, sort_order) values
  ('brand_name', 'text', 'general', 'اسم الموقع', 'WA Studio', 10),
  ('tagline', 'text', 'general', 'الوصف المختصر (يظهر في عنوان المتصفح)', 'متجر مواقع ويب احترافية', 20),
  ('hero_title', 'text', 'hero', 'العنوان الرئيسي', 'ابنِ حضورك الرقمي', 10),
  ('hero_highlight', 'text', 'hero', 'السطر المميز من العنوان', 'بأفضل الأسعار', 20),
  ('hero_description', 'text', 'hero', 'الوصف تحت العنوان', 'متجر متخصص في بيع مواقع ويب جاهزة وديناميكية عالية الجودة. اختر قالبك وابدأ مشروعك خلال ساعات.', 30),
  ('hero_cta', 'text', 'hero', 'نص الزر الأساسي', 'تصفح القوالب', 40),
  ('hero_cta_order', 'text', 'hero', 'نص زر الطلب', 'اطلب خدمة', 50),
  ('services_title', 'text', 'services', 'عنوان قسم الخدمات', 'خدماتنا', 10),
  ('services_description', 'text', 'services', 'وصف قسم الخدمات', 'لا تجد ما تريده بين القوالب الجاهزة؟ نبنيه لك من الصفر حسب متطلبات مشروعك.', 20),
  ('templates_title', 'text', 'templates', 'عنوان قسم القوالب', 'قوالب مواقع جاهزة', 10),
  ('templates_description', 'text', 'templates', 'وصف قسم القوالب', 'اختر من بين مجموعة متنوعة من القوالب الاحترافية الجاهزة للتخصيص والتسليم السريع', 20),
  ('steps_title', 'text', 'steps', 'عنوان قسم الخطوات', 'كيف تشتري موقعك؟', 10),
  ('contact_title', 'text', 'contact', 'عنوان قسم التواصل', 'تواصل معنا', 10),
  ('contact_description', 'text', 'contact', 'وصف قسم التواصل', 'نحن هنا لمساعدتك في اختيار أو تخصيص موقعك المثالي', 20),
  ('contact_whatsapp', 'text', 'contact', 'رقم واتساب مع رمز الدولة (بدون +)', '306998603493', 30),
  ('contact_phone', 'text', 'contact', 'رقم هاتف للتواصل', '', 40),
  ('contact_complaints', 'text', 'contact', 'رقم الشكاوى', '', 50),
  ('contact_telegram', 'text', 'contact', 'اسم مستخدم تيليجرام (بدون @)', '', 60),
  ('contact_email', 'text', 'contact', 'البريد الإلكتروني للتواصل', '', 70),
  ('footer_text', 'text', 'footer', 'نص أسفل الموقع', 'جميع الحقوق محفوظة. متجر مواقع ويب احترافية.', 10);

insert into public.site_content (key, type, section, label, image_url, sort_order) values
  ('logo', 'image', 'general', 'شعار الموقع', '/brand/logo.webp', 30),
  ('hero_image', 'image', 'hero', 'صورة الواجهة الرئيسية', '/brand/logo.webp', 60);

insert into public.site_content (key, type, section, label, title, body, sort_order) values
  ('service-company-website', 'service', 'services', 'خدمة', 'تطوير موقع شركة', 'موقع تعريفي يعرض خدماتك وأعمالك وطرق التواصل معك، ويعمل بسلاسة على الجوال.', 10),
  ('service-online-store', 'service', 'services', 'خدمة', 'متجر إلكتروني', 'متجر كامل بعرض المنتجات والسلة واستقبال الطلبات ولوحة لإدارتها.', 20),
  ('service-web-app', 'service', 'services', 'خدمة', 'تطبيق ويب ولوحة تحكم', 'نظام مخصص لعملك: حسابات مستخدمين وصلاحيات ولوحة تحكم وقاعدة بيانات.', 30),
  ('service-security-audit', 'service', 'services', 'خدمة', 'مراجعة أمان وتحسين أداء', 'نفحص موقعك الحالي، ونصلح الثغرات، ونسرّع التحميل، ونسلّمك تقريراً بما تم.', 40);

insert into public.site_content (key, type, section, label, title, body, price, category, image_url, sort_order) values
  ('template-modern-store', 'template', 'templates', 'قالب', 'متجر إلكتروني عصري', 'متجر كامل مع سلة ودفع ولوحة تحكم', 299, 'متاجر إلكترونية', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop', 10),
  ('template-business', 'template', 'templates', 'قالب', 'موقع شركة احترافي', 'تصميم كلاسيكي أنيق للشركات والخدمات', 199, 'شركات', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=400&fit=crop', 20),
  ('template-blog', 'template', 'templates', 'قالب', 'مدونة شخصية فاخرة', 'مدونة أنيقة مع نظام مقالات وتصنيفات', 149, 'مدونات', 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&h=400&fit=crop', 30),
  ('template-photographer', 'template', 'templates', 'قالب', 'معرض أعمال للمصورين', 'معرض صور تفاعلي مع فلترة وتصميم مميز', 179, 'معارض أعمال', 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=600&h=400&fit=crop', 40),
  ('template-landing', 'template', 'templates', 'قالب', 'صفحة هبوط للمنتجات', 'صفحة هبوط عالية التحويل مع نموذج طلب', 99, 'صفحات هبوط', 'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=600&h=400&fit=crop', 50),
  ('template-fashion', 'template', 'templates', 'قالب', 'متجر أزياء متكامل', 'متجر أزياء مع فلترة مقاسات وألوان ونظام تقييم', 349, 'متاجر إلكترونية', 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop', 60),
  ('template-restaurant', 'template', 'templates', 'قالب', 'موقع مطعم وحجوزات', 'قائمة طعام تفاعلية + نظام حجوزات طاولات', 229, 'شركات', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop', 70),
  ('template-courses', 'template', 'templates', 'قالب', 'منصة دورات أونلاين', 'منصة تعليمية مع فيديوهات وتقدم طلاب', 399, 'شركات', 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=600&h=400&fit=crop', 80);

insert into public.site_content (key, type, section, label, title, body, sort_order) values
  ('step-choose', 'step', 'steps', 'خطوة', 'اختر القالب', 'تصفح القوالب واختر التصميم المناسب لمشروعك', 10),
  ('step-order', 'step', 'steps', 'خطوة', 'أرسل طلبك', 'املأ نموذج الطلب من حسابك، ونتواصل معك لتأكيد التفاصيل', 20),
  ('step-receive', 'step', 'steps', 'خطوة', 'استلم موقعك', 'نسلمك الموقع جاهزًا مع التخصيص خلال أيام قليلة', 30);

alter table public.site_content enable trigger audit_site_content;
