import { describe, expect, test } from "bun:test";
import { applyChange, type PartyState } from "./party-state";

const base: PartyState = {
  party: {
    id: "p",
    name: "Churrasco",
    guests: [
      { id: "ana", name: "Ana", isHost: true, done: false },
      { id: "bia", name: "Bia", isHost: false, done: false },
      { id: "caio", name: "Caio", isHost: false, done: false },
    ],
    expenses: [
      { id: "beer", description: "Cerveja", cents: 9000, guestIds: ["ana"] },
    ],
  },
  me: { id: "ana", name: "Ana", isHost: true, done: false },
};

describe("applyChange", () => {
  test("keeps sharers in joining order", () => {
    let state = applyChange(base, {
      type: "share",
      expenseId: "beer",
      guestId: "caio",
      shared: true,
    });
    state = applyChange(state, {
      type: "share",
      expenseId: "beer",
      guestId: "bia",
      shared: true,
    });
    expect(state.party.expenses[0].guestIds).toEqual(["ana", "bia", "caio"]);
  });

  test("is idempotent, since React applies pending changes again", () => {
    const share = {
      type: "share",
      expenseId: "beer",
      guestId: "bia",
      shared: true,
    } as const;
    const once = applyChange(base, share);
    expect(applyChange(once, share)).toEqual(once);

    const expense = { id: "meat", description: "Picanha", cents: 1, guestIds: [] };
    const added = applyChange(base, { type: "add-expense", expense });
    expect(applyChange(added, { type: "add-expense", expense })).toEqual(added);

    const guest = { id: "dani", name: "Dani", isHost: false, done: false };
    const joined = applyChange({ ...base, me: null }, { type: "join", guest });
    expect(joined.me).toEqual(guest);
    expect(applyChange(joined, { type: "join", guest })).toEqual(joined);
  });

  test("removing a guest takes them off every expense", () => {
    const state = applyChange(base, { type: "remove-guest", guestId: "ana" });
    expect(state.party.guests.map((g) => g.id)).toEqual(["bia", "caio"]);
    expect(state.party.expenses[0].guestIds).toEqual([]);
  });

  test("a guest closes and reopens their receipt", () => {
    const done = applyChange(base, { type: "done", guestId: "ana", done: true });
    expect(done.me?.done).toBe(true);
    expect(done.party.guests.find((g) => g.id === "ana")?.done).toBe(true);
    expect(done.party.guests.find((g) => g.id === "bia")?.done).toBe(false);
    const reopened = applyChange(done, { type: "done", guestId: "ana", done: false });
    expect(reopened.me?.done).toBe(false);
  });

  test("a new expense reopens everyone, since it might be theirs", () => {
    let state = applyChange(base, { type: "done", guestId: "ana", done: true });
    state = applyChange(state, { type: "done", guestId: "bia", done: true });
    const expense = { id: "ice", description: "Gelo", cents: 1500, guestIds: [] };
    state = applyChange(state, { type: "add-expense", expense });
    expect(state.party.guests.every((g) => !g.done)).toBe(true);
    expect(state.me?.done).toBe(false);
  });

  test("removes an expense", () => {
    const state = applyChange(base, { type: "remove-expense", expenseId: "beer" });
    expect(state.party.expenses).toEqual([]);
  });
});
