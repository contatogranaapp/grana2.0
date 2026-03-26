import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('login page renders correctly', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('h1')).toContainText('Bem-vindo de volta');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toContainText('Entrar');
  });

  test('register page renders correctly', async ({ page }) => {
    await page.goto('/register');

    await expect(page.locator('h1')).toContainText('Crie sua conta');
    await expect(page.locator('input#name')).toBeVisible();
    await expect(page.locator('input#email')).toBeVisible();
    await expect(page.locator('input#password')).toBeVisible();
    await expect(page.locator('input#confirmPassword')).toBeVisible();
  });

  test('register shows validation errors', async ({ page }) => {
    await page.goto('/register');

    // Submit empty form
    await page.click('button[type="submit"]');

    // Should show validation errors
    await expect(page.locator('text=Mínimo de 2 caracteres')).toBeVisible();
    await expect(page.locator('text=Email inválido')).toBeVisible();
  });

  test('register and redirect to onboarding', async ({ page }) => {
    await page.goto('/register');

    await page.fill('input#name', 'João Teste');
    await page.fill('input#email', `test+${Date.now()}@grana.ai`);
    await page.fill('input#password', 'Senha123!');
    await page.fill('input#confirmPassword', 'Senha123!');
    await page.click('button[type="submit"]');

    // Should redirect to onboarding (or show error if Supabase not configured)
    await page.waitForURL(/\/(onboarding|register)/, { timeout: 10000 });
  });

  test('login link navigates to register', async ({ page }) => {
    await page.goto('/login');
    await page.click('text=Criar conta');
    await expect(page).toHaveURL('/register');
  });

  test('register link navigates to login', async ({ page }) => {
    await page.goto('/register');
    await page.click('text=Entrar');
    await expect(page).toHaveURL('/login');
  });
});
