"use client";

import { useActionState, useState } from "react";
import { Button } from "@ui-sdk/react/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { createParty } from "@/app/actions";

export function CreatePartyForm() {
  const [name, setName] = useState("");
  const [state, action, pending] = useActionState(createParty, undefined);

  return (
    <>
      <h1 className="my-8 text-center text-4xl font-bold break-words">
        {name || "Criar Festa"}
      </h1>
      <form action={action} className="grid grid-cols-1 gap-6">
        <Field name="name">
          <FieldLabel>Nome da Festa</FieldLabel>
          <Input
            required
            value={name}
            onValueChange={(value) => setName(value)}
            className="text-field mt-1"
          />
          <FieldError
            match="valueMissing"
            className="mt-1 text-sm text-rose-600"
          >
            Dá um nome pra festa.
          </FieldError>
        </Field>
        <Field name="splitwiseApiKey">
          <FieldLabel>API key do Splitwise</FieldLabel>
          <Input required autoComplete="off" className="text-field mt-1" />
          <FieldDescription className="mt-1 text-sm text-slate-700">
            Você pode obter sua chave{" "}
            <a
              className="underline"
              href="https://secure.splitwise.com/apps"
              target="_blank"
              rel="noreferrer noopener nofollow"
            >
              nesse link
            </a>
          </FieldDescription>
          <FieldError
            match="valueMissing"
            className="mt-1 text-sm text-rose-600"
          >
            Sem a API key não dá pra criar o grupo no Splitwise.
          </FieldError>
        </Field>
        {state?.error && <p className="text-sm text-rose-600">{state.error}</p>}
        <Button
          type="submit"
          disabled={pending}
          focusableWhenDisabled
          className="brand-gradient w-full rounded-lg py-4 text-white data-disabled:opacity-70"
        >
          {pending ? "Criando…" : "Partiu chamar a galera!"}
        </Button>
      </form>
    </>
  );
}
