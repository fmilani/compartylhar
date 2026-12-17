"use client";

import { Button } from "@ui-sdk/react/button";
import { toast } from "@ui-sdk/react/toast";
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/** Shows an app link as a full URL and copies it. */
export function CopyLink({ path, label }: { path: string; label: string }) {
  const origin = useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => "",
  );
  const url = `${origin}${path}`;

  return (
    <div className="flex flex-col gap-2">
      <input
        readOnly
        value={url.replace(/^https?:\/\//, "")}
        aria-label="Link"
        onFocus={(e) => e.currentTarget.select()}
        className="input truncate bg-paper/70 font-mono text-xs"
      />
      <Button
        className="btn-ink w-full"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            toast.success("Link copiado!", { duration: 2000 });
          } catch {
            toast.error("Não deu pra copiar", {
              description: "Selecione o link e copie na mão.",
            });
          }
        }}
      >
        {label}
      </Button>
    </div>
  );
}
