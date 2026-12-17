"use client";

import { useActionState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { createPartyAction } from "./actions";

export function CreatePartyForm() {
  const [state, action, pending] = useActionState(createPartyAction, undefined);

  return (
    <form action={action} className="mt-4 grid gap-4">
      <Field name="name">
        <FieldLabel className="eyebrow">Nome da festa</FieldLabel>
        <Input
          required
          maxLength={60}
          placeholder="Churrasco de sábado"
          className="input mt-1.5"
        />
      </Field>
      <Field name="hostName">
        <FieldLabel className="eyebrow">Seu nome</FieldLabel>
        <Input
          required
          maxLength={60}
          autoComplete="given-name"
          placeholder="Como a galera te chama"
          className="input mt-1.5"
        />
      </Field>
      {state?.error && (
        <p role="alert" className="text-sm font-semibold text-coral">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-coral mt-1">
        {pending ? "Criando…" : "Criar festa →"}
      </button>
    </form>
  );
}
