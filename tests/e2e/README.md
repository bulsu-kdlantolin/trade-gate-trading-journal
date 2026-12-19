# Auth E2E tests

1. Copy `.env.e2e.example` to `.env.e2e` and set credentials for a dedicated existing test account plus a fresh signup inbox. Keep `.env.e2e` private; `.env*` is ignored by git.
2. In one terminal, start Vite on the configured test port: `pnpm dev --host 127.0.0.1 --port 5173 --strictPort`.
3. In a second terminal, run `pnpm test:e2e`.

Playwright uses the running `http://localhost:5173` app. Set `PLAYWRIGHT_BASE_URL` to target another running instance. Signup can create a persistent Supabase user and may send an email-confirmation message. The tests never print credentials.

Without auth credentials, the route-gating and signup-constraint tests still run; the real signup and login/session/logout tests are reported as skipped.
