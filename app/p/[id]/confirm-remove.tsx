"use client";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";

/**
 * A small remove button that asks first. `onConfirm` removes the thing optimistically, so the
 * dialog closes at once instead of waiting on the server.
 */
export function ConfirmRemove({
  title,
  description,
  onConfirm,
}: {
  title: string;
  description: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog
      onOpenChange={(open, details) => {
        if (!open && details.returnValue === "confirm") onConfirm();
      }}
    >
      <AlertDialogTrigger aria-label={title} className="btn-icon">
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </AlertDialogTrigger>
      <AlertDialogBackdrop />
      <AlertDialogContent className="panel w-[min(24rem,calc(100%-2rem))]">
        <AlertDialogTitle className="text-xl font-bold">{title}</AlertDialogTitle>
        <AlertDialogDescription className="mt-1 text-muted">
          {description}
        </AlertDialogDescription>
        <div className="mt-6 flex justify-end gap-3">
          <AlertDialogClose className="btn-paper">Cancelar</AlertDialogClose>
          <AlertDialogClose value="confirm" className="btn-coral">
            Remover
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
