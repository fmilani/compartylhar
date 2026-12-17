"use client";

import { useActionState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { joinPartyAction } from "@/app/actions";

export function JoinForm({ partyId }: { partyId: string }) {
  const [state, action, pending] = useActionState(
    joinPartyAction.bind(null, partyId),
    undefined,
  );

  return (
    <form action={action} className="mt-4 grid gap-3 sm:flex sm:items-end">
      <Field name="name" className="flex-1">
        <FieldLabel className="eyebrow">Seu nome</FieldLabel>
        <Input
          required
          maxLength={60}
          autoComplete="given-name"
          placeholder="Como a galera te chama"
          className="input mt-1.5"
        />
      </Field>
      <button type="submit" disabled={pending} className="btn-coral">
        {pending ? "Entrando…" : "Entrar →"}
      </button>
      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-coral sm:basis-full">
          {state.error}
        </p>
      )}
    </form>
  );
}
