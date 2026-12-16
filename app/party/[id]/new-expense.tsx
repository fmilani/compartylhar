"use client";

import { useState } from "react";
import { Button } from "@ui-sdk/react/button";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input";
import { toast } from "@ui-sdk/react/toast";
import { addExpense } from "@/app/actions";

export function NewExpense({ partyId }: { partyId: string }) {
  const [description, setDescription] = useState("");
  const [value, setValue] = useState<number | null>(null);

  return (
    <div className="flex items-end gap-2">
      <Field className="flex-1">
        <FieldLabel>Descrição</FieldLabel>
        <Input
          value={description}
          onValueChange={(v) => setDescription(v)}
          className="text-field mt-1"
        />
      </Field>
      <Field className="w-32">
        <NumberInput
          value={value}
          onValueChange={(v) => setValue(v)}
          min={0}
          step={0.01}
          locale="pt-BR"
          format={{ style: "currency", currency: "BRL" }}
        >
          <FieldLabel>Valor</FieldLabel>
          <NumberInputGroup>
            <NumberInputControl className="text-field mt-1" />
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <Button
        disabled={!description || !value}
        onClick={async () => {
          try {
            await addExpense(partyId, {
              description,
              value: String(value),
            });
            toast.success("Despesa adicionada", { description });
            setDescription("");
            setValue(null);
          } catch {
            toast.error("Não deu pra adicionar a despesa");
          }
        }}
        className="rounded-lg border border-cyan-700 px-4 py-2 hover:bg-cyan-700/10 data-disabled:cursor-not-allowed data-disabled:border-gray-200 data-disabled:text-gray-400 data-disabled:hover:bg-transparent data-pending:opacity-70"
      >
        Adicionar
      </Button>
    </div>
  );
}
