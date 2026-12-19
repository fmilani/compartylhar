"use client";

import {
  createContext,
  use,
  useOptimistic,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "@ui-sdk/react/toast";
import { applyChange, type PartyChange, type PartyState } from "@/lib/party-state";
import type { ActionResult, Guest, Party } from "@/lib/types";

type PartyContextValue = {
  party: Party;
  me: Guest | null;
  /** Personal link tokens by guest id: every guest's for the host, a guest's own for them. */
  tokens: Record<string, string>;
  /** Shows `change` at once, then runs `action` and lets the server's render take over. */
  run: (change: PartyChange, action: () => Promise<ActionResult>) => void;
  /** Whether a change is still on its way to the server. */
  saving: boolean;
  /** A party that's still being created: shown, but not editable yet. */
  preview: boolean;
};

const PartyContext = createContext<PartyContextValue | null>(null);

export function useParty() {
  const value = use(PartyContext);
  if (!value) throw new Error("useParty needs a PartyProvider");
  return value;
}

export function PartyProvider({
  party,
  me,
  tokens,
  preview = false,
  children,
}: {
  party: Party;
  me: Guest | null;
  tokens: Record<string, string>;
  preview?: boolean;
  children: ReactNode;
}) {
  // Every change applies here first. Server Actions run one at a time; each returns a fresh render
  // of the page, and React replays the changes still pending on top of it.
  const [state, addChange] = useOptimistic<PartyState, PartyChange>(
    { party, me },
    applyChange,
  );
  const [saving, startTransition] = useTransition();

  function run(change: PartyChange, action: () => Promise<ActionResult>) {
    if (preview) return;
    startTransition(async () => {
      addChange(change);
      let result: ActionResult;
      try {
        result = await action();
      } catch {
        result = { error: "Sem conexão. Tenta de novo?" };
      }
      if (result?.error) toast.error(result.error);
    });
  }

  return (
    <PartyContext
      value={{ party: state.party, me: state.me, tokens, run, saving, preview }}
    >
      {children}
    </PartyContext>
  );
}
