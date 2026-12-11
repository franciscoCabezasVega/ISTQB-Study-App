import { test, expect, type Page } from '@playwright/test';

const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

async function signIn(page: Page, user: string, pass: string) {
  await page.goto('/auth/signin');
  await page.getByRole('textbox', { name: 'Correo electrónico' }).fill(user);
  await page.getByRole('textbox', { name: 'Contraseña' }).fill(pass);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
}

test('credenciales invalidas muestran error', async ({ page }) => {
  await signIn(page, 'no.existe.qa@example.com', 'Qa-Test#2026x');
  await expect(page.getByText('Correo electrónico o contraseña incorrectos')).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test.describe('con sesion', () => {
  test.skip(!email || !password, 'Define E2E_EMAIL y E2E_PASSWORD para correr estos tests');

  test('login y portada autenticada', async ({ page }) => {
    await signIn(page, email!, password!);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { name: /Bienvenido/ })).toBeVisible();
  });

  test('progreso carga datos desde la API', async ({ page }) => {
    await signIn(page, email!, password!);
    await expect(page.getByRole('heading', { name: /Bienvenido/ })).toBeVisible();
    await page.goto('/progress');
    await expect(page.getByText('Total de preguntas respondidas')).toBeVisible();
  });

  test('estudio, examen y logros cargan sin errores de API', async ({ page }) => {
    const failed: string[] = [];
    page.on('response', (r) => {
      if (r.url().includes('/api/') && r.status() >= 500) failed.push(`${r.status()} ${r.url()}`);
    });
    await signIn(page, email!, password!);
    await expect(page.getByRole('heading', { name: /Bienvenido/ })).toBeVisible();
    for (const path of ['/study', '/exam', '/achievements']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
    }
    expect(failed).toEqual([]);
  });
});
