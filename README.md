# Laundry web app (placeholder brand: Foam & Fold)

Next.js 15 static site + in-browser app. Marketing pages are pre-rendered for SEO; the admin, rider and customer apps run in the browser on demo data (localStorage) behind `src/lib/store.ts`, ready to swap for a real database.

- Rebrand: edit `src/config/brand.ts` (name, logo, phone, WhatsApp, address, GSTIN, colours).
- Services, areas, rate card: `src/lib/catalog.ts`.
- Run: `npm install && npm run dev` → http://localhost:3000 · Build: `npm run build` (outputs `out/`, host anywhere).
- Apps: `/admin/` (store), `/rider/` (rider), `/account/` (customer). Feature status: FEATURES.md.
