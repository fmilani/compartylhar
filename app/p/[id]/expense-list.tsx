"use client";

import { useOptimistic, useTransition } from "react";
import { Toggle } from "@ui-sdk/react/toggle";
import { toast } from "@ui-sdk/react/toast";
import { removeExpenseAction, setShareAction } from "@/app/actions";
import {
  Avatar,
  Check,
  LineText,
  ReceiptTotal,
  lineClass,
} from "@/components/receipt";
import { formatCents, splitExpenses } from "@/lib/split";
import type { Expense } from "@/lib/party";
import { ConfirmRemove } from "./confirm-remove";

type Props = {
  partyId: string;
  me: { id: string; name: string };
  isHost: boolean;
  guestOrder: string[];
  expenses: Expense[];
};

export function ExpenseList({
  partyId,
  me,
  isHost,
  guestOrder,
  expenses,
}: Props) {
  // Lines mark at once; the server's render replaces them once the save lands.
  const [optimistic, setOptimistic] = useOptimistic(
    expenses,
    (current, { id, shared }: { id: string; shared: boolean }) =>
      current.map((e) =>
        e.id !== id
          ? e
          : {
              ...e,
              guestIds: shared
                ? guestOrder.filter((g) => g === me.id || e.guestIds.includes(g))
                : e.guestIds.filter((g) => g !== me.id),
            },
      ),
  );
  const [, startTransition] = useTransition();
  const split = splitExpenses(optimistic);
  const marked = optimistic.filter((e) => e.guestIds.includes(me.id)).length;

  function toggle(expense: Expense, shared: boolean) {
    startTransition(async () => {
      setOptimistic({ id: expense.id, shared });
      try {
        await setShareAction(partyId, expense.id, shared);
      } catch {
        toast.error("Não deu pra salvar", { description: expense.description });
      }
    });
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={me.name} />
        <div className="min-w-0">
          <h2 className="font-bold">A conta de {me.name}</h2>
          <p className="font-mono text-xs text-ink/60">
            {optimistic.length === 0
              ? "NADA PRA MARCAR AINDA"
              : `${marked} DE ${optimistic.length} MARCADAS`}
          </p>
        </div>
      </div>

      {optimistic.length === 0 ? (
        <p className="mt-4 border-t-2 border-dashed border-ink pt-4 text-muted">
          {isHost
            ? "Adicione o que foi comprado: cerveja, carne, carvão, gelo…"
            : "Quem organiza ainda não adicionou nenhuma despesa."}
        </p>
      ) : (
        <>
          <p className="mt-4 border-t-2 border-dashed border-ink pt-3 pb-1 text-sm text-muted">
            Marque o que você consumiu.
          </p>
          <ul className="grid gap-0.5">
            {optimistic.map((expense) => {
              const shared = expense.guestIds.includes(me.id);
              const people = expense.guestIds.length;
              return (
                <li key={expense.id} className="flex items-center gap-1">
                  <Toggle
                    pressed={shared}
                    onPressedChange={(next) => toggle(expense, next)}
                    className={`${lineClass} hover:bg-ink/5 data-pressed:hover:bg-lime`}
                  >
                    <Check />
                    <LineText
                      title={expense.description}
                      detail={`${formatCents(expense.cents)} · ${
                        people === 0
                          ? "ninguém ainda"
                          : `÷ ${people} ${people === 1 ? "pessoa" : "pessoas"}`
                      }`}
                    />
                    <span
                      className={`font-mono tabular-nums ${shared ? "font-semibold" : "text-ink/35"}`}
                    >
                      {shared ? formatCents(split.shareOf(me.id, expense.id)) : "—"}
                    </span>
                  </Toggle>
                  {isHost && (
                    <ConfirmRemove
                      title={`Remover ${expense.description}?`}
                      description="A despesa sai da festa e da conta de todo mundo."
                      onConfirm={() => removeExpenseAction(partyId, expense.id)}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ReceiptTotal label="Sua parte" value={formatCents(split.totalFor(me.id))} />
    </>
  );
}
