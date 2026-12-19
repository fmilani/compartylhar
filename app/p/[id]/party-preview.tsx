"use client";

import { useSyncExternalStore } from "react";
import { PartyProvider } from "./party-context";
import { PartyView } from "./party-view";

export type NewParty = { id: string; name: string; hostName: string };

/**
 * Parties this browser just created, by id. The home page shows a new party at once; the party
 * page's loading state reads it from here, so the preview stays on screen until the real page
 * arrives instead of flashing a skeleton in between.
 */
const pending = new Map<string, NewParty>();

export function rememberNewParty(party: NewParty) {
  pending.set(party.id, party);
}

/** A new party as it'll look once created: its host alone, no expenses, not editable yet. */
export function PartyPreview({ party }: { party: NewParty }) {
  const host = { id: "host", name: party.hostName, isHost: true, done: false };
  return (
    <PartyProvider
      preview
      party={{ id: party.id, name: party.name, guests: [host], expenses: [] }}
      me={host}
      tokens={{}}
    >
      <PartyView />
    </PartyProvider>
  );
}

const noSubscribe = () => () => {};
const partyIdInUrl = () => window.location.pathname.match(/^\/p\/([^/]+)/)?.[1];

/** The party page's loading state: the preview of a party just created here, or a skeleton. */
export function PartyFallback() {
  const party = useSyncExternalStore(
    noSubscribe,
    () => pending.get(partyIdInUrl() ?? "") ?? null,
    () => null,
  );
  return party ? <PartyPreview party={party} /> : <PartySkeleton />;
}

function PartySkeleton() {
  return (
    <div className="animate-pulse">
      <div className="pt-2 pb-6">
        <div className="h-3 w-32 rounded bg-ink/10" />
        <div className="mt-3 h-10 w-2/3 rounded-lg bg-ink/10" />
        <div className="mt-4 h-6 w-64 rounded-full bg-ink/10" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="h-80 rounded-2xl bg-ink/10" />
        <div className="h-64 rounded-2xl bg-ink/10" />
      </div>
    </div>
  );
}
