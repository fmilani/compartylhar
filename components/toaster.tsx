"use client";

import {
  Toast,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast";

export function Toaster() {
  return (
    <ToastRegion aria-label="Notificações" side="bottom" align="center">
      {() => (
        <Toast className="grid gap-0.5 rounded-lg bg-slate-900/85 px-8 py-4 text-white shadow-lg data-[type=error]:bg-rose-700/90">
          <ToastTitle className="font-bold" />
          <ToastDescription />
        </Toast>
      )}
    </ToastRegion>
  );
}
