import { expect, test as base } from '@playwright/test';

type BrowserDiagnostics = {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  badResponses: string[];
};

const test = base.extend<{ diagnostics: BrowserDiagnostics }>({
  diagnostics: async ({ page }, use) => {
    const diagnostics: BrowserDiagnostics = {
      consoleErrors: [],
      pageErrors: [],
      failedRequests: [],
      badResponses: [],
    };
    const isAppOrSupabase = (url: string) => {
      try {
        const { hostname } = new URL(url);
        return hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.supabase.co');
      } catch {
        return false;
      }
    };

    page.on('console', message => {
      if (message.type() === 'error') diagnostics.consoleErrors.push(message.text());
    });
    page.on('pageerror', error => diagnostics.pageErrors.push(error.message));
    page.on('requestfailed', request => {
      if (isAppOrSupabase(request.url())) {
        diagnostics.failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText ?? 'request failed'}`);
      }
    });
    page.on('response', response => {
      if (response.status() >= 400 && isAppOrSupabase(response.url())) {
        diagnostics.badResponses.push(`${response.status()} ${response.request().method()} ${response.url()}`);
      }
    });

    await use(diagnostics);
  },
});

test.afterEach(async ({ diagnostics }, testInfo) => {
  await testInfo.attach('browser-diagnostics.json', {
    body: JSON.stringify(diagnostics, null, 2),
    contentType: 'application/json',
  });

  expect(diagnostics.pageErrors, 'uncaught page errors').toEqual([]);
  expect(diagnostics.consoleErrors, 'browser console errors').toEqual([]);
  expect(diagnostics.failedRequests, 'failed app/Supabase requests').toEqual([]);
  expect(diagnostics.badResponses, 'app/Supabase HTTP errors').toEqual([]);
});

const loginEmail = process.env.E2E_AUTH_EMAIL;
const loginPassword = process.env.E2E_AUTH_PASSWORD;
const signupEmail = process.env.E2E_SIGNUP_EMAIL;
const signupPassword = process.env.E2E_SIGNUP_PASSWORD;

test('signed-out users are gated from the journal routes', async ({ page }) => {
  await page.goto('/app');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  // The app gates protected paths in place instead of redirecting to a separate /login URL.
  await page.goto('/app/settings');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(page).toHaveURL(/\/app\/settings$/);
});

test('signup form exposes required email and minimum password constraints', async ({ page }) => {
  await page.goto('/app');

  const email = page.getByLabel('Email address', { exact: true });
  const password = page.getByLabel('Password', { exact: true });
  await expect(email).toBeVisible();
  await expect(password).toBeVisible();
  await expect(email).toHaveAttribute('required', '');
  await expect(password).toHaveAttribute('minlength', '8');

  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  const emailIsMissing = await email.evaluate(element => (element as HTMLInputElement).validity.valueMissing);
  expect(emailIsMissing).toBe(true);
});

test('a fresh signup account can be created or reaches the email-confirmation state', async ({ page }) => {
  test.skip(!signupEmail || !signupPassword, 'Set E2E_SIGNUP_EMAIL and E2E_SIGNUP_PASSWORD to a fresh test inbox/account. This test may create a persistent Supabase user.');

  await page.goto('/app');
  await page.getByLabel('Email address', { exact: true }).fill(signupEmail!);
  await page.getByLabel('Password', { exact: true }).fill(signupPassword!);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();

  const confirmation = page.getByText('Check your inbox to confirm your account, then return here to sign in.');
  const signedIn = page.getByRole('button', { name: 'Sign out' });
  await expect(confirmation.or(signedIn)).toBeVisible({ timeout: 30_000 });
});

test('login persists across reload and logout clears the session', async ({ page }) => {
  test.skip(!loginEmail || !loginPassword, 'Set E2E_AUTH_EMAIL and E2E_AUTH_PASSWORD to an existing dedicated test account.');

  await page.goto('/app');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.getByLabel('Email address', { exact: true }).fill(loginEmail!);
  await page.getByLabel('Password', { exact: true }).fill(loginPassword!);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  const signOut = page.getByRole('button', { name: 'Sign out' });
  await expect(signOut).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(signOut).toBeVisible({ timeout: 30_000 });

  await signOut.click();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible({ timeout: 15_000 });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(signOut).toHaveCount(0);
});
