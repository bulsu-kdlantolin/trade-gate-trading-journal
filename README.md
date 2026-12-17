# TradeGate Crypto — Institutional Trading Journal & Execution Terminal

TradeGate Crypto is a standalone, full-viewport, institutional-grade cryptocurrency trading journal and pre-trade discipline gate designed for perpetual futures and spot portfolio traders.

## Key Features

- **Isolated Strategy Profiles**: Capital balances, checklists, entries, and analytics are strictly isolated per Strategy Profile (not tied to broker API accounts).
- **Crypto-Only Execution Modes**:
  - `Crypto Futures (Perps)`: Leveraged perpetual contracts with dynamic margin, leverage pills, and live liquidation estimates.
  - `Crypto Spot & Holdings`: Spot accumulation, DCA tranches, custody venue tags, and portfolio weight metrics.
  - `Crypto Hybrid`: Seamless inline switching between PERP and SPOT entries.
- **Pre-Trade Discipline Gate**: Mandatory checklist validation, confluence scoring, and automated Setup Grading (`A+`, `A`, `B`, `C`).
- **Authentic Crypto Icons**: `<CryptoIcon />` with symbol normalization, curated vector logos, CDN fallbacks, and deterministic gradient monograms for on-chain memecoins.
- **Dual Institutional Theme**: High-contrast Dark Mode (Pro Terminal) and Light Mode (Clean Institutional).
- **Local-First Client Storage Engine**: Powered by IndexedDB with localStorage fallback for unlimited local storage of high-resolution chart screenshots and thousands of journaled trades.
- **Cloud Accounts (optional)**: Supabase Auth and Postgres sync for private, per-account trades, strategies, and balance adjustments. Browser-only mode remains available until Supabase is configured.
- **Export & Sharing Suite**:
  - Share verified Trade Cards as PNG / Clipboard.
  - Export Strategy Playbooks as Markdown, PNG, and PDF.
  - Full system JSON backups and CSV Journal exports.

## Tech Stack

- **Framework**: React 18 + Vite + TypeScript (Strict Type Safety)
- **Styling**: Tailwind CSS with CSS Variable-based Semantic Design Tokens
- **Charts**: Recharts (Responsive Area Equity Curve)
- **Export**: html-to-image, jsPDF
- **Storage**: Supabase Postgres for account data; IndexedDB (idb-keyval) + localStorage for local mode and browser preferences

## Getting Started

```bash
# Install dependencies
pnpm install

# Start local development server
pnpm run dev

# Build for production
pnpm run build
```

## Connect Supabase accounts

1. Create a Supabase project at [supabase.com](https://supabase.com/).
2. Open **SQL Editor** in the project, paste `supabase/schema.sql`, and run it. The schema creates private tables for trades, strategies, and balance adjustments; row-level security restricts each account to its own rows.
3. In **Project Settings → API**, copy the Project URL and the publishable key (older projects call it the anon key). Never use or expose a service-role/secret key in the browser.
4. Create `.env.local` in the project root using `.env.example` as a template, then paste the URL and publishable key. Restart the Vite dev server after changing environment values.
5. In **Authentication → URL Configuration**, set the local site URL to `http://localhost:5173` and allow `http://localhost:5173/app`. Add the production site and `/app` URL after deployment.
6. Open `/app`, create an account, and verify the email if confirmation is enabled. Export existing browser-only records before switching to cloud accounts, then restore the JSON backup from Settings.
7. For deployment, add the same two `VITE_SUPABASE_*` values to the hosting provider's environment variables, then redeploy.

The landing page and journal continue to work in browser-only mode when those environment values are absent. Account records are loaded from Supabase once signed in; browser-only display and audio preferences remain local.

