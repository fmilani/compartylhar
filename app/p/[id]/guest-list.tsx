"use client";

import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";
import { removeGuestAction } from "@/app/actions";
import { Avatar } from "@/components/receipt";
import { formatCents } from "@/lib/split";
import { ConfirmRemove } from "./confirm-remove";
import { useParty } from "./party-context";

type GuestRow = {
  id: string;
  name: string;
  isHost: boolean;
  cents: number;
  sharing: number;
};

export function GuestList({ rows }: { rows: GuestRow[] }) {
  const { party, me, tokens, run } = useParty();
  const isHost = me!.isHost;

  return (
    <ul className="mt-4 grid gap-1">
      {rows.map((guest) => {
        const token = tokens[guest.id];
        return (
          <li
            key={guest.id}
            className={`flex animate-[line-in_200ms_ease-out] items-center gap-3 rounded-xl px-2 py-2 ${guest.id === me!.id ? "bg-lime/60" : ""}`}
          >
            <Avatar name={guest.name} className="size-8! text-sm" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 font-semibold">
                <span className="truncate">{guest.name}</span>
                {guest.id === me!.id && (
                  <span className="shrink-0 text-sm font-normal text-muted">(você)</span>
                )}
                {guest.isHost && (
                  <span title="Organiza a festa" className="shrink-0 text-sm">
                    👑
                  </span>
                )}
              </span>
              <span className="block font-mono text-xs text-ink/60">
                {guest.sharing === 0
                  ? "não marcou nada"
                  : `${guest.sharing} ${guest.sharing === 1 ? "item" : "itens"}`}
              </span>
            </span>
            <span className="font-mono font-semibold tabular-nums">
              {formatCents(guest.cents)}
            </span>
            {isHost && token && guest.id !== me!.id && (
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
          </li>
        );
      })}
    </ul>
  );
}
