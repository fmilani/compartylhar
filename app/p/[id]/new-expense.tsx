"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input";
import { addExpenseAction } from "@/app/actions";

export function NewExpense({ partyId }: { partyId: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    addExpenseAction.bind(null, partyId),
    undefined,
  );

  // Ready for the next expense once one is added.
  useEffect(() => {
    if (state?.ok) {
      form.current?.reset();
      form.current?.querySelector("input")?.focus();
    }
  }, [state]);

  return (
    <form
      ref={form}
      action={action}
      className="mt-3 grid grid-cols-[1fr_8.5rem] gap-3 sm:grid-cols-[1fr_9rem_auto] sm:items-end"
    >
      <Field name="description" className="col-span-2 sm:col-span-1">
        <FieldLabel className="eyebrow">O que foi</FieldLabel>
        <Input
          required
          maxLength={60}
          placeholder="Cerveja, picanha, gelo…"
          className="input mt-1.5"
        />
      </Field>
      <Field>
        <NumberInput
          name="value"
          required
          min={0.01}
          step={0.01}
          locale="pt-BR"
          format={{ style: "currency", currency: "BRL" }}
        >
          <FieldLabel className="eyebrow">Quanto</FieldLabel>
          <NumberInputGroup>
            <NumberInputControl
              placeholder="R$ 0,00"
              className="input mt-1.5 font-mono tabular-nums"
            />
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <button type="submit" disabled={pending} className="btn-ink self-end">
        {pending ? "…" : "+ Adicionar"}
      </button>
      {state?.error && (
        <p role="alert" className="col-span-full text-sm font-semibold text-coral">
          {state.error}
        </p>
      )}
    </form>
  );
}
