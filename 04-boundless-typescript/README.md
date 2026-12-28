# The Shopping Cart With BoundlessDB

A customer fills a cart and orders it. Meanwhile the warehouse and pricing change things, and the shop reacts. The same example as in the other folders, in TypeScript, from the model to a running application.

**[Open the shop](https://sbortz.github.io/understanding-eventsourcing-dotnet/)**, it runs in your browser · **[Two customers, one webcam](https://boundlessdb.dev/shop)** shows how it decides · [The model](shopping.giraflow.json), made with [Giraflow](https://giraflow.dev) · Built with [BoundlessDB](https://boundlessdb.dev)

## Run It

```bash
npm install
npm install --prefix frontend
npm run build --prefix frontend
npm start
```

It opens at `http://localhost:3000`, with the events in a SQLite file. To look at the model:

```bash
npx giraflow shopping.giraflow.json
```

## How It Is Built

```
shopping.giraflow.json   the model: one story from the full shelf to the order, and scenarios
src/
  events.ts              everything that can happen, and what connects it
  slices/                one file for each command and each view of the model
  shop.ts                puts them together, with the two things that the shop does by itself
  http.ts                which address is what
  server.ts              on a Node server
  storage.ts             PostgreSQL or SQLite
api/                     on Vercel
frontend/                the pages, and the shop without a server (local-shop.ts)
test/
  model.test.ts          plays the model through with the real code
  shop.test.ts           two customers at the same moment, a service that does not answer
```

**A slice is one file.** `add-item.ts` says what the command looks at (`query`), what it makes of it (`evolve`) and what it decides (`decide`). It shares nothing with `remove-item.ts`, although both need to know what is in the cart. So one can be changed without looking at the other.

**The query is the boundary.** `submit-cart.ts` looks at the cart and at the stock of each product in it. If one of them changes before the order is stored, `execute()` decides again. Nobody writes a lock or a retry.

**Views are made when somebody asks**, from the events. That fits serverless functions, because nothing has to keep running. When the log gets long, let [projections](https://boundlessdb.dev/docs/live#projections) remember the state.

**What the shop does by itself** follows from views too. `CartsToPublish` is a list of things to do: if the shipping service does not answer, the order stays on it and is tried again with the next one.

## Three Places to Run

| | Pages | Backend | Events |
|---|---|---|---|
| Serverless | Vercel | Three functions in `api/` | PostgreSQL, for example Supabase |
| One server | Express | `src/server.ts` | SQLite file |
| Only the browser | Any web space | None | In the browser |

Only the file that starts it is different. The commands and views do not know where they run.

**Vercel and Supabase:** create a project at [Supabase](https://supabase.com) and copy the connection string of the session pooler. Import this folder at [Vercel](https://vercel.com) and set it as `POSTGRES_URL`. The tables are created with the first request. A free project at Supabase is paused when nobody uses it for a while. The pages notice that and go on in the browser.

**Only the browser:** `VITE_LOCAL=1 npm run build --prefix frontend` gives files that need no server. [This workflow](../.github/workflows/pages.yml) puts them on GitHub Pages with every change.

## Tests

```bash
npm test
```

With `POSTGRES_URL`, those with simultaneous customers also run against PostgreSQL, each in a schema of its own.
