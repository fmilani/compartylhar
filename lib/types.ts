export type Guest = {
  id: string;
  name: string;
  isHost: boolean;
  /** Confirmed they've marked everything they share. Their receipt is locked until they reopen it. */
  done: boolean;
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
  /** In the order they joined. */
  guests: Guest[];
  /** In the order they were added. */
  expenses: Expense[];
};

/** What a Server Action returns: nothing when it worked, or a message to show. */
export type ActionResult = { error: string } | undefined;

export const MAX_TEXT = 60;
/** Most a single expense can be: R$ 10 million, well inside a Postgres integer. */
export const MAX_CENTS = 1_000_000_000;
