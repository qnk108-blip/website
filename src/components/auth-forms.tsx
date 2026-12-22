"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, requestPasswordReset, resendConfirmation, resetPassword, signUp } from "@/actions/auth";
import { Field, FormMessage, SubmitButton } from "./form";

const link = "font-bold text-link underline-offset-4 hover:underline";
const withNext = (path: string, next?: string) => (next ? `${path}?next=${encodeURIComponent(next)}` : path);

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} noValidate className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <Field
        label="البريد الإلكتروني"
        name="email"
        type="email"
        autoComplete="username"
        dir="ltr"
        state={state}
      />
      <Field
        label="كلمة المرور"
        name="password"
        type="password"
        autoComplete="current-password"
        dir="ltr"
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pending="جارٍ تسجيل الدخول…">
        تسجيل الدخول
      </SubmitButton>
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-2 text-sm">
        <Link href="/forgot-password" className={link}>
          نسيت كلمة المرور؟
        </Link>
        <span>
          ليس لديك حساب؟{" "}
          <Link href={withNext("/signup", next)} className={link}>
            إنشاء حساب
          </Link>
        </span>
      </div>
    </form>
  );
}

export function SignUpForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signUp, {});
  if (state.ok) return <ConfirmEmail email={state.values?.email ?? ""} next={next} />;
  return (
    <form action={action} noValidate className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="الاسم الكامل" name="full_name" autoComplete="name" state={state} />
      <Field
        label="البريد الإلكتروني"
        name="email"
        type="email"
        autoComplete="username"
        dir="ltr"
        state={state}
      />
      <Field
        label="رقم الهاتف (اختياري)"
        name="phone"
        type="tel"
        autoComplete="tel"
        dir="ltr"
        placeholder="+90 555 123 4567"
        state={state}
      />
      <Field
        label="كلمة المرور"
        name="password"
        type="password"
        autoComplete="new-password"
        dir="ltr"
        hint="8 أحرف على الأقل"
        state={state}
      />
      <Field
        label="تأكيد كلمة المرور"
        name="password_confirm"
        type="password"
        autoComplete="new-password"
        dir="ltr"
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pending="جارٍ إنشاء الحساب…">
        إنشاء الحساب
      </SubmitButton>
      <p className="text-sm">
        لديك حساب بالفعل؟{" "}
        <Link href={withNext("/login", next)} className={link}>
          تسجيل الدخول
        </Link>
      </p>
    </form>
  );
}

function ConfirmEmail({ email, next }: { email: string; next?: string }) {
  const [state, action] = useActionState(resendConfirmation, {});
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold">بقيت خطوة واحدة: أكّد بريدك</h2>
      <p className="text-muted">
        أرسلنا رابط التأكيد إلى <bdi className="font-bold text-fg">{email}</bdi>. افتح الرابط لتفعيل حسابك.
        إذا كان لهذا البريد حساب من قبل، فلن تصلك رسالة؛{" "}
        <Link href={withNext("/login", next)} className={link}>
          سجّل الدخول
        </Link>{" "}
        مباشرة.
      </p>
      <form action={action} className="space-y-4">
        <input type="hidden" name="email" value={email} />
        {next && <input type="hidden" name="next" value={next} />}
        <FormMessage state={state} />
        <SubmitButton className="btn-quiet w-full">لم تصلني الرسالة، أعد إرسالها</SubmitButton>
      </form>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, {});
  if (state.ok) {
    return (
      <p className="text-muted">
        إذا كان لدينا حساب بالبريد <bdi className="font-bold text-fg">{state.values?.email}</bdi>، ستصلك رسالة
        فيها رابط لاختيار كلمة مرور جديدة. تحقق أيضاً من مجلد الرسائل غير المرغوبة.
      </p>
    );
  }
  return (
    <form action={action} noValidate className="space-y-5">
      <Field
        label="البريد الإلكتروني"
        name="email"
        type="email"
        autoComplete="username"
        dir="ltr"
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pending="جارٍ الإرسال…">
        أرسل رابط الاستعادة
      </SubmitButton>
      <p className="text-sm">
        تذكرتها؟{" "}
        <Link href="/login" className={link}>
          تسجيل الدخول
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPassword, {});
  return (
    <form action={action} noValidate className="space-y-5">
      <Field
        label="كلمة المرور الجديدة"
        name="password"
        type="password"
        autoComplete="new-password"
        dir="ltr"
        hint="8 أحرف على الأقل"
        state={state}
      />
      <Field
        label="تأكيد كلمة المرور"
        name="password_confirm"
        type="password"
        autoComplete="new-password"
        dir="ltr"
        state={state}
      />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pending="جارٍ الحفظ…">
        حفظ كلمة المرور
      </SubmitButton>
    </form>
  );
}
