import { z } from "zod";
import { toLatinDigits } from "./format";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** القيم التي كتبها المستخدم، حتى لا تضيع عند وجود خطأ. */
  values?: Record<string, string>;
};

export function formValues(formData: FormData, names: string[]): Record<string, string> {
  return Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "")]));
}

/** أول رسالة خطأ لكل حقل. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return errors;
}

const text = (max: number) =>
  z.string({ error: "هذا الحقل مطلوب" }).trim().max(max, `الحد الأقصى ${max} حرفاً`);

export const fullName = text(100).min(2, "اكتب اسمك الكامل");
export const email = z
  .string({ error: "اكتب بريدك الإلكتروني" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "اكتب بريداً صحيحاً مثل name@example.com" }).max(320));
const PHONE = /^\+?[\d\s()-]{6,24}$/;
const PHONE_ERROR = "اكتب رقماً صحيحاً مع رمز الدولة، مثل ‎+90 555 123 4567";
const phoneText = z.string({ error: "اكتب رقم الهاتف" }).transform((value) => toLatinDigits(value).trim());
export const phone = phoneText.pipe(z.string().regex(PHONE, PHONE_ERROR));

// الحقول الاختيارية تُكتب بـ refine لا بـ z.union، لأن union يستبدل الرسالة برسالة عامة بالإنجليزية.
export const optionalPhone = phoneText.pipe(
  z.string().refine((value) => value === "" || PHONE.test(value), PHONE_ERROR),
);
export const newPassword = z
  .string({ error: "اكتب كلمة المرور" })
  .min(8, "كلمة المرور 8 أحرف على الأقل")
  .max(72, "كلمة المرور 72 حرفاً على الأكثر");
export const longText = text;
export const optionalPrice = z
  .string()
  .transform((value) =>
    toLatinDigits(value)
      .replace(/[,٬$\s]/g, "")
      .replace("٫", "."),
  )
  .pipe(z.string().regex(/^(\d{1,8}(\.\d{1,2})?)?$/, "اكتب السعر أرقاماً فقط، مثل 299"))
  .transform((value) => (value === "" ? null : Number(value)));
