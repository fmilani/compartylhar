import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentGuest, getGuestTokens, getParty } from "@/lib/party";
import { PartyProvider } from "./party-context";
import { PartyView } from "./party-view";
import { RefreshOnFocus } from "./refresh-on-focus";

export async function generateMetadata({
  params,
}: PageProps<"/p/[id]">): Promise<Metadata> {
  const { id } = await params;
  const party = await getParty(id);
  return party
    ? {
        title: party.name,
        description: `Você foi convidado pra ${party.name}. Escolha o que vai dividir.`,
      }
    : {};
}

export default function PartyPage({ params }: PageProps<"/p/[id]">) {
  return (
    <Suspense fallback={<PartySkeleton />}>
      {params.then(({ id }) => (
        <Party id={id} />
      ))}
    </Suspense>
  );
}

async function Party({ id }: { id: string }) {
  const [party, me] = await Promise.all([getParty(id), getCurrentGuest(id)]);
  if (!party) notFound();

  // The host gets every guest's personal link; a guest only their own.
  const tokens = me
    ? await getGuestTokens(me.isHost ? party.guests.map((g) => g.id) : [me.id])
    : {};

  return (
    <PartyProvider party={party} me={me} tokens={tokens}>
      <PartyView />
      <RefreshOnFocus />
    </PartyProvider>
  );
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
