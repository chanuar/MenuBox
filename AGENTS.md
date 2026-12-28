# MenuBox

Weekly team lunch ordering. A static Vite app (React 19, React Router 7, strict TypeScript) over the `food` schema in Supabase. UI copy is Spanish.

## Commands

- Before handoff: `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`. ESLint fails on warnings.
- One test file: `npx vitest run src/products/food/model/order.test.ts`.
- Database tests need Docker: `npx supabase start`, then `npm run db:test`. If Docker is not available, say that they were not run.
- Husky runs lint-staged before commits, and type checks and tests before pushes.

## Database safety

- Database work is local only. Never use `--linked` or `--db-url`, and never run `supabase link`, `db pull`, `db push` or `db dump`.
- The owner applies migrations to production by hand. Put each schema change in a new file in `supabase/migrations/`, leave existing migrations as they are, and say in the handoff which one has to be applied before the deploy.

## Contracts

- Keep raw Supabase payloads inside `src/products/food/api/foodApi.ts`. The browser only calls the `public.food_*` functions with the publishable key; direct table access is revoked.
- Preserve the `food` schema, the RPC names and parameters, and the payload of `public.food_scraper_sync_catalog`. A separate scraper project publishes menus through that function, so a payload change needs its migration applied first.
- Preserve the local storage keys in `src/products/food/model/storage.ts`. They hold the edit token of each order; renaming them locks people out of their open orders.
- PostgreSQL calculates prices and keeps a snapshot of each order. Money is integer euro cents.
- Opening hours use `Atlantic/Canary`. Hours edited by an admin win over the ones from the scraper.
- `/demo` is an isolated sample order. It must never write real orders or credentials.

## Routes and metadata

- `/` and `/options` are public. `/admin`, `/roulette`, `/demo` and unknown paths stay `noindex`; unknown direct requests return `404.html`.
- Page metadata exists twice: in each static HTML entry and in `src/app/RouteEnvironment.tsx`. `src/app/main.tsx` removes the static tags at startup, so change both. The site URL is `https://menubox.chanuar.com`.
- A new route needs an HTML entry listed in `vite.config.js`, a route with `handle.page` in `src/app/router.tsx` and its text in `RouteEnvironment.tsx`. Indexed routes also go in `CANONICAL_PATH` and `public/sitemap.xml`.
- `/` and `/options` keep the heading and description of `src/products/food/model/publicPages.ts` while loading, without an open order and after a failed request. Google marks them as soft 404 when an error or empty state replaces them.
- Product code goes in `src/products/food/`; startup, routing, metadata and the 404 page go in `src/app/`.

## Accessibility

- Every route surface keeps the skip link and `<main id="main-content" tabIndex={-1}>`.
- Preserve semantic controls, keyboard behavior and focus restoration.

## Never commit

`.env` files, build output, dependencies, tokens, database passwords, service-role keys or administrator identifiers.
