"use client";

import { useActionState } from "react";
import { createOrder } from "@/actions/orders";
import { formatPrice } from "@/lib/format";
import { Field, FormMessage, Select, SubmitButton, TextArea } from "./form";

type Item = { id: string; title: string; price: number | null };

export function OrderForm({
  services,
  templates,
  selected,
  phone,
}: {
  services: Item[];
  templates: Item[];
  selected?: string;
  phone: string;
}) {
  const [state, action] = useActionState(createOrder, {});
  const option = (item: Item) => (
    <option key={item.id} value={item.id}>
      {item.title}
      {item.price !== null && ` — من ${formatPrice(item.price)}`}
    </option>
  );
  return (
    <form action={action} noValidate className="space-y-5">
      <Select label="الخدمة أو القالب" name="content_id" defaultValue={selected ?? ""} state={state}>
        <option value="" disabled>
          اختر من القائمة
        </option>
        {services.length > 0 && <optgroup label="الخدمات">{services.map(option)}</optgroup>}
        {templates.length > 0 && <optgroup label="القوالب الجاهزة">{templates.map(option)}</optgroup>}
      </Select>
      <Field
        label="رقم الهاتف أو واتساب"
        name="customer_phone"
        type="tel"
        autoComplete="tel"
        dir="ltr"
        placeholder="+90 555 123 4567"
        hint="نتواصل معك على هذا الرقم لتأكيد التفاصيل."
        defaultValue={phone}
        state={state}
      />
      <TextArea
        label="تفاصيل الطلب"
        name="details"
        rows={7}
        maxLength={3000}
        placeholder="ما نشاطك؟ ما الصفحات أو المزايا التي تحتاجها؟ هل لديك موعد محدد أو مواقع تعجبك؟"
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pending="جارٍ إرسال الطلب…">
        إرسال الطلب
      </SubmitButton>
    </form>
  );
}
