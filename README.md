# compartylhar

Split a party's bill so everyone pays only for what they had. Some people drink and some don't,
some eat meat and some don't: the host lists the party's expenses, invites the guests with a link,
and each guest marks the expenses they share. Every expense is split evenly among the people who
marked it, and everyone sees their share right away.

Built with [Next.js](https://nextjs.org) 16 (App Router, Cache Components, Server Actions), React 19,
Tailwind CSS 4, [ui-sdk](https://ui-sdk.dev) and Bun.

## How it works

- **Create a party** on the home page with its name and your name. You're its host.
- **Add expenses** (description and value). Only the host can add or remove them.
- **Invite guests** with the party link. Each guest joins with their name; a cookie remembers them
  on that browser.
- **Mark expenses**: each guest taps the ones they share and sees their part, and everyone's, live.
- **Personal links** (`/p/<party>/k/<token>`) sign a browser in as a guest, to switch devices. The
  host can copy any guest's link to mark expenses for them.

Leftover cents go to the first guests who joined, so the shares always add up to the expense.

## Development

```bash
bun install
cp .env.example .env.local   # then fill in SUPABASE_SECRET_KEY
bun dev                      # http://localhost:3000
bun test                     # unit tests for the split math
bun run build
```

## Data

Data lives in Supabase Postgres (project `yescifbwxuzgqtbzbxje`). The schema is in
`supabase/migrations/`.

- Only the Next.js server talks to the database, with `@supabase/supabase-js` and the secret key
  (`lib/db.ts`, imported only by server code). Guests are identified by the app's own cookie
  tokens, not Supabase Auth, and every Server Action checks them.
- Row level security is on with no policies, and the `anon` and `authenticated` roles have no
  grants, so the publishable key can't read or write anything.

Changing the schema:

```bash
export SUPABASE_ACCESS_TOKEN=...                # a personal access token
bunx supabase migration new <name>              # write the SQL in the new file
bunx supabase db push --remote                  # apply it to the project
bunx supabase gen types --lang typescript --linked > lib/database.types.ts
```
