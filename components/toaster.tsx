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
        <Toast className="grid gap-0.5 rounded-2xl border-2 border-ink bg-ink px-5 py-3 text-paper data-[type=error]:bg-coral data-[type=error]:text-ink">
          <ToastTitle className="font-bold" />
          <ToastDescription className="text-sm opacity-80" />
        </Toast>
      )}
    </ToastRegion>
  );
}
