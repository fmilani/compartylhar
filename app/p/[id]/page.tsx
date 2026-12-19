import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCurrentGuest, getGuestTokens, getParty } from "@/lib/party";
import { PartyProvider } from "./party-context";
import { PartyFallback } from "./party-preview";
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
    <Suspense fallback={<PartyFallback />}>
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
