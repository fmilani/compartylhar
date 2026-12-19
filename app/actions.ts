"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { isPartyId, isUuid } from "@/lib/ids";
import {
  addExpense,
  addGuest,
  createParty,
  getCurrentGuest,
  getParty,
  rememberGuest,
  removeExpense,
  removeGuest,
  setDone,
  setShare,
} from "@/lib/party";
import { MAX_CENTS, MAX_TEXT, type ActionResult } from "@/lib/types";

// The browser shows each change before these run, so they only report what went wrong. Every one
// checks the guest cookie: anyone can post to a Server Action, not just the app's own UI.

const clean = (value: unknown) =>
  typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "";

async function requireGuest(partyId: string) {
  const guest = await getCurrentGuest(partyId);
  if (!guest) throw new Error("Você não está nessa festa.");
  return guest;
}

async function requireHost(partyId: string) {
  const guest = await requireGuest(partyId);
  if (!guest.isHost) throw new Error("Só quem organiza a festa pode fazer isso.");
  return guest;
}

/** Runs a change, turning a refused one into a message for the browser. */
async function attempt(change: () => Promise<void>): Promise<ActionResult> {
  try {
    await change();
  } catch (error) {
    console.error(error);
    return {
      error:
        error instanceof Error && error.message.startsWith("Só ")
          ? error.message
          : error instanceof Error && error.message.startsWith("Você ")
            ? error.message
            : "Não deu pra salvar. Tenta de novo?",
    };
  }
  refresh();
}

export async function createPartyAction(input: {
  id: string;
  name: string;
  hostName: string;
}): Promise<ActionResult> {
  const name = clean(input.name);
  const hostName = clean(input.hostName);
  if (!isPartyId(input.id) || !name || !hostName) {
    return { error: "Dá um nome pra festa e diz como você se chama." };
  }
  try {
    await rememberGuest(input.id, await createParty(input.id, name, hostName));
  } catch (error) {
    console.error(error);
    return { error: "Não deu pra criar a festa. Tenta de novo?" };
  }
  redirect(`/p/${input.id}`);
}

export async function joinPartyAction(
  partyId: string,
  guestId: string,
  name: string,
): Promise<ActionResult> {
  const cleanName = clean(name);
  if (!isUuid(guestId) || !cleanName) return { error: "Diz como você se chama." };
  if (!(await getParty(partyId))) return { error: "Essa festa não existe mais." };
  return attempt(async () => {
    if (await getCurrentGuest(partyId)) return;
    await rememberGuest(partyId, await addGuest(partyId, guestId, cleanName));
  });
}

export async function addExpenseAction(
  partyId: string,
  expense: { id: string; description: string; cents: number },
): Promise<ActionResult> {
  const description = clean(expense.description);
  const { id, cents } = expense;
  if (!isUuid(id) || !description) return { error: "Descreva a despesa." };
  if (!Number.isInteger(cents) || cents <= 0 || cents > MAX_CENTS) {
    return { error: "Coloque um valor maior que zero." };
  }
  return attempt(async () => {
    await requireHost(partyId);
    await addExpense(partyId, { id, description, cents });
  });
}

export async function removeExpenseAction(
  partyId: string,
  expenseId: string,
): Promise<ActionResult> {
  return attempt(async () => {
    await requireHost(partyId);
    await removeExpense(partyId, expenseId);
  });
}

export async function removeGuestAction(
  partyId: string,
  guestId: string,
): Promise<ActionResult> {
  return attempt(async () => {
    await requireHost(partyId);
    await removeGuest(partyId, guestId);
  });
}

export async function setShareAction(
  partyId: string,
  expenseId: string,
  shared: boolean,
): Promise<ActionResult> {
  return attempt(async () => {
    const guest = await requireGuest(partyId);
    if (guest.done) {
      throw new Error("Você já fechou sua conta. Toque em Editar pra mudar.");
    }
    await setShare(partyId, expenseId, guest.id, shared);
  });
}

export async function setDoneAction(
  partyId: string,
  done: boolean,
): Promise<ActionResult> {
  return attempt(async () => {
    const guest = await requireGuest(partyId);
    await setDone(partyId, guest.id, done);
  });
}
