"use client";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/react/accordion";
import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";
import { removeGuestAction } from "@/app/actions";
import { Avatar } from "@/components/receipt";
import { formatCents, splitExpenses } from "@/lib/split";
import { ConfirmRemove } from "./confirm-remove";
import { useParty } from "./party-context";

/**
 * Everyone in the party and what they pay. Each person opens to the expenses they share and their
 * part of each, so anyone can check anyone's bill.
 */
export function GuestList() {
  const { party, me, tokens, run } = useParty();
  const isHost = me!.isHost;
  const split = splitExpenses(party.expenses);

  return (
    <Accordion multiple className="mt-4 grid gap-1">
      {party.guests.map((guest) => {
        const token = tokens[guest.id];
        const mine = party.expenses.filter((e) => e.guestIds.includes(guest.id));
        const isMe = guest.id === me!.id;
        return (
          <AccordionItem
            key={guest.id}
            value={guest.id}
            className={`group/guest min-w-0 animate-[line-in_200ms_ease-out] rounded-xl transition-colors ${isMe ? "bg-lime/60" : "data-open:bg-ink/[0.04]"}`}
          >
            <div className="flex items-center gap-1 pr-1">
              <AccordionHeader className="min-w-0 flex-1">
                <AccordionTrigger className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left">
                  <Avatar name={guest.name} className="size-8! text-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <span className="truncate">{guest.name}</span>
                      {isMe && (
                        <span className="shrink-0 text-sm font-normal text-muted">
                          (você)
                        </span>
                      )}
                      {guest.isHost && (
                        <span title="Organiza a festa" className="shrink-0 text-sm">
                          👑
                        </span>
                      )}
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-ink/60">
                      {party.expenses.length > 0 &&
                        (guest.done ? (
                          <span className="shrink-0 rounded-sm bg-ink px-1 text-[10px] font-semibold tracking-wider text-lime uppercase">
                            fechou
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-sm border border-dashed border-ink/50 px-1 text-[10px] tracking-wider uppercase">
                            marcando
                          </span>
                        ))}
                      <span className="truncate">
                        {mine.length === 0
                          ? "nada"
                          : `${mine.length} ${mine.length === 1 ? "item" : "itens"}`}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 font-mono font-semibold tabular-nums">
                    {formatCents(split.totalFor(guest.id))}
                  </span>
                  <svg
                    viewBox="0 0 12 12"
                    aria-hidden="true"
                    className="size-3 shrink-0 text-ink/50 transition-transform group-data-open/guest:rotate-180"
                  >
                    <path
                      d="M2.5 4.5 6 8l3.5-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </AccordionTrigger>
              </AccordionHeader>
              {isHost && token && !isMe && (
                <Button
                  aria-label={`Copiar o link de ${guest.name}`}
                  className="btn-icon"
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      `${window.location.origin}/p/${party.id}/k/${token}`,
                    );
                    toast.success(`Link de ${guest.name} copiado`, {
                      description: "Com ele, dá pra marcar por essa pessoa.",
                      duration: 3000,
                    });
                  }}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                    <path
                      d="M6.5 9.5a3 3 0 0 0 4.2 0l2.1-2.1a3 3 0 0 0-4.2-4.2l-.8.8M9.5 6.5a3 3 0 0 0-4.2 0L3.2 8.6a3 3 0 0 0 4.2 4.2l.8-.8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </Button>
              )}
              {isHost && !guest.isHost && (
                <ConfirmRemove
                  title={`Tirar ${guest.name} da festa?`}
                  description="As despesas que essa pessoa marcou passam a ser divididas só entre os outros."
                  onConfirm={() =>
                    run({ type: "remove-guest", guestId: guest.id }, () =>
                      removeGuestAction(party.id, guest.id),
                    )
                  }
                />
              )}
            </div>
            <AccordionPanel className="accordion-panel">
              {mine.length === 0 ? (
                <p className="px-2 pb-3 pl-13 text-sm text-muted">
                  {isMe ? "Você" : guest.name} ainda não marcou nenhuma despesa.
                </p>
              ) : (
                <ul className="mx-2 mb-2 ml-13 border-t-2 border-dashed border-ink/25 pt-1.5 pb-1">
                  {mine.map((e) => (
                    <li
                      key={e.id}
                      className="flex items-baseline justify-between gap-3 py-0.5 text-sm"
                    >
                      <span className="min-w-0 truncate">
                        {e.description}
                        <span className="ml-1.5 font-mono text-xs text-ink/50">
                          ÷ {e.guestIds.length}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums">
                        {formatCents(split.shareOf(guest.id, e.id))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionPanel>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
