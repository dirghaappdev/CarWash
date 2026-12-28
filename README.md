# Namaste Auto Station (`@namaste.auto.station`)

Digital Wash, Wallet Coins, Accessories & Owner Analytics Platform — built by **Dirgha Technologies, Pune**.

## Repository Structure

- `apps/web` — SEO-friendly **Next.js 15** App Router web application (full parity)
- `apps/mobile` — **React Native / Expo Router** iOS & Android application (full parity)
- `packages/shared` — Shared TypeScript types, Namaste Wallet Coins logic (`1 Coin = ₹1`), 5-stage wash pipeline helpers, RBAC guards (`customer | bay_staff | manager | owner`), and Smart Service Rating funnel
- `supabase/migrations` & `supabase/seed.sql` — Postgres 17 schema, foreign key indexes, strict RLS policies, and initial station/service seed data (with EMS separated as an optional paid add-on feature gate)
- Pitch Deliverables: `Namaste_Auto_Station_Pitch_Marathi.{html,pdf,pptx}` and `Namaste_Owner_Analytics_Demo.html`

## Quick Start

1. Copy `.env.example` to `.env.local` in `apps/web` and `apps/mobile` when connecting a live Supabase project.
2. Install workspace dependencies:
   ```bash
   npm install
   ```
3. Run shared business-logic tests:
   ```bash
   npm run test:shared
   ```
4. Run Web & Mobile apps:
   ```bash
   npm run dev:web
   npm run dev:mobile
   ```
