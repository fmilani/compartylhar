import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db, must } from "./db";

export type Guest = {
  id: string;
  name: string;
  isHost: boolean;
};

export type Expense = {
  id: string;
  description: string;
  cents: number;
  /** Ids of the guests sharing this expense, in the order they joined. */
  guestIds: string[];
};

export type Party = {
  id: string;
  name: string;
  guests: Guest[];
  expenses: Expense[];
};

const ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** A random, URL-safe id. 12 characters for party ids, 24 for secret tokens. */
export function randomId(length = 12) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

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
         guests (id, seq, name, is_host),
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
    guests: guests.map((g) => ({ id: g.id, name: g.name, isHost: g.is_host })),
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
        .select("id, name, is_host")
        .eq("party_id", partyId)
        .eq("token", token)
        .maybeSingle(),
    );
    return row ? { id: row.id, name: row.name, isHost: row.is_host } : null;
  },
);

/** The secret tokens of the given guests, by guest id. */
export async function getGuestTokens(guestIds: string[]) {
  const rows = must(
    await db.from("guests").select("id, token").in("id", guestIds),
  );
  return new Map((rows ?? []).map((r) => [r.id, r.token]));
}

export async function createParty(name: string, hostName: string) {
  const partyId = randomId();
  const token = randomId(24);
  must(
    await db.rpc("create_party", {
      party_id: partyId,
      party_name: name,
      host_name: hostName,
      host_token: token,
    }),
  );
  return { partyId, token };
}

export async function addGuest(partyId: string, name: string) {
  const token = randomId(24);
  must(await db.from("guests").insert({ party_id: partyId, token, name }));
  return token;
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
  description: string,
  cents: number,
) {
  must(
    await db
      .from("expenses")
      .insert({ party_id: partyId, description, cents }),
  );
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
  if (!expense) throw new Error("Expense not found");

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
