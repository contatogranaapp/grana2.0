import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test('redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('/login', { timeout: 10000 });
    await expect(page).toHaveURL('/login');
  });

  test('home page renders', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Grana.AI');
  });

  test('onboarding page renders', async ({ page }) => {
    await page.goto('/onboarding');
    // Either shows welcome or redirects
    const url = page.url();
    expect(url).toMatch(/\/(onboarding|login)/);
  });
});
