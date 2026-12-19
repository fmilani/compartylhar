import type { Expense, Guest, Party } from "./types";

/** A party as one browser sees it: the party, and who this browser is in it. */
export type PartyState = { party: Party; me: Guest | null };

/**
 * A change the browser shows before the server confirms it. Each one is idempotent, since React
 * applies pending changes again on top of every fresh server render until their action finishes.
 */
export type PartyChange =
  | { type: "join"; guest: Guest }
  | { type: "share"; expenseId: string; guestId: string; shared: boolean }
  | { type: "add-expense"; expense: Expense }
  | { type: "remove-expense"; expenseId: string }
  | { type: "remove-guest"; guestId: string }
  | { type: "done"; guestId: string; done: boolean };

export function applyChange(
  { party, me }: PartyState,
  change: PartyChange,
): PartyState {
  switch (change.type) {
    case "join": {
      const guests = party.guests.some((g) => g.id === change.guest.id)
        ? party.guests
        : [...party.guests, change.guest];
      return { party: { ...party, guests }, me: me ?? change.guest };
    }

    case "share": {
      const order = party.guests.map((g) => g.id);
      const expenses = party.expenses.map((e) => {
        if (e.id !== change.expenseId) return e;
        const ids = new Set(e.guestIds);
        if (change.shared) ids.add(change.guestId);
        else ids.delete(change.guestId);
        return { ...e, guestIds: order.filter((id) => ids.has(id)) };
      });
      return { party: { ...party, expenses }, me };
    }

    case "add-expense": {
      if (party.expenses.some((e) => e.id === change.expense.id)) {
        return { party, me };
      }
      // A new expense might be anyone's, so everyone has to look again. The database does the same.
      const reopen = (g: Guest) => (g.done ? { ...g, done: false } : g);
      return {
        party: {
          ...party,
          guests: party.guests.map(reopen),
          expenses: [...party.expenses, change.expense],
        },
        me: me && reopen(me),
      };
    }

    case "remove-expense":
      return {
        party: {
          ...party,
          expenses: party.expenses.filter((e) => e.id !== change.expenseId),
        },
        me,
      };

    case "done": {
      const mark = (g: Guest) =>
        g.id === change.guestId ? { ...g, done: change.done } : g;
      return {
        party: { ...party, guests: party.guests.map(mark) },
        me: me && mark(me),
      };
    }

    case "remove-guest":
      return {
        party: {
          ...party,
          guests: party.guests.filter((g) => g.id !== change.guestId),
          expenses: party.expenses.map((e) => ({
            ...e,
            guestIds: e.guestIds.filter((id) => id !== change.guestId),
          })),
        },
        me,
      };
  }
}
