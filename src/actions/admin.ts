"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import type { ContentType } from "@/lib/db";
import {
  email,
  fieldErrors,
  formValues,
  fullName,
  longText,
  optionalPhone,
  optionalPrice,
  type FormState,
} from "@/lib/form";
import { toLatinDigits } from "@/lib/format";
import { CONTENT_LABEL, isOrderStatus, ORDER_STATUSES } from "@/lib/labels";
import { requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";

// كل دالة هنا تبدأ بـ requireAdmin، وقاعدة البيانات تتحقق من الدور مرة ثانية عبر RLS.
// التغييرات تُسجَّل في audit_logs و order_history بواسطة triggers، لا من هنا.

/** يحذف كل الصفحات المحفوظة في المتصفح، فيظهر التعديل في اللوحة والموقع فوراً. */
const refreshSite = () => revalidatePath("/", "layout");

const saved = (message = "تم الحفظ."): FormState => ({ ok: true, message });

function failed(
  action: string,
  error: { code?: string; message: string },
  values?: FormState["values"],
): FormState {
  console.error(`${action}:`, error.code, error.message);
  return { message: "تعذر الحفظ. حدّث الصفحة ثم حاول مجدداً.", values };
}

// ---------------------------------------------------------------------------
// الطلبات
// ---------------------------------------------------------------------------

const orderSchema = z.object({
  status: z.string().refine(isOrderStatus, "اختر حالة من القائمة"),
  price: optionalPrice,
  admin_note: longText(2000),
});

export async function updateOrder(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const values = formValues(formData, ["status", "price", "admin_note"]);
  const parsed = orderSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const { price, admin_note } = parsed.data;
  const status = ORDER_STATUSES.find((name) => name === parsed.data.status);
  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status, price, admin_note })
    .eq("id", id)
    .select("id")
    .single();
  if (error) return failed("updateOrder", error, values);
  refreshSite();
  return saved();
}

export async function deleteOrder(id: string): Promise<void> {
  await requireAdmin();
  const supabase = await createClient();
  await supabase.from("orders").delete().eq("id", id).select("id").single().throwOnError();
  refreshSite();
  redirect("/admin/orders");
}

// ---------------------------------------------------------------------------
// العملاء
// ---------------------------------------------------------------------------

const customerSchema = z.object({ full_name: fullName, phone: optionalPhone });

export async function updateCustomer(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const values = formValues(formData, ["full_name", "phone"]);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", id).select("id").single();
  if (error) return failed("updateCustomer", error, values);
  refreshSite();
  return saved();
}

export async function setCustomerBlocked(id: string, blocked: boolean): Promise<void> {
  await requireAdmin();
  const supabase = await createClient();
  await supabase
    .from("profiles")
    .update({ is_blocked: blocked })
    .eq("id", id)
    .select("id")
    .single()
    .throwOnError();
  refreshSite();
}

// ---------------------------------------------------------------------------
// محتوى الموقع
// ---------------------------------------------------------------------------

const TEXT_RULES: Record<string, z.ZodType<string>> = {
  brand_name: longText(60).min(2, "اكتب اسم الموقع"),
  hero_title: longText(120).min(2, "اكتب العنوان الرئيسي"),
  contact_whatsapp: z
    .string()
    .transform((value) => toLatinDigits(value).replace(/\D/g, "").replace(/^00/, ""))
    .pipe(z.string().regex(/^(\d{8,15})?$/, "اكتب الرقم مع رمز الدولة، مثل 905551234567")),
  contact_phone: optionalPhone,
  contact_complaints: optionalPhone,
  contact_telegram: z
    .string()
    .trim()
    .transform((value) => value.replace(/^(https?:\/\/)?t\.me\/|^@/, ""))
    .pipe(z.string().regex(/^([A-Za-z0-9_]{5,32})?$/, "اكتب اسم المستخدم فقط، بلا مسافات")),
  contact_email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || email.safeParse(value).success,
      "اكتب بريداً صحيحاً مثل name@example.com",
    ),
};

