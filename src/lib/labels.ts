import type { ContentType, OrderStatus } from "./db";
import { formatPrice } from "./format";

export const ORDER_STATUS: Record<OrderStatus, string> = {
  pending: "بانتظار المراجعة",
  reviewing: "قيد المراجعة",
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  cancelled: "ملغى",
};
export const ORDER_STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];
export const isOrderStatus = (value: string): value is OrderStatus => value in ORDER_STATUS;

export const CONTENT_LABEL: Record<ContentType, string> = {
  text: "نص",
  image: "صورة",
  service: "خدمة",
  template: "قالب",
  step: "خطوة",
};

export const SECTION: Record<string, string> = {
  general: "عام",
  hero: "الواجهة الرئيسية",
  services: "قسم الخدمات",
  templates: "قسم القوالب",
  steps: "قسم الخطوات",
  contact: "التواصل",
  footer: "أسفل الموقع",
};

export const TABLE: Record<string, string> = {
  orders: "الطلبات",
  profiles: "العملاء",
  site_content: "محتوى الموقع",
};

export const ACTION: Record<string, string> = {
  insert: "إضافة",
  update: "تعديل",
  delete: "حذف",
  created: "إنشاء",
  updated: "تعديل",
  deleted: "حذف",
};

export const CHANGED_BY: Record<string, string> = {
  customer: "العميل",
  admin: "الإدارة",
  system: "Supabase",
};

export const FIELD: Record<string, string> = {
  status: "الحالة",
  price: "السعر",
  admin_note: "الرد على العميل",
  full_name: "الاسم",
  phone: "الهاتف",
  email: "البريد",
  role: "الدور",
  is_blocked: "الحظر",
  title: "العنوان",
  body: "النص",
  image_url: "الصورة",
  link_url: "رابط المعاينة",
  category: "التصنيف",
  sort_order: "الترتيب",
  is_active: "ظاهر في الموقع",
  customer_id: "حساب العميل",
  customer_name: "اسم العميل",
  customer_email: "بريد العميل",
  customer_phone: "هاتف العميل",
  content_id: "الخدمة المرتبطة",
  item_title: "الخدمة",
  item_type: "النوع",
  details: "التفاصيل",
  order_number: "رقم الطلب",
  key: "المعرّف",
  type: "النوع",
  section: "القسم",
  label: "التسمية",
};

const ROLE: Record<string, string> = { admin: "أدمن", customer: "عميل" };
export const roleLabel = (role: string) => ROLE[role] ?? role;

export const LOGIN_METHOD: Record<string, string> = {
  password: "كلمة المرور",
  email_link: "رابط تأكيد البريد",
  recovery: "رابط استعادة كلمة المرور",
};

const LOGIN_FAILURE: Record<string, string> = {
  invalid_credentials: "بريد أو كلمة مرور خاطئة",
  email_not_confirmed: "البريد غير مؤكد",
  rate_limited: "محاولات كثيرة، تم الإيقاف مؤقتاً",
  over_request_rate_limit: "تجاوز حد الطلبات في Supabase",
  blocked: "حساب محظور",
};
export const loginFailure = (reason: string | null) => (reason ? (LOGIN_FAILURE[reason] ?? reason) : "");

/** قيمة حقل من السجلات كما يقرؤها الأدمن. */
export function displayValue(field: string, value: unknown): string {
  if (value === null || value === undefined || value === "") return "فارغ";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (field === "status" && isOrderStatus(String(value))) return ORDER_STATUS[value as OrderStatus];
  if (field === "role") return roleLabel(String(value));
  if ((field === "type" || field === "item_type") && String(value) in CONTENT_LABEL) {
    return CONTENT_LABEL[value as ContentType];
  }
  if (field === "price") return formatPrice(Number(value));
  return String(value);
}
