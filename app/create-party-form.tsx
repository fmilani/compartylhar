"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { randomId } from "@/lib/ids";
import { MAX_TEXT } from "@/lib/types";
import { useCreateParty } from "./party-creator";

export function CreatePartyForm() {
  const create = useCreateParty();
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") ?? "").trim().slice(0, MAX_TEXT);
        const hostName = String(data.get("hostName") ?? "")
          .trim()
          .slice(0, MAX_TEXT);
        if (!name || !hostName) {
          return setError("Dá um nome pra festa e diz como você se chama.");
        }
        setError("");
        create({ id: randomId(), name, hostName });
      }}
      className="mt-4 grid gap-4"
    >
      <Field name="name">
        <FieldLabel className="eyebrow">Nome da festa</FieldLabel>
        <Input
          required
          maxLength={MAX_TEXT}
          placeholder="Churrasco de sábado"
          className="input mt-1.5"
        />
      </Field>
      <Field name="hostName">
        <FieldLabel className="eyebrow">Seu nome</FieldLabel>
        <Input
          required
          maxLength={MAX_TEXT}
          autoComplete="given-name"
          placeholder="Como a galera te chama"
          className="input mt-1.5"
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm font-semibold text-coral">
          {error}
        </p>
      )}
      <button type="submit" className="btn-coral mt-1">
        Criar festa →
      </button>
    </form>
  );
}
