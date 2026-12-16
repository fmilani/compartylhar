"use client";

import { useState } from "react";
import { Button } from "@ui-sdk/react/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@ui-sdk/react/combobox";
import { toast } from "@ui-sdk/react/toast";
import { addAttendee } from "@/app/actions";
import type { Friend } from "@/lib/party";

export function FriendsCombo({
  partyId,
  isHost,
  friends,
}: {
  partyId: string;
  isHost: boolean;
  friends: Friend[];
}) {
  const [email, setEmail] = useState<string | null>(null);
  const selected = friends.find((f) => f.email === email);

  return (
    <Combobox
      value={email}
      onValueChange={(value) => setEmail(value)}
      itemToLabel={(value) =>
        friends.find((f) => f.email === value)?.first_name ?? value
      }
      autoHighlight
    >
      <ComboboxLabel className="text-xs font-bold text-gray-700/54 uppercase">
        Bora? Coloca seu nome aqui embaixo:
      </ComboboxLabel>
      <div className="mt-2 flex items-center gap-2">
        <ComboboxInput
          placeholder="Nome ou e-mail"
          className="text-field flex-1 border-transparent drop-shadow-sm"
        />
        <Button
          disabled={!selected}
          onClick={async () => {
            if (!selected) return;
            try {
              await addAttendee(partyId, selected, isHost);
              setEmail(null);
              toast.success(`${selected.first_name} tá na festa!`);
            } catch {
              toast.error("Não deu pra confirmar sua presença");
            }
          }}
          className="brand-gradient rounded-lg px-4 py-3 text-xs text-white uppercase data-disabled:cursor-not-allowed data-disabled:border data-disabled:border-gray-200 data-disabled:bg-gray-50 data-disabled:bg-none data-disabled:text-gray-400 data-pending:opacity-70"
        >
          Bora!
        </Button>
      </div>
      <ComboboxContent
        sideOffset={4}
        className="m-0 max-h-[min(15rem,var(--available-height))] w-(--anchor-width) overflow-auto rounded-lg border-0 bg-white p-0 shadow-md"
      >
        <ComboboxEmpty className="px-3 text-sm text-gray-500 data-empty:py-3">
          Ninguém com esse nome.
        </ComboboxEmpty>
        <ComboboxList className="divide-y divide-dashed divide-gray-200">
          {friends.map((friend) => (
            <ComboboxItem
              key={friend.email}
              value={friend.email}
              label={friend.first_name}
              keywords={[friend.email, friend.last_name ?? ""]}
              className="flex cursor-pointer flex-col px-3 py-1.5 first:pt-3 last:pb-3 data-highlighted:bg-cyan-700/10 data-selected:font-bold"
            >
              <span>{friend.first_name}</span>
              <span className="text-sm text-gray-700">{friend.email}</span>
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
