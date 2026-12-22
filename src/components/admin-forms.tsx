"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { saveImage, saveItem, saveTexts, updateCustomer, updateOrder } from "@/actions/admin";
import type { ContentRow, Order } from "@/lib/db";
import type { FormState } from "@/lib/form";
import { ORDER_STATUS, ORDER_STATUSES } from "@/lib/labels";
import type { Profile } from "@/lib/session";
import { Field, FormMessage, Select, SubmitButton, TextArea } from "./form";

export function OrderEditor({ order }: { order: Order }) {
  const [state, action] = useActionState(updateOrder.bind(null, order.id), {});
  return (
    <form action={action} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="الحالة" name="status" defaultValue={order.status} state={state}>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {ORDER_STATUS[status]}
            </option>
          ))}
        </Select>
        <Field
          label="السعر بالدولار"
          name="price"
          inputMode="decimal"
          dir="ltr"
          placeholder="بلا سعر"
          defaultValue={order.price === null ? "" : String(order.price)}
          state={state}
        />
      </div>
      <TextArea
        label="رد للعميل"
        name="admin_note"
        rows={4}
        maxLength={2000}
        hint="يظهر للعميل في صفحة طلباتي."
        defaultValue={order.admin_note}
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton pending="جارٍ الحفظ…">حفظ التغييرات</SubmitButton>
    </form>
  );
}

export function CustomerEditor({ customer }: { customer: Profile }) {
  const [state, action] = useActionState(updateCustomer.bind(null, customer.id), {});
  return (
    <form action={action} noValidate className="space-y-5">
      <Field label="الاسم" name="full_name" defaultValue={customer.full_name} state={state} />
      <Field label="الهاتف" name="phone" type="tel" dir="ltr" defaultValue={customer.phone} state={state} />
      <FormMessage state={state} />
      <SubmitButton pending="جارٍ الحفظ…">حفظ التغييرات</SubmitButton>
    </form>
  );
}

type TextRow = Pick<ContentRow, "id" | "key" | "label" | "body">;

export function TextsEditor({ section, title, rows }: { section: string; title: string; rows: TextRow[] }) {
  const [state, action] = useActionState(saveTexts.bind(null, section), {});
  return (
    <form action={action} noValidate className="panel space-y-5 p-5 sm:p-6">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {rows.map((row) => {
        const contact = row.key.startsWith("contact_") && !/_(title|description)$/.test(row.key);
        const props = { label: row.label, name: row.key, defaultValue: row.body, state };
        return row.key.endsWith("_description") ? (
          <TextArea key={row.key} rows={3} {...props} />
        ) : (
          <Field
            key={row.key}
            dir={contact ? "ltr" : undefined}
            placeholder={contact ? "لا يظهر في الموقع إذا كان فارغاً" : undefined}
            {...props}
          />
        );
      })}
      <FormMessage state={state} />
      <SubmitButton pending="جارٍ الحفظ…">حفظ القسم</SubmitButton>
    </form>
  );
}

/** رفع صورة من الجهاز مع معاينة، أو كتابة رابط. */
function ImageField({ current, state }: { current: string; state: FormState }) {
  const id = useId();
  const [picked, setPicked] = useState<{ url?: string; error?: string }>({});
  useEffect(
    () => () => {
      if (picked.url) URL.revokeObjectURL(picked.url);
    },
    [picked.url],
  );

  const error = picked.error ?? state.errors?.image;
  const preview = picked.url ?? current;
  return (
    <fieldset className="space-y-4">
      <legend className="mb-1.5 text-sm font-bold">الصورة</legend>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- معاينة محلية (blob) قبل الرفع
        <img
          src={preview}
          alt="الصورة الحالية"
          className="h-36 max-w-full rounded-xl border border-line bg-page object-contain p-2"
        />
      )}
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm text-muted">
          ارفع صورة من جهازك (JPG أو PNG أو WebP، حتى 4MB)
        </label>
        <input
          id={id}
          type="file"
          name="image_file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && file.size > 4 * 1024 * 1024) {
              event.target.value = "";
              setPicked({ error: "حجم الصورة أكبر من 4MB. اختر صورة أصغر." });
            } else {
              setPicked(file ? { url: URL.createObjectURL(file) } : {});
            }
          }}
          className="field file:me-4 file:rounded-lg file:border-0 file:bg-raised file:px-4 file:py-1.5 file:font-bold file:text-fg"
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-bold text-danger">
            {error}
          </p>
        )}
      </div>
      <Field
        label="أو رابط صورة"
        name="image_url"
        dir="ltr"
        placeholder="https://"
        defaultValue={current}
        state={state}
      />
    </fieldset>
  );
}

export function ImageEditor({ row }: { row: Pick<ContentRow, "id" | "label" | "image_url"> }) {
  const [state, action] = useActionState(saveImage.bind(null, row.id), {});
  return (
    <form action={action} className="panel space-y-5 p-5 sm:p-6">
      <h2 className="text-lg font-extrabold">{row.label}</h2>
      <ImageField key={row.image_url} current={row.image_url} state={state} />
      <FormMessage state={state} />
      <SubmitButton pending="جارٍ الحفظ…">حفظ الصورة</SubmitButton>
    </form>
  );
}

export function ItemEditor({
  type,
  item,
  categories,
}: {
  type: string;
  item?: ContentRow;
  categories: string[];
}) {
  const [state, action] = useActionState(saveItem.bind(null, { id: item?.id, type }), {});
  const listId = useId();
  return (
    <form action={action} noValidate className="panel max-w-3xl space-y-5 p-5 sm:p-6">
      <Field label="العنوان" name="title" maxLength={160} defaultValue={item?.title} state={state} />
      <TextArea label="الوصف" name="body" rows={3} maxLength={2000} defaultValue={item?.body} state={state} />
      {type !== "step" && (
        <Field
          label="السعر بالدولار"
          name="price"
          inputMode="decimal"
          dir="ltr"
          hint="اتركه فارغاً لإخفاء السعر."
          defaultValue={item?.price == null ? "" : String(item.price)}
          state={state}
        />
      )}
      {type === "template" && (
        <>
          <Field
            label="التصنيف"
            name="category"
            list={listId}
            maxLength={40}
            defaultValue={item?.category}
            state={state}
            hint="اختر تصنيفاً موجوداً أو اكتب تصنيفاً جديداً."
          />
          <datalist id={listId}>
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          <Field
            label="رابط المعاينة (اختياري)"
            name="link_url"
            type="url"
            dir="ltr"
            placeholder="https://"
            defaultValue={item?.link_url}
            state={state}
          />
          <ImageField current={item?.image_url ?? ""} state={state} />
        </>
      )}
      <Field
        label="الترتيب"
        name="sort_order"
        inputMode="numeric"
        dir="ltr"
        hint="الرقم الأصغر يظهر أولاً."
        defaultValue={String(item?.sort_order ?? 100)}
        state={state}
      />
      <label className="flex min-h-11 items-center gap-3 font-bold">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={state.values ? state.values.is_active === "on" : (item?.is_active ?? true)}
          className="size-5 accent-(--action)"
        />
        ظاهر في الموقع
      </label>
      <FormMessage state={state} />
      <SubmitButton pending="جارٍ الحفظ…">{item ? "حفظ التغييرات" : "إضافة"}</SubmitButton>
    </form>
  );
}
