import { describe, expect, test } from "bun:test";
import { applyChange, type PartyState } from "./party-state";

const base: PartyState = {
  party: {
    id: "p",
    name: "Churrasco",
    guests: [
      { id: "ana", name: "Ana", isHost: true },
      { id: "bia", name: "Bia", isHost: false },
      { id: "caio", name: "Caio", isHost: false },
    ],
    expenses: [
      { id: "beer", description: "Cerveja", cents: 9000, guestIds: ["ana"] },
    ],
  },
  me: { id: "ana", name: "Ana", isHost: true },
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

    const guest = { id: "dani", name: "Dani", isHost: false };
    const joined = applyChange({ ...base, me: null }, { type: "join", guest });
    expect(joined.me).toEqual(guest);
    expect(applyChange(joined, { type: "join", guest })).toEqual(joined);
  });

  test("removing a guest takes them off every expense", () => {
    const state = applyChange(base, { type: "remove-guest", guestId: "ana" });
    expect(state.party.guests.map((g) => g.id)).toEqual(["bia", "caio"]);
    expect(state.party.expenses[0].guestIds).toEqual([]);
  });

  test("removes an expense", () => {
    const state = applyChange(base, { type: "remove-expense", expenseId: "beer" });
    expect(state.party.expenses).toEqual([]);
  });
});
