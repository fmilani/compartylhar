"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  addExpense,
  addGuest,
  createParty,
  getCurrentGuest,
  getParty,
  rememberGuest,
  removeExpense,
  removeGuest,
  setShare,
} from "@/lib/party";

/** What a form action returns: an error to show, or when it last succeeded. */
export type FormState = { error?: string; ok?: number } | undefined;

const MAX_NAME = 60;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "")
    .trim()
    .slice(0, MAX_NAME);
}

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

export async function createPartyAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = text(formData, "name");
  const hostName = text(formData, "hostName");
  if (!name || !hostName) {
    return { error: "Dá um nome pra festa e diz como você se chama." };
  }
  const { partyId, token } = await createParty(name, hostName);
  await rememberGuest(partyId, token);
  redirect(`/p/${partyId}`);
}

export async function joinPartyAction(
  partyId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = text(formData, "name");
  if (!name) return { error: "Diz como você se chama." };
  if (!(await getParty(partyId))) return { error: "Essa festa não existe mais." };
  if (!(await getCurrentGuest(partyId))) {
    await rememberGuest(partyId, await addGuest(partyId, name));
  }
  refresh();
  return { ok: Date.now() };
}

export async function addExpenseAction(
  partyId: string,
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireHost(partyId);
  const description = text(formData, "description");
  const value = Number(formData.get("value"));
  const cents = Math.round(value * 100);
  if (!description) return { error: "Descreva a despesa." };
  if (!Number.isFinite(cents) || cents <= 0) {
    return { error: "Coloque um valor maior que zero." };
  }
  await addExpense(partyId, description, cents);
  refresh();
  return { ok: Date.now() };
}

export async function removeExpenseAction(partyId: string, expenseId: string) {
  await requireHost(partyId);
  await removeExpense(partyId, expenseId);
  refresh();
}

export async function removeGuestAction(partyId: string, guestId: string) {
  await requireHost(partyId);
  await removeGuest(partyId, guestId);
  refresh();
}

export async function setShareAction(
  partyId: string,
  expenseId: string,
  shared: boolean,
) {
  const guest = await requireGuest(partyId);
  await setShare(partyId, expenseId, guest.id, shared);
  refresh();
}
