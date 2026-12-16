"use client";

import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";
import { charge } from "@/app/actions";

export function ChargeButton({ partyId }: { partyId: string }) {
  return (
    <Button
      onClick={async () => {
        try {
          await charge(partyId);
          toast.success("Contas feitas!", {
            description: "As despesas foram criadas no Splitwise.",
          });
        } catch {
          toast.error("Não deu pra fazer as contas");
        }
      }}
      pendingAnnouncement="Fazendo as contas"
      className="brand-gradient m-auto w-full rounded-lg px-16 py-4 text-white data-pending:opacity-70"
    >
      Fazer as contas
    </Button>
  );
}
