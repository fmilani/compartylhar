export type SplitExpense = {
  id: string;
  cents: number;
  guestIds: string[];
};

/**
 * Splits each expense evenly, in cents, among the guests sharing it. Cents that don't divide evenly
 * go one each to the first guests in the list, so the shares always add up to the expense.
 *
 * Returns, per guest id, the total they owe and what they owe for each expense they share.
 */
export function splitExpenses(expenses: SplitExpense[]) {
  const totals = new Map<string, number>();
  const shares = new Map<string, Map<string, number>>();

  for (const expense of expenses) {
    const count = expense.guestIds.length;
    if (count === 0) continue;
    const base = Math.floor(expense.cents / count);
    const remainder = expense.cents - base * count;
    expense.guestIds.forEach((guestId, i) => {
      const share = base + (i < remainder ? 1 : 0);
      totals.set(guestId, (totals.get(guestId) ?? 0) + share);
      if (!shares.has(guestId)) shares.set(guestId, new Map());
      shares.get(guestId)!.set(expense.id, share);
    });
  }

  return {
    totalFor: (guestId: string) => totals.get(guestId) ?? 0,
    shareOf: (guestId: string, expenseId: string) =>
      shares.get(guestId)?.get(expenseId) ?? 0,
  };
}

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatCents = (cents: number) => brl.format(cents / 100);
