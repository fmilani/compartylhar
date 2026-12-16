import type { Metadata } from "next";
import { getAttendeeExpenses } from "@/lib/party";
import { ExpenseToggle } from "./expense-toggle";

export async function generateMetadata({
  params,
}: PageProps<"/party/[id]/[attendee]">): Promise<Metadata> {
  const { id, attendee } = await params;
  const { partyName } = await getAttendeeExpenses(
    id,
    decodeURIComponent(attendee),
  );
  return { title: partyName };
}

export default async function AttendeePage({
  params,
}: PageProps<"/party/[id]/[attendee]">) {
  const { id, attendee: encoded } = await params;
  const attendee = decodeURIComponent(encoded);
  const { partyName, attendeeName, expenses } = await getAttendeeExpenses(
    id,
    attendee,
  );

  return (
    <>
      <h1 className="my-8 text-center text-3xl font-bold">{partyName}</h1>
      {expenses.length > 0 ? (
        <>
          <h2 className="text-xl font-bold">
            {attendeeName}, diz aí o que você vai dividir!
          </h2>
          <p className="mb-8 text-sm">
            É só clicar nos itens que você vai dividir.
            <br />
            Sua escolha é salva a cada clique.
          </p>
          <ul className="grid grid-cols-1 gap-2">
            {expenses.map((expense) => (
              <li key={expense.description}>
                <ExpenseToggle
                  partyId={id}
                  attendee={attendee}
                  description={expense.description}
                  shared={expense.share}
                />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <h2 className="text-xl font-bold">
          {attendeeName}, nenhuma despesa foi adicionada ainda!
        </h2>
      )}
    </>
  );
}
