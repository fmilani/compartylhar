import { cacheLife, cacheTag } from "next/cache";

export const API_URL =
  process.env.PARTY_API_URL ?? "https://fmilani-party-charger.builtwithdark.com";

export type Attendee = {
  email: string;
  first_name: string;
  last_name?: string | null;
  photo: string;
  answered: boolean;
  settled: boolean;
};

export type Friend = {
  email: string;
  first_name: string;
  last_name?: string | null;
};

export type Expense = {
  description: string;
  value: string;
  attendees: Record<string, boolean>;
};

export type Party = {
  name: string;
  group_id: string;
  expenses_created: boolean;
  attendees: Attendee[];
  expenses: Expense[];
};

export type AttendeeExpenses = {
  partyName: string;
  attendeeName: string;
  expenses: { description: string; share: boolean }[];
};

export const partyTag = (id: string) => `party-${id}`;

export async function getParty(
  id: string,
): Promise<{ party: Party; friends: Friend[] }> {
  "use cache";
  cacheLife("minutes");
  cacheTag(partyTag(id));
  const response = await fetch(`${API_URL}/party/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error(`Failed to load party ${id}`);
  return response.json();
}

export async function getAttendeeExpenses(
  id: string,
  attendee: string,
): Promise<AttendeeExpenses> {
  "use cache";
  cacheLife("minutes");
  cacheTag(partyTag(id));
  const response = await fetch(
    `${API_URL}/party/${encodeURIComponent(id)}/${encodeURIComponent(attendee)}`,
  );
  if (!response.ok) throw new Error(`Failed to load ${attendee} in ${id}`);
  return response.json();
}

export function formatBRL(value: number) {
  return `R$ ${value.toFixed(2).replace(".", ",")}`;
}
