import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Receipt } from "@/components/receipt";
import { getCurrentGuest, getGuestTokens, getParty } from "@/lib/party";
import { formatCents, splitExpenses } from "@/lib/split";
import { CopyLink } from "./copy-link";
import { ExpenseList } from "./expense-list";
import { GuestList } from "./guest-list";
import { JoinForm } from "./join-form";
import { NewExpense } from "./new-expense";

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

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

async function Party({ id }: { id: string }) {
  const party = await getParty(id);
  if (!party) notFound();
  const me = await getCurrentGuest(id);
  const total = party.expenses.reduce((sum, e) => sum + e.cents, 0);
  const host = party.guests.find((g) => g.isHost);

  const heading = (
    <div className="pt-2 pb-6">
      <p className="eyebrow">
        {!me
          ? `${host?.name ?? "Alguém"} te chamou pra`
          : me.isHost
            ? "Sua festa"
            : `Oi, ${me.name} · organizada por ${host?.name}`}
      </p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
        {party.name}
      </h1>
      <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs">
        <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-1">
          {plural(party.expenses.length, "despesa", "despesas")}
        </span>
        <span className="rounded-full border-2 border-ink bg-paper px-2.5 py-1">
          {plural(party.guests.length, "pessoa", "pessoas")}
        </span>
        <span className="rounded-full border-2 border-ink bg-ink px-2.5 py-1 text-paper">
          {formatCents(total)} no total
        </span>
      </div>
    </div>
  );

  if (!me) {
    return (
      <div className="mx-auto w-full max-w-xl">
        {heading}
        <div className="panel">
          <h2 className="text-xl font-bold">Entre na festa</h2>
          <p className="mt-1 text-muted">
            Depois é só marcar o que você consumiu.
          </p>
          <JoinForm partyId={id} />
        </div>
        {party.expenses.length > 0 && (
          <Receipt className="mt-8">
            <p className="eyebrow text-ink!">O que tem na festa</p>
            <ul className="mt-3 border-t-2 border-dashed border-ink pt-2">
              {party.expenses.map((e) => (
                <li key={e.id} className="flex justify-between gap-4 px-2 py-2">
                  <span className="truncate font-semibold">{e.description}</span>
                  <span className="font-mono text-sm tabular-nums">
                    {formatCents(e.cents)}
                  </span>
                </li>
              ))}
            </ul>
          </Receipt>
        )}
      </div>
    );
  }

  // The host gets every guest's personal link; a guest only their own.
  const tokens = await getGuestTokens(
    me.isHost ? party.guests.map((g) => g.id) : [me.id],
  );
  const split = splitExpenses(party.expenses);
  const unclaimed = party.expenses
    .filter((e) => e.guestIds.length === 0)
    .reduce((sum, e) => sum + e.cents, 0);
  const claimed = total - unclaimed;

  return (
    <>
      {heading}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-8">
          <Receipt>
            <ExpenseList
              partyId={id}
              me={{ id: me.id, name: me.name }}
              isHost={me.isHost}
              guestOrder={party.guests.map((g) => g.id)}
              expenses={party.expenses}
            />
          </Receipt>
          {me.isHost && (
            <div className="panel">
              <h2 className="text-lg font-bold">Adicionar despesa</h2>
              <NewExpense partyId={id} />
            </div>
          )}
        </div>

        <aside className="grid gap-6">
          {me.isHost && (
            <div className="panel bg-sky!">
              <h2 className="text-lg font-bold">Chame a galera</h2>
              <p className="mt-1 text-sm">
                Mande esse link no grupo. Cada um entra com o próprio nome.
              </p>
              <div className="mt-3">
                <CopyLink path={`/p/${id}`} label="Copiar convite" />
              </div>
            </div>
          )}

          <div className="panel">
            <h2 className="text-lg font-bold">Quem paga quanto</h2>
            <div
              className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-paper"
              role="img"
              aria-label={`${formatCents(claimed)} de ${formatCents(total)} já tem dono`}
            >
              <div
                className="h-full bg-coral"
                style={{ width: total ? `${(claimed / total) * 100}%` : 0 }}
              />
            </div>
            <p className="mt-1.5 font-mono text-xs text-muted">
              {formatCents(claimed)} de {formatCents(total)} já tem dono
            </p>
            <GuestList
              partyId={id}
              meId={me.id}
              isHost={me.isHost}
              guests={party.guests.map((g) => ({
                ...g,
                cents: split.totalFor(g.id),
                sharing: party.expenses.filter((e) => e.guestIds.includes(g.id))
                  .length,
                link: me.isHost ? `/p/${id}/k/${tokens.get(g.id)}` : undefined,
              }))}
            />
            {unclaimed > 0 && (
              <p className="mt-3 rounded-xl border-2 border-dashed border-ink bg-butter/60 p-3 text-sm">
                <strong className="font-mono">{formatCents(unclaimed)}</strong>{" "}
                em despesas que ninguém marcou ainda.
              </p>
            )}
          </div>

          {!me.isHost && (
            <div className="rounded-2xl border-2 border-dashed border-ink/30 p-5">
              <h2 className="font-bold">Seu link pessoal</h2>
              <p className="mt-1 text-sm text-muted">
                Abre a festa como {me.name} em outro aparelho. Não compartilhe.
              </p>
              <div className="mt-3">
                <CopyLink
                  path={`/p/${id}/k/${tokens.get(me.id)}`}
                  label="Copiar"
                />
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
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
