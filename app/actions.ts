"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { API_URL, partyTag, type Friend } from "@/lib/party";

async function post(path: string, body?: unknown) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`POST ${path} failed: ${response.status}`);
  return response.json();
}

const party = (id: string) => `/party/${encodeURIComponent(id)}`;

export async function createParty(
  _state: { error?: string } | undefined,
  formData: FormData,
) {
  const name = String(formData.get("name") ?? "").trim();
  const splitwiseApiKey = String(formData.get("splitwiseApiKey") ?? "").trim();
  if (!name || !splitwiseApiKey) {
    return { error: "Preencha o nome da festa e a API key do Splitwise." };
  }
  const id: string = await post("/party", { name, splitwiseApiKey });
  redirect(`/party/${id}`);
}

export async function addAttendee(
  partyId: string,
  attendee: Friend,
  isHost: boolean,
) {
  await post(`${party(partyId)}/attendee`, attendee);
  updateTag(partyTag(partyId));
  if (!isHost) redirect(`/party/${partyId}/${encodeURIComponent(attendee.email)}`);
}

export async function addExpense(
  partyId: string,
  expense: { description: string; value: string },
) {
  await post(`${party(partyId)}/expense`, expense);
  updateTag(partyTag(partyId));
}

export async function toggleExpense(
  partyId: string,
  attendee: string,
  expense: string,
) {
  await post(`${party(partyId)}/${encodeURIComponent(attendee)}`, { expense });
  updateTag(partyTag(partyId));
}

export async function charge(partyId: string) {
  await post(`${party(partyId)}/charge`);
  updateTag(partyTag(partyId));
}
