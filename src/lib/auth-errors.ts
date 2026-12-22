import type { AuthError } from "@supabase/supabase-js";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  email_not_confirmed: "لم تؤكد بريدك بعد. افتح رابط التأكيد في الرسالة التي وصلتك، ثم سجّل الدخول.",
  weak_password: "كلمة المرور ضعيفة. اختر كلمة أطول تجمع بين الحروف والأرقام.",
  same_password: "اختر كلمة مرور مختلفة عن الحالية.",
  email_address_invalid: "هذا البريد غير مقبول. تأكد من كتابته أو استخدم بريداً آخر.",
  signup_disabled: "التسجيل متوقف حالياً. تواصل معنا لإنشاء حساب.",
  over_request_rate_limit: "محاولات كثيرة خلال وقت قصير. انتظر بضع دقائق ثم حاول مجدداً.",
  over_email_send_rate_limit: "أرسلنا رسائل كثيرة خلال وقت قصير. انتظر قليلاً ثم حاول مجدداً.",
  email_address_not_authorized:
    "خدمة البريد في الموقع غير مفعّلة بعد، فلم نتمكن من إرسال الرسالة. تواصل معنا لنساعدك.",
};

export const authErrorMessage = (error: AuthError): string =>
  MESSAGES[error.code ?? ""] ?? "تعذر تنفيذ الطلب الآن. حاول مجدداً بعد قليل.";
