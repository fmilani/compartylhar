# comPARTYlhar

Faça as contas da sua festa com facilidade: crie uma festa, chame a galera, adicione as despesas e
deixe o Splitwise dividir a conta.

Built with [Next.js](https://nextjs.org) (App Router), React, Tailwind CSS and
[ui-sdk](https://ui-sdk.dev) components.

## Development

```bash
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

The party data lives in an external API. Set `PARTY_API_URL` to point at it; it defaults to
`https://fmilani-party-charger.builtwithdark.com`.

Add `?host=1` to a party URL to add expenses and run the charge.
