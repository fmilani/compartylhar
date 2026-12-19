import { Avatar, Check, Receipt, ReceiptTotal } from "@/components/receipt";
import { CreatePartyForm } from "./create-party-form";
import { PartyCreator } from "./party-creator";

const sample = [
  { item: "Cerveja", value: "R$ 22,50", on: true },
  { item: "Picanha", value: "R$ 33,34", on: true },
  { item: "Pão de alho", value: "R$ 6,00", on: true },
  { item: "Refrigerante zero", value: "—", on: false },
  { item: "Salada", value: "—", on: false },
];

export default function Home() {
  return (
    <PartyCreator>
    <div className="grid items-start gap-10 pt-4 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-10">
      <section>
        <p className="eyebrow">Dividir a conta da festa</p>
        <h1 className="mt-3 text-5xl leading-[0.95] font-extrabold tracking-tight text-balance sm:text-6xl">
          Cada um paga{" "}
          <span className="relative whitespace-nowrap">
            <span className="absolute inset-x-[-0.15em] bottom-[0.08em] -z-10 h-[0.45em] -rotate-1 bg-lime" />
            só o que
          </span>{" "}
          consumiu.
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted">
          Tem quem bebe e quem não bebe, quem come carne e quem não come. Liste
          o que foi comprado, mande o link, e cada convidado marca o que vai
          dividir.
        </p>

        <div className="panel mt-8 max-w-md">
          <h2 className="text-xl font-bold">Comece uma festa</h2>
          <CreatePartyForm />
        </div>
      </section>

      <aside aria-label="Exemplo" className="relative mx-auto w-full max-w-sm lg:mt-6">
        <span className="absolute -top-4 -right-2 z-10 rotate-6 rounded-full border-2 border-ink bg-butter px-3 py-1 text-sm font-bold shadow-hard-sm">
          a parte da Ana 👇
        </span>
        <Receipt className="rotate-2">
          <div className="flex items-center gap-3">
            <Avatar name="Ana" />
            <div>
              <p className="font-bold">Churrasco do Léo</p>
              <p className="font-mono text-xs text-ink/60">SÁB · 8 PESSOAS</p>
            </div>
          </div>
          <ul className="mt-4 border-t-2 border-dashed border-ink pt-2">
            {sample.map((line) => (
              <li
                key={line.item}
                data-pressed={line.on ? "" : undefined}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-2 py-2 data-pressed:bg-lime"
              >
                <Check />
                <span className={line.on ? "font-semibold" : "text-ink/45 line-through"}>
                  {line.item}
                </span>
                <span className="font-mono text-sm tabular-nums">{line.value}</span>
              </li>
            ))}
          </ul>
          <ReceiptTotal label="Total da Ana" value="R$ 61,84" />
        </Receipt>
      </aside>

      <ol className="grid gap-4 sm:grid-cols-3 lg:col-span-2">
        {[
          ["01", "Crie a festa", "e liste tudo o que foi comprado, com o valor."],
          ["02", "Mande o link", "no grupo. Cada um entra com o próprio nome."],
          ["03", "Cada um marca", "o que consumiu e vê a sua parte na hora."],
        ].map(([n, title, text]) => (
          <li key={n} className="rounded-2xl border-2 border-ink/15 p-5">
            <span className="font-mono text-sm text-coral">{n}</span>
            <p className="mt-1 font-bold">{title}</p>
            <p className="text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </div>
    </PartyCreator>
  );
}
