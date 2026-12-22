"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form";

type FieldProps = {
  label: string;
  name: string;
  state?: FormState;
  hint?: ReactNode;
  defaultValue?: string;
};

/** يربط الحقل باسمه وتلميحه ورسالة الخطأ، ويعيد ما كتبه المستخدم إذا رُفض النموذج. */
function useField({ name, state, hint, defaultValue }: FieldProps) {
  const id = useId();
  const error = state?.errors?.[name];
  const value = state?.values?.[name] ?? defaultValue;
  return {
    id,
    error,
    value,
    control: {
      id,
      name,
      "aria-invalid": error ? true : undefined,
      "aria-describedby":
        [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
    },
  };
}

function Wrapper({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-bold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Field({
  label,
  name,
  state,
  hint,
  defaultValue,
  className = "",
  ...input
}: FieldProps & Omit<ComponentProps<"input">, "defaultValue">) {
  const field = useField({ label, name, state, hint, defaultValue });
  return (
    <Wrapper id={field.id} label={label} hint={hint} error={field.error}>
      <input {...input} {...field.control} defaultValue={field.value} className={`field ${className}`} />
    </Wrapper>
  );
}

export function TextArea({
  label,
  name,
  state,
  hint,
  defaultValue,
  ...input
}: FieldProps & Omit<ComponentProps<"textarea">, "defaultValue">) {
  const field = useField({ label, name, state, hint, defaultValue });
  return (
    <Wrapper id={field.id} label={label} hint={hint} error={field.error}>
      <textarea rows={5} {...input} {...field.control} defaultValue={field.value} className="field" />
    </Wrapper>
  );
}

export function Select({
  label,
  name,
  state,
  hint,
  defaultValue,
  children,
  ...input
}: FieldProps & Omit<ComponentProps<"select">, "defaultValue">) {
  const field = useField({ label, name, state, hint, defaultValue });
  return (
    <Wrapper id={field.id} label={label} hint={hint} error={field.error}>
      {/* key: بعد إرسال النموذج يعيد React القائمة إلى أول خيار ما لم تُنشأ من جديد */}
      <select {...input} {...field.control} key={field.value} defaultValue={field.value} className="field">
        {children}
      </select>
    </Wrapper>
  );
}

export function SubmitButton({
  children,
  pending: pendingText = "لحظة…",
  className = "btn-primary",
  ...button
}: { children: ReactNode; pending?: string } & ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" {...button} disabled={pending || button.disabled} className={`btn ${className}`}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <div role="status" aria-live="polite" className="empty:hidden">
      {state.message && <Notice tone={state.ok ? "completed" : "danger"}>{state.message}</Notice>}
    </div>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: "completed" | "danger" | "pending" | "reviewing";
  children: ReactNode;
}) {
  return (
    <p
      data-tone={tone}
      className="rounded-xl border border-(--tone)/35 bg-(--tone)/8 px-4 py-3 text-sm font-bold text-(--tone)"
    >
      {children}
    </p>
  );
}
