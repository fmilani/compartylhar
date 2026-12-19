"use client";

import {
  createContext,
  use,
  useOptimistic,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "@ui-sdk/react/toast";
import { createPartyAction } from "./actions";
import { PartyProvider } from "./p/[id]/party-context";
import { PartyView } from "./p/[id]/party-view";

type NewParty = { id: string; name: string; hostName: string };

const CreateContext = createContext<((party: NewParty) => void) | null>(null);

export function useCreateParty() {
  const create = use(CreateContext);
  if (!create) throw new Error("useCreateParty needs a PartyCreator");
  return create;
}

/**
 * Shows a new party the moment it's submitted, while the server creates it. The action redirects
 * to the real party page, which replaces this preview once it arrives.
 */
export function PartyCreator({ children }: { children: ReactNode }) {
  const [creating, setCreating] = useOptimistic<NewParty | null>(null);
  const [, startTransition] = useTransition();

  function create(party: NewParty) {
    startTransition(async () => {
      setCreating(party);
      window.scrollTo({ top: 0 });
      let result;
      try {
        result = await createPartyAction(party);
      } catch {
        result = { error: "Sem conexão. Tenta de novo?" };
      }
      if (result?.error) toast.error(result.error);
    });
  }

  const host = { id: "host", name: creating?.hostName ?? "", isHost: true };

  return (
    <>
      {creating && (
        <PartyProvider
          preview
          party={{ id: creating.id, name: creating.name, guests: [host], expenses: [] }}
          me={host}
          tokens={{}}
        >
          <PartyView />
        </PartyProvider>
      )}
      {/* Hidden rather than unmounted, so a failed attempt keeps what was typed. */}
      <div hidden={!!creating} className="contents">
        <CreateContext value={create}>{children}</CreateContext>
      </div>
    </>
  );
}
