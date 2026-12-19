"use client";

import { Toggle } from "@ui-sdk/react/toggle";
import { removeExpenseAction, setShareAction } from "@/app/actions";
import {
  Avatar,
  Check,
  ReceiptTotal,
  Sharers,
  lineClass,
} from "@/components/receipt";
import { formatCents, splitExpenses } from "@/lib/split";
import { ConfirmRemove } from "./confirm-remove";
import { useParty } from "./party-context";

export function ExpenseList() {
  const { party, me, run, preview } = useParty();
  const meId = me!.id;
  const split = splitExpenses(party.expenses);
  const byId = new Map(party.guests.map((g) => [g.id, g]));
  const marked = party.expenses.filter((e) => e.guestIds.includes(meId)).length;

  return (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={me!.name} />
        <div className="min-w-0">
          <h2 className="font-bold">A conta de {me!.name}</h2>
          <p className="font-mono text-xs text-ink/60">
            {party.expenses.length === 0
              ? "NADA PRA MARCAR AINDA"
              : `${marked} DE ${party.expenses.length} MARCADAS`}
          </p>
        </div>
      </div>

      {party.expenses.length === 0 ? (
        <p className="mt-4 border-t-2 border-dashed border-ink pt-4 text-muted">
          {me!.isHost
            ? "Adicione o que foi comprado: cerveja, carne, carvão, gelo…"
            : "Quem organiza ainda não adicionou nenhuma despesa."}
        </p>
      ) : (
        <>
          <p className="mt-4 border-t-2 border-dashed border-ink pt-3 pb-1 text-sm text-muted">
            Marque o que você consumiu.
          </p>
          <ul className="grid gap-0.5">
            {party.expenses.map((expense) => {
              const shared = expense.guestIds.includes(meId);
              const people = expense.guestIds.length;
              return (
                <li
                  key={expense.id}
                  className="flex animate-[line-in_200ms_ease-out] items-center gap-1"
                >
                  <Toggle
                    pressed={shared}
                    disabled={preview}
                    onPressedChange={(next) =>
                      run(
                        {
                          type: "share",
                          expenseId: expense.id,
                          guestId: meId,
                          shared: next,
                        },
                        () => setShareAction(party.id, expense.id, next),
                      )
                    }
                    className={`${lineClass} hover:bg-ink/5 data-pressed:hover:bg-lime`}
                  >
                    <Check />
                    <span className="grid min-w-0 gap-1">
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="truncate font-semibold">
                          {expense.description}
                        </span>
                        <span className="shrink-0 font-mono text-xs text-ink/60">
                          {formatCents(expense.cents)}
                          {people > 1 && ` ÷ ${people}`}
                        </span>
                      </span>
                      <Sharers
                        meId={meId}
                        people={expense.guestIds.flatMap((id) => {
                          const guest = byId.get(id);
                          return guest ? [guest] : [];
                        })}
                      />
                    </span>
                    <span
                      className={`font-mono tabular-nums ${shared ? "font-semibold" : "text-ink/35"}`}
                    >
                      {shared ? formatCents(split.shareOf(meId, expense.id)) : "—"}
                    </span>
                  </Toggle>
                  {me!.isHost && (
                    <ConfirmRemove
                      title={`Remover ${expense.description}?`}
                      description="A despesa sai da festa e da conta de todo mundo."
                      onConfirm={() =>
                        run({ type: "remove-expense", expenseId: expense.id }, () =>
                          removeExpenseAction(party.id, expense.id),
                        )
                      }
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ReceiptTotal label="Sua parte" value={formatCents(split.totalFor(meId))} />
    </>
  );
}
