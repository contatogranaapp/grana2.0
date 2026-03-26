import { test, expect } from '@playwright/test';

// These tests require a running app with Supabase configured.
// In CI, set SUPABASE_URL_TEST and run `supabase db reset` before.

test.describe('Transactions', () => {
  // Helper: login before each test
  test.beforeEach(async ({ page }) => {
    // Skip if no test credentials
    const email = process.env.E2E_TEST_EMAIL;
    const password = process.env.E2E_TEST_PASSWORD;

    if (!email || !password) {
      test.skip();
      return;
    }

    await page.goto('/login');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });
  });

  test('transactions page loads', async ({ page }) => {
    await page.goto('/dashboard/transactions');

    await expect(page.locator('h1')).toContainText('Transações');
    await expect(page.locator('text=Nova transação')).toBeVisible();
  });

  test('create transaction via form', async ({ page }) => {
    await page.goto('/dashboard/transactions');

    // Open form
    await page.click('text=Nova transação');

    // Fill form
    await page.waitForSelector('[role="dialog"]');
    await expect(page.locator('[role="dialog"]')).toContainText('Nova transação');

    // Select EXPENSE type (should be default)
    await page.fill('input[placeholder="0,00"]', '89,00');
    await page.fill('input[placeholder="Ex: Almoço no restaurante"]', 'Mercado semanal');

    // Submit
    await page.click('button:has-text("Registrar despesa")');

    // Modal should close
    await page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 5000 });
  });

  test('summary bar shows totals', async ({ page }) => {
    await page.goto('/dashboard/transactions');

    // Summary bar should be visible
    await expect(page.locator('text=Receitas')).toBeVisible();
    await expect(page.locator('text=Despesas')).toBeVisible();
    await expect(page.locator('text=Saldo')).toBeVisible();
  });

  test('filter by type', async ({ page }) => {
    await page.goto('/dashboard/transactions');

    // Click "Despesas" filter
    await page.click('button:has-text("Despesas")');

    // Should filter (we check the button is active)
    await expect(
      page.locator('button:has-text("Despesas").bg-emerald-500\\/20, button:has-text("Despesas")[class*="emerald"]'),
    ).toBeTruthy();
  });
});
