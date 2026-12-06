# ![MenuBox — Team lunch orders](assets/menubox-header.svg)

Twelve people order lunch. Someone changes their mind. The person calling the restaurant still needs one correct total. MenuBox keeps the team on the same ticket.

**[Try a sample order](https://menubox.chanuar.com/demo)** · [Browse restaurant menus](https://menubox.chanuar.com/options)

## A burger, then a change of plan

<picture>
  <source media="(max-width: 600px)" srcset="assets/demo-choice.webp">
  <img src="assets/demo-menu.webp" alt="The Spanish demo menu with one La clásica burger selected for €8.50.">
</picture>

1. Add **La clásica**, enter a name and confirm. The sample ticket shows **€8.50**.
2. Choose **Editar pedido** and add **Papas de la casa** for **€3.50**.
3. Confirm again. The same ticket now lists the burger and fries for **€12.00**.

The demo keeps everything in memory. Refresh the page to start over.

## When the team orders for real

Browse menus and opening hours in Spanish. When a weekly order opens, each person picks their dishes and can edit them from the same browser until the order closes. The admin gets a single summary to use when calling the restaurant. PostgreSQL calculates the prices and keeps a snapshot of each order.

You can also [spin the restaurant wheel](https://menubox.chanuar.com/roulette) when the team hasn't picked somewhere to eat.

## Run locally

Use the Node version in `.node-version` and copy `.env.example` to `.env`. For live menus and orders, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Keep the scraper's service-role key on the server.

```sh
npm ci
npm run dev
```

Open `/demo` to try the sample menu locally. Run `npm test` for the app or `npm run build` for a production build. For migrations, the admin allowlist and disposable database tests, see the [database guide](supabase/README.md).

<details>
<summary>Deployment and checks</summary>

Apply the [public menu migration](supabase/migrations/20260926000000_public_restaurant_menu.sql) before deploying menu browsing. It exposes the fields needed to display publicly listed restaurants. Editing a live order requires its edit token. Administration requires both a Supabase session and an entry in `food.food_admins`.

Run `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` and `npm run build` before opening a pull request. With Docker running, start a disposable local Supabase stack with `npx supabase start` and run `npm run db:test` there.

</details>
