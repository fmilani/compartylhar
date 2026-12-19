import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db, must } from "./db";
import { randomId } from "./ids";
import type { Guest, Party } from "./types";

export type { Expense, Guest, Party } from "./types";

const cookieName = (partyId: string) => `guest-${partyId}`;
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Remembers on this browser that the holder of `token` is a guest of the party. */
export async function rememberGuest(partyId: string, token: string) {
  (await cookies()).set(cookieName(partyId), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

/**
 * A party with its guests, expenses and shares, in one query. Deduplicated per request, since the
 * page and its metadata both read it.
 */
export const getParty = cache(async (id: string): Promise<Party | null> => {
  const party = must(
    await db
      .from("parties")
      .select(
        `id, name,
         guests (id, seq, name, is_host, done_at),
         expenses (id, seq, description, cents, shares (guest_id))`,
      )
      .eq("id", id)
      .maybeSingle(),
  );
  if (!party) return null;

  const guests = party.guests.toSorted((a, b) => a.seq - b.seq);
  const order = new Map(guests.map((g, i) => [g.id, i]));

  return {
    id: party.id,
    name: party.name,
    guests: guests.map((g) => ({
      id: g.id,
      name: g.name,
      isHost: g.is_host,
      done: g.done_at !== null,
    })),
    expenses: party.expenses
      .toSorted((a, b) => a.seq - b.seq)
      .map((e) => ({
        id: e.id,
        description: e.description,
        cents: e.cents,
        guestIds: e.shares
          .map((s) => s.guest_id)
          .toSorted((a, b) => order.get(a)! - order.get(b)!),
      })),
  };
});

/** The guest this browser belongs to in the party, if any. */
export async function getCurrentGuest(partyId: string): Promise<Guest | null> {
  const token = (await cookies()).get(cookieName(partyId))?.value;
  if (!token) return null;
  return findGuestByToken(partyId, token);
}

export const findGuestByToken = cache(
  async (partyId: string, token: string): Promise<Guest | null> => {
    const row = must(
      await db
        .from("guests")
        .select("id, name, is_host, done_at")
        .eq("party_id", partyId)
        .eq("token", token)
        .maybeSingle(),
    );
    return row
      ? { id: row.id, name: row.name, isHost: row.is_host, done: row.done_at !== null }
      : null;
  },
);

/** The secret tokens of the given guests, by guest id. */
export async function getGuestTokens(guestIds: string[]) {
  const rows = must(
    await db.from("guests").select("id, token").in("id", guestIds),
  );
  return Object.fromEntries((rows ?? []).map((r) => [r.id, r.token]));
}

/** Creates a party and its host. The browser picks the party id, so it can show it right away. */
export async function createParty(id: string, name: string, hostName: string) {
  const token = randomId(24);
  must(
    await db.rpc("create_party", {
      party_id: id,
      party_name: name,
      host_name: hostName,
      host_token: token,
    }),
  );
  return token;
}

/** Adds a guest under the id the browser picked, and returns their secret token. */
export async function addGuest(partyId: string, id: string, name: string) {
  const token = randomId(24);
  must(await db.from("guests").insert({ id, party_id: partyId, token, name }));
  return token;
}

/** Marks a guest as done marking their shares, or reopens their receipt. */
export async function setDone(partyId: string, guestId: string, done: boolean) {
  must(
    await db
      .from("guests")
      .update({ done_at: done ? new Date().toISOString() : null })
      .eq("id", guestId)
      .eq("party_id", partyId),
  );
}

export async function removeGuest(partyId: string, guestId: string) {
  must(
    await db
      .from("guests")
      .delete()
      .eq("id", guestId)
      .eq("party_id", partyId)
      .eq("is_host", false),
  );
}

export async function addExpense(
  partyId: string,
  expense: { id: string; description: string; cents: number },
) {
  must(await db.from("expenses").insert({ ...expense, party_id: partyId }));
}

export async function removeExpense(partyId: string, expenseId: string) {
  must(
    await db
      .from("expenses")
      .delete()
      .eq("id", expenseId)
      .eq("party_id", partyId),
  );
}

export async function setShare(
  partyId: string,
  expenseId: string,
  guestId: string,
  shared: boolean,
) {
  const expense = must(
    await db
      .from("expenses")
      .select("id")
      .eq("id", expenseId)
      .eq("party_id", partyId)
      .maybeSingle(),
  );
  if (!expense) return;

  if (shared) {
    must(
      await db
        .from("shares")
        .upsert(
          { expense_id: expenseId, guest_id: guestId },
          { ignoreDuplicates: true },
        ),
    );
  } else {
    must(
      await db
        .from("shares")
        .delete()
        .eq("expense_id", expenseId)
        .eq("guest_id", guestId),
    );
  }
}
