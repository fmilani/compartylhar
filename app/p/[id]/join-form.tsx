"use client";

import { useState } from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { joinPartyAction } from "@/app/actions";
import { MAX_TEXT } from "@/lib/types";
import { useParty } from "./party-context";

export function JoinForm() {
  const { party, run } = useParty();
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name") ?? "")
          .trim()
          .slice(0, MAX_TEXT);
        if (!name) return setError("Diz como você se chama.");
        // Joined at once: the page switches to the guest's receipt while the server saves them.
        const guest = { id: crypto.randomUUID(), name, isHost: false, done: false };
        run({ type: "join", guest }, () => joinPartyAction(party.id, guest.id, name));
      }}
      className="mt-4 grid gap-3 sm:flex sm:items-end"
    >
      <Field name="name" className="flex-1">
        <FieldLabel className="eyebrow">Seu nome</FieldLabel>
        <Input
          required
          maxLength={MAX_TEXT}
          autoComplete="given-name"
          placeholder="Como a galera te chama"
          className="input mt-1.5"
        />
      </Field>
      <button type="submit" className="btn-coral">
        Entrar →
      </button>
      {error && (
        <p role="alert" className="text-sm font-semibold text-coral sm:basis-full">
          {error}
        </p>
      )}
    </form>
  );
}