/** يحفظ نصوص قسم كامل دفعة واحدة، ويحدّث ما تغيّر منها فقط. */
export async function saveTexts(section: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("site_content")
    .select("id, key, body")
    .eq("type", "text")
    .eq("section", section)
    .throwOnError();

  const values = formValues(
    formData,
    rows.map((row) => row.key),
  );
  const errors: Record<string, string> = {};
  const changes: { id: string; body: string }[] = [];
  for (const row of rows) {
    const parsed = (TEXT_RULES[row.key] ?? longText(2000)).safeParse(values[row.key].replace(/\r\n/g, "\n"));
    if (!parsed.success) errors[row.key] = parsed.error.issues[0].message;
    else if (parsed.data !== row.body) changes.push({ id: row.id, body: parsed.data });
  }
  if (Object.keys(errors).length > 0) return { errors, values };
  if (changes.length === 0) return saved("لا توجد تغييرات لحفظها.");

  for (const { id, body } of changes) {
    const { error } = await supabase.from("site_content").update({ body }).eq("id", id).select("id").single();
    if (error) return failed("saveTexts", error, values);
  }
  refreshSite();
  return saved("تم الحفظ، والتعديل ظاهر في الموقع الآن.");
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** يرفع الصورة المختارة ويعيد رابطها، أو يعيد الرابط المكتوب إذا لم تُختر صورة. */
async function resolveImage(formData: FormData): Promise<{ url: string } | { error: string }> {
  const file = formData.get("image_file");
  const typed = String(formData.get("image_url") ?? "").trim();
  if (!(file instanceof File) || file.size === 0) {
    if (typed && !/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1):|\/)/.test(typed)) {
      return { error: "رابط الصورة يجب أن يبدأ بـ https://" };
    }
    return { url: typed };
  }

  const extension = IMAGE_TYPES[file.type];
  if (!extension) return { error: "ارفع صورة بصيغة JPG أو PNG أو WebP أو AVIF" };
  if (file.size > 4 * 1024 * 1024) return { error: "حجم الصورة أكبر من 4MB" };

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from("site-media")
    .upload(`${crypto.randomUUID()}.${extension}`, file, {
      contentType: file.type,
      cacheControl: "31536000",
    });
  if (error) {
    console.error("upload:", error.message);
    return { error: "تعذر رفع الصورة. حاول مجدداً." };
  }
  return { url: supabase.storage.from("site-media").getPublicUrl(data.path).data.publicUrl };
}

export async function saveImage(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const values = formValues(formData, ["image_url"]);
  const image = await resolveImage(formData);
  if ("error" in image) return { errors: { image: image.error }, values };

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_content")
    .update({ image_url: image.url })
    .eq("id", id)
    .select("id")
    .single();
  if (error) return failed("saveImage", error, values);
  refreshSite();
  return saved("تم الحفظ، والصورة ظاهرة في الموقع الآن.");
}

const itemSchema = z.object({
  title: longText(160).min(2, "اكتب العنوان"),
  body: longText(2000),
  category: longText(40),
  price: optionalPrice,
  link_url: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (value.startsWith("https://") && URL.canParse(value)),
      "اكتب رابطاً كاملاً يبدأ بـ https://",
    ),
  sort_order: z
    .string()
    .transform((value) => toLatinDigits(value).trim() || "0")
    .pipe(
      z
        .string()
        .regex(/^-?\d{1,6}$/, "اكتب رقماً صحيحاً")
        .transform(Number),
    ),
});

type ItemType = Extract<ContentType, "service" | "template" | "step">;
const isItemType = (type: string): type is ItemType => ["service", "template", "step"].includes(type);

/** يضيف خدمة أو قالباً أو خطوة عندما تكون id فارغة، ويعدّلها عندما تكون موجودة. */
export async function saveItem(
  target: { id?: string; type: string },
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const { id, type } = target;
  if (!isItemType(type)) notFound();

  const values = formValues(formData, [...Object.keys(itemSchema.shape), "image_url", "is_active"]);
  const parsed = itemSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  const image = await resolveImage(formData);
  if ("error" in image) return { errors: { image: image.error }, values };

  const row = { ...parsed.data, image_url: image.url, is_active: values.is_active === "on" };
  const supabase = await createClient();
  const table = supabase.from("site_content");
  const { error } = await (
    id
      ? table.update(row).eq("id", id)
      : table.insert({
          ...row,
          type,
          key: `${type}-${crypto.randomUUID().slice(0, 8)}`,
          section: `${type}s`,
          label: CONTENT_LABEL[type],
        })
  )
    .select("id")
    .single();
  if (error) return failed("saveItem", error, values);
  refreshSite();
  redirect(`/admin/content?tab=${type}`);
}

export async function setItemActive(id: string, active: boolean): Promise<void> {
  await requireAdmin();
  const supabase = await createClient();
  await supabase
    .from("site_content")
    .update({ is_active: active })
    .eq("id", id)
    .select("id")
    .single()
    .throwOnError();
  refreshSite();
}

export async function deleteItem(id: string): Promise<void> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_content")
    .delete()
    .eq("id", id)
    .select("type")
    .single()
    .throwOnError();
  refreshSite();
  redirect(`/admin/content?tab=${data.type}`);
}
