"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { Tables } from "@/lib/db";
import { fieldErrors, formValues, longText, phone, type FormState } from "@/lib/form";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase";

const orderSchema = z.object({
  content_id: z.uuid({ error: "اختر الخدمة أو القالب" }),
  customer_phone: phone,
  details: longText(3000).min(10, "اكتب تفاصيل أكثر عن طلبك (10 أحرف على الأقل)"),
});

// أسباب الرفض التي ترسلها دالة private.prepare_order في قاعدة البيانات.
const REFUSED: Record<string, string> = {
  item_not_available: "هذه الخدمة لم تعد متاحة. اختر خدمة أخرى.",
  too_many_orders: "أرسلت طلبات كثيرة خلال ساعة. انتظر قليلاً ثم حاول مجدداً.",
  account_not_allowed: "هذا الحساب موقوف. تواصل معنا لمعرفة السبب.",
};

export async function createOrder(_: FormState, formData: FormData): Promise<FormState> {
  await requireUser("/order");
  const values = formValues(formData, ["content_id", "customer_phone", "details"]);
  const parsed = orderSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    // قاعدة البيانات تملأ صاحب الطلب والسعر والحالة، وترفض أي قيمة نرسلها لها.
    .insert(parsed.data as Tables["orders"]["Insert"])
    .select("order_number")
    .single();
  if (error) {
    console.error("createOrder:", error.code, error.message);
    return { message: REFUSED[error.message] ?? "تعذر إرسال الطلب. حاول مجدداً بعد قليل.", values };
  }
  redirect(`/orders?created=${data.order_number}`);
}
