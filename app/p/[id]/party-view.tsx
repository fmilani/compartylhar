"use client";

import { Receipt, Sharers } from "@/components/receipt";
import { formatCents } from "@/lib/split";
import { CopyLink } from "./copy-link";
import { ExpenseList } from "./expense-list";
import { GuestList } from "./guest-list";
import { JoinForm } from "./join-form";
import { NewExpense } from "./new-expense";
import { useParty } from "./party-context";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** The whole party page. It renders from the optimistic state, so every change shows at once. */
export function PartyView() {
  const { me } = useParty();
  return me ? <MemberView /> : <VisitorView />;
}

function Heading() {
  const { party, me } = useParty();
  const host = party.guests.find((g) => g.isHost);
  const total = party.expenses.reduce((sum, e) => sum + e.cents, 0);
  return (
    <div className="pt-2 pb-6">
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow">
          {!me
            ? `${host?.name ?? "Alguém"} te chamou pra`
            : me.isHost
              ? "Sua festa"
              : `Oi, ${me.name} · organizada por ${host?.name}`}
        </p>
        <SavingIndicator />
      </div>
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
}

function VisitorView() {
  const { party } = useParty();
  return (
    <div className="mx-auto w-full max-w-xl">
      <Heading />
      <div className="panel">
        <h2 className="text-xl font-bold">Entre na festa</h2>
        <p className="mt-1 text-muted">Depois é só marcar o que você consumiu.</p>
        <JoinForm />
      </div>
      {party.expenses.length > 0 && (
        <Receipt className="mt-8">
          <p className="eyebrow text-ink!">O que tem na festa</p>
          <ul className="mt-3 border-t-2 border-dashed border-ink pt-2">
            {party.expenses.map((e) => (
              <li key={e.id} className="grid gap-1 px-2 py-2">
                <span className="flex justify-between gap-4">
                  <span className="truncate font-semibold">{e.description}</span>
                  <span className="font-mono text-sm tabular-nums">
                    {formatCents(e.cents)}
                  </span>
                </span>
                <Sharers
                  people={e.guestIds.flatMap((id) => {
                    const guest = party.guests.find((g) => g.id === id);
                    return guest ? [guest] : [];
                  })}
                />
              </li>
            ))}
          </ul>
        </Receipt>
      )}
    </div>
  );
}

function MemberView() {
  const { party, me } = useParty();
  return (
    <>
      <Heading />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="grid min-w-0 gap-8">
          <Receipt>
            <ExpenseList />
          </Receipt>
          {me!.isHost && (
            <div className="panel">
              <h2 className="text-lg font-bold">Adicionar despesa</h2>
              <NewExpense />
            </div>
          )}
        </div>
        <aside className="grid min-w-0 gap-6">
          {me!.isHost && (
            <div className="panel bg-sky!">
              <h2 className="text-lg font-bold">Chame a galera</h2>
              <p className="mt-1 text-sm">
                Mande esse link no grupo. Cada um entra com o próprio nome.
              </p>
              <div className="mt-3">
                <CopyLink path={`/p/${party.id}`} label="Copiar convite" />
              </div>
            </div>
          )}
          <WhoPays />
          {!me!.isHost && <PersonalLink />}
        </aside>
      </div>
    </>
  );
}

const names = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

/** Whether everyone has closed their bill, and who's still marking. */
function ClosingStatus() {
  const { party, me } = useParty();
  if (party.expenses.length === 0) return null;
  const open = party.guests.filter((g) => !g.done);
  const closed = party.guests.length - open.length;

  if (open.length === 0) {
    return (
      <p
        role="status"
        className="mt-3 rounded-xl border-2 border-ink bg-lime px-3 py-2 text-sm font-semibold"
      >
        ✓ Todo mundo fechou a conta. Os valores estão certos!
      </p>
    );
  }
  return (
    <p
      role="status"
      className="mt-3 rounded-xl border-2 border-dashed border-ink px-3 py-2 text-sm"
    >
      <strong className="font-mono">
        {closed} de {party.guests.length}
      </strong>{" "}
      fecharam a conta. Falta{open.length > 1 ? "m" : ""}{" "}
      {names.format(open.map((g) => (g.id === me?.id ? "você" : g.name)))}.
    </p>
  );
}

function SavingIndicator() {
  const { saving, preview } = useParty();
  const busy = saving || preview;
  return (
    <span
      aria-live="polite"
      className={`flex shrink-0 items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase transition-opacity duration-300 ${busy ? "text-muted opacity-100" : "opacity-0"}`}
    >
      <span className="size-1.5 animate-pulse rounded-full bg-coral" />
      {busy ? (preview ? "criando" : "salvando") : ""}
    </span>
  );
}

function WhoPays() {
  const { party } = useParty();
  const total = party.expenses.reduce((sum, e) => sum + e.cents, 0);
  const unclaimed = party.expenses
    .filter((e) => e.guestIds.length === 0)
    .reduce((sum, e) => sum + e.cents, 0);
  const claimed = total - unclaimed;

  return (
    <div className="panel">
      <h2 className="text-lg font-bold">Quem paga quanto</h2>
      <ClosingStatus />
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-ink bg-paper"
        role="img"
        aria-label={`${formatCents(claimed)} de ${formatCents(total)} já tem dono`}
      >
        <div
          className="h-full bg-coral transition-[width] duration-300 ease-out"
          style={{ width: total ? `${(claimed / total) * 100}%` : 0 }}
        />
      </div>
      <p className="mt-1.5 font-mono text-xs text-muted">
        {formatCents(claimed)} de {formatCents(total)} já tem dono
      </p>
      <GuestList />
      {unclaimed > 0 && (
        <p className="mt-3 rounded-xl border-2 border-dashed border-ink bg-butter/60 p-3 text-sm">
          <strong className="font-mono">{formatCents(unclaimed)}</strong> em
          despesas que ninguém marcou ainda.
        </p>
      )}
    </div>
  );
}

function PersonalLink() {
  const { party, me, tokens } = useParty();
  const token = tokens[me!.id];
  return (
    <div className="rounded-2xl border-2 border-dashed border-ink/30 p-5">
      <h2 className="font-bold">Seu link pessoal</h2>
      <p className="mt-1 text-sm text-muted">
        Abre a festa como {me!.name} em outro aparelho. Não compartilhe.
      </p>
      <div className="mt-3">
        {token ? (
          <CopyLink path={`/p/${party.id}/k/${token}`} label="Copiar" />
        ) : (
          <div className="h-[5.75rem] animate-pulse rounded-xl bg-ink/5" />
        )}
      </div>
    </div>
  );
}
