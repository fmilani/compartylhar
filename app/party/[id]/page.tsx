import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar";
import { formatBRL, getParty, type Attendee, type Party } from "@/lib/party";
import { ChargeButton } from "./charge-button";
import { FriendsCombo } from "./friends-combo";
import { NewExpense } from "./new-expense";

export async function generateMetadata({
  params,
}: PageProps<"/party/[id]">): Promise<Metadata> {
  const { id } = await params;
  const { party } = await getParty(id);
  return { title: party.name };
}

export default async function PartyPage({
  params,
  searchParams,
}: PageProps<"/party/[id]">) {
  const { id } = await params;
  const { host } = await searchParams;
  const isHost = Boolean(host);
  const { party, friends } = await getParty(id);
  const total = party.expenses.reduce((sum, e) => sum + Number(e.value), 0);

  return (
    <>
      <div className="my-12">
        <h1 className="text-3xl font-bold">{party.name}</h1>
        {party.expenses_created && (
          <div className="mt-2 rounded-lg bg-slate-200/60 p-3">
            <p>As contas foram feitas!</p>
            <p>
              <a
                className="underline"
                href={`https://secure.splitwise.com/#/groups/${party.group_id}`}
                target="_blank"
                rel="noopener noreferrer nofollow"
              >
                Acesse o Splitwise
              </a>{" "}
              para quitar sua dívida.
            </p>
          </div>
        )}
      </div>

      <h2 className="mb-1 text-2xl font-bold">Presenças confirmadas!</h2>
      <p className="mb-6 text-xs font-bold text-gray-700/54 uppercase">
        Total: {party.attendees.length} pessoas
      </p>
      <ul className="flex gap-4 overflow-x-auto pb-2">
        {party.attendees.map((attendee) => (
          <li key={attendee.email} className="flex-none">
            <AttendeeCard partyId={id} party={party} attendee={attendee} />
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <FriendsCombo
          partyId={id}
          isHost={isHost}
          friends={friends.filter(
            (f) => !party.attendees.some((a) => a.email === f.email),
          )}
        />
      </div>

      {isHost && (
        <div className="mt-12">
          <NewExpense partyId={id} />
        </div>
      )}

      <h2 className="mt-12 mb-1 text-2xl font-bold">Quanto custou?</h2>
      {party.expenses.length > 0 ? (
        <>
          <p className="mb-6 text-xs font-bold text-gray-700/54 uppercase">
            Total: {formatBRL(total)}
          </p>
          <ul className="divide-y divide-gray-200 rounded-2xl bg-white drop-shadow-sm">
            {party.expenses.map((expense) => {
              const sharing = Object.values(expense.attendees).filter(
                (v) => v === true,
              ).length;
              const each = sharing
                ? Math.floor((100 * Number(expense.value)) / sharing) / 100
                : 0;
              return (
                <li key={expense.description} className="p-4">
                  <div className="flex justify-between gap-4 font-bold">
                    <span className="truncate">{expense.description}</span>
                    <span className="flex-none">
                      {formatBRL(Number(expense.value))}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-500">
                    <span className="text-xs text-gray-700/54 uppercase">
                      {sharing}
                      {party.expenses_created ? " dividiram" : " dividindo"}
                    </span>
                    <span>{formatBRL(each)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p>Sem despesas ainda</p>
      )}

      {isHost && (
        <div className="py-4 text-center">
          <ChargeButton partyId={id} />
        </div>
      )}
    </>
  );
}

function AttendeeCard({
  partyId,
  party,
  attendee,
}: {
  partyId: string;
  party: Party;
  attendee: Attendee;
}) {
  const name = `${attendee.first_name} ${attendee.last_name || ""}`.trim();
  return (
    <Link
      href={`/party/${partyId}/${encodeURIComponent(attendee.email)}`}
      className="block w-36 rounded-2xl bg-white p-4 drop-shadow-sm hover:bg-gray-50"
    >
      <Avatar className="flex size-18 items-center justify-center overflow-hidden rounded-lg bg-cyan-700/10 text-2xl font-bold text-cyan-700">
        <AvatarImage
          src={attendee.photo}
          alt=""
          className="size-full object-cover"
        />
        <AvatarFallback aria-hidden="true">
          {attendee.first_name.slice(0, 1).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <p className="mt-3 truncate font-bold">{name}</p>
      <p className="mt-4 text-[0.625rem] font-extrabold text-gray-700/54 uppercase">
        {!attendee.answered ? (
          <span className="text-rose-600">Não respondeu</span>
        ) : !party.expenses_created ? (
          <span>Já respondeu</span>
        ) : attendee.settled ? (
          <span className="text-cyan-700">Já pagou</span>
        ) : (
          <span className="text-rose-600">Ainda não pagou</span>
        )}
      </p>
    </Link>
  );
}
