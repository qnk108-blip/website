"use client";

import { useId, useRef, type ReactNode } from "react";
import { SubmitButton } from "./form";

/** زر يطلب التأكيد قبل تنفيذ إجراء لا يمكن التراجع عنه. */
export function ConfirmButton({
  action,
  title,
  description,
  confirm,
  className = "btn-danger",
  children,
}: {
  action: () => Promise<void>;
  title: string;
  description: string;
  confirm: string;
  className?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={`btn ${className}`}>
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        className="panel m-auto w-[min(28rem,calc(100vw-2rem))] p-6 text-fg backdrop:bg-black/60"
      >
        <h2 id={id} className="text-lg font-extrabold">
          {title}
        </h2>
        <p className="mt-2 text-muted">{description}</p>
        <form
          action={async () => {
            await action();
            dialog.current?.close();
          }}
          className="mt-6 flex justify-end gap-2"
        >
          <button type="button" onClick={() => dialog.current?.close()} className="btn btn-quiet">
            تراجع
          </button>
          <SubmitButton className="btn-danger">{confirm}</SubmitButton>
        </form>
      </dialog>
    </>
  );
}
