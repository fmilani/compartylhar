"use client";

import { useOptimistic, useTransition } from "react";
import { Toggle } from "@ui-sdk/react/toggle";
import { toast } from "@ui-sdk/react/toast";
import { toggleExpense } from "@/app/actions";

export function ExpenseToggle({
  partyId,
  attendee,
  description,
  shared,
}: {
  partyId: string;
  attendee: string;
  description: string;
  shared: boolean;
}) {
  const [pressed, setPressed] = useOptimistic(shared);
  const [, startTransition] = useTransition();

  return (
    <Toggle
      pressed={pressed}
      onPressedChange={(next) =>
        startTransition(async () => {
          setPressed(next);
          try {
            await toggleExpense(partyId, attendee, description);
            toast(
              "Tá salvo!",
              {
                id: description,
                description: next ? (
                  <>
                    Você vai dividir <strong>{description}</strong>
                  </>
                ) : (
                  <>
                    Você não vai dividir <strong>{description}</strong>
                  </>
                ),
                duration: 2000,
              },
            );
          } catch {
            toast.error("Não deu pra salvar", { description });
          }
        })
      }
      className="flex w-full gap-2 rounded-lg border border-cyan-700 p-4 text-left text-xl data-pressed:brand-gradient data-pressed:text-white"
    >
      <span aria-hidden="true">{pressed ? "✅" : "❌"}</span>
      <span className="truncate">{description}</span>
    </Toggle>
  );
}
