import { test, expect } from '@playwright/test';

// Autorización previa, expresa e informada (Ley 1581 de 2012): el registro exige aceptar los
// Términos y la Política de privacidad. Ninguna de estas pruebas crea usuarios.

test('el registro muestra la casilla obligatoria con enlaces a términos y privacidad', async ({ page }) => {
  await page.goto('/auth/signup');
  const checkbox = page.getByRole('checkbox', { name: /Acepto los/ });
  await expect(checkbox).toBeVisible();
  await expect(checkbox).toHaveAttribute('required', '');
  await expect(checkbox).not.toBeChecked();
  await expect(page.getByRole('link', { name: 'Términos de uso' })).toHaveAttribute('href', '/terms');
  await expect(page.getByRole('link', { name: 'Política de privacidad' })).toHaveAttribute('href', '/privacy');
});

test('las páginas legales cargan con su contenido', async ({ page }) => {
  for (const [path, heading] of [
    ['/privacy', /privacidad/i],
    ['/terms', /términos/i],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
  }
});

test('API: el registro sin aceptar los términos devuelve 400 y no crea el usuario', async ({ request }) => {
  const res = await request.post('/api/auth/signup', {
    data: { email: 'sin.aceptar@example.com', password: 'Qa-Test#2026x', fullName: 'Sin Aceptar' },
  });
  expect(res.status()).toBe(400);
  const body = await res.json();
  expect(JSON.stringify(body)).toMatch(/accept the terms/i);
});
