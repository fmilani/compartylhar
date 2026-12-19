"use client";

import { useRef, useState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input";
import { addExpenseAction } from "@/app/actions";
import { MAX_CENTS, MAX_TEXT } from "@/lib/types";
import { useParty } from "./party-context";

export function NewExpense() {
  const { party, run, preview } = useParty();
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState<number | null>(null);
  const [error, setError] = useState("");

  function add(formData: FormData) {
    const description = String(formData.get("description") ?? "")
      .trim()
      .slice(0, MAX_TEXT);
    const cents = Math.round((value ?? 0) * 100);
    if (!description) return setError("Descreva a despesa.");
    if (cents <= 0 || cents > MAX_CENTS) {
      return setError("Coloque um valor maior que zero.");
    }
    setError("");

    // The id is made here, so the line shows at once and keeps its key when the server confirms it.
    const expense = { id: crypto.randomUUID(), description, cents, guestIds: [] };
    run({ type: "add-expense", expense }, () =>
      addExpenseAction(party.id, { id: expense.id, description, cents }),
    );

    // Ready for the next expense right away.
    form.current?.reset();
    setValue(null);
    form.current?.querySelector<HTMLInputElement>("input")?.focus();
  }

  return (
    <form
      ref={form}
      onSubmit={(event) => {
        event.preventDefault();
        add(new FormData(event.currentTarget));
      }}
      className="mt-3"
    >
      {/* Disabled for the moment a new party is still being created. */}
      <fieldset
        disabled={preview}
        className="grid grid-cols-[1fr_8.5rem] gap-3 disabled:opacity-60 sm:grid-cols-[1fr_9rem_auto] sm:items-end"
      >
      <Field name="description" className="col-span-2 sm:col-span-1">
        <FieldLabel className="eyebrow">O que foi</FieldLabel>
        <Input
          required
          maxLength={MAX_TEXT}
          placeholder="Cerveja, picanha, gelo…"
          className="input mt-1.5"
        />
      </Field>
      <Field>
        <NumberInput
          name="value"
          required
          value={value}
          onValueChange={setValue}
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
      <button type="submit" className="btn-ink self-end">
        + Adicionar
      </button>
      {error && (
        <p role="alert" className="col-span-full text-sm font-semibold text-coral">
          {error}
        </p>
      )}
      </fieldset>
    </form>
  );
}
