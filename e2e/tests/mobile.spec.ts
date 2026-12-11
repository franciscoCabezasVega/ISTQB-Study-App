import { test, expect, type Page } from '@playwright/test';

// Solo corre en el proyecto `mobile` (Pixel 7).
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Solo proyecto mobile');
});

// Contra un servidor de desarrollo local no hay service worker (se desactiva a propósito)
// ni API detrás, así que esas pruebas solo aplican a un despliegue real.
const isLocal = /127\.0\.0\.1|localhost/.test(process.env.E2E_BASE_URL ?? '');
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

for (const path of ['/', '/auth/signin', '/auth/signup']) {
  test(`sin scroll horizontal en ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expectNoHorizontalScroll(page);
  });
}

test('manifest enlazado es valido', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').first().getAttribute('href');
  expect(href).toBeTruthy();
  const res = await request.get(new URL(href!, page.url()).toString());
  expect(res.status()).toBe(200);
  const manifest = await res.json();
  expect(manifest.name).toBeTruthy();
  expect(manifest.start_url).toBeTruthy();
  expect(manifest.display).toBe('standalone');
  const sizes: string[] = (manifest.icons ?? []).flatMap((i: { sizes?: string }) =>
    (i.sizes ?? '').split(/\s+/),
  );
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');
});

test('service worker registrado tras cargar /', async ({ page }) => {
  test.skip(isLocal, 'El service worker no se registra en desarrollo');
  await page.goto('/');
  const registered = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((r) => setTimeout(() => r(null), 20_000)),
    ]);
    return !!reg;
  });
  expect(registered).toBe(true);
});

// Los cambios de tamaño de las zonas táctiles aún no están desplegados en producción:
// contra producción (sin E2E_BASE_URL) queda en fixme; contra un servidor local corre de verdad.
// Ejemplo: E2E_BASE_URL=http://127.0.0.1:3100 npx playwright test --project=mobile
// Quitar el fixme cuando se despliegue.
for (const path of ['/', '/auth/signin']) {
  test(`zonas tactiles >=40x40 en ${path}`, async ({ page }) => {
    test.fixme(!process.env.E2E_BASE_URL, 'Cambios aún sin desplegar en producción');
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const targets = [
      page.locator('header').getByRole('button'),
      page.locator('header').getByRole('link'),
      page.locator('header').getByRole('combobox'),
      page.locator('main').getByRole('button'),
      page.getByRole('button', { name: /Reportar un problema/ }),
      page.locator('footer').getByRole('link'),
    ];
    for (const loc of targets) {
      const count = await loc.count();
      for (let i = 0; i < count; i++) {
        const el = loc.nth(i);
        if (!(await el.isVisible())) continue;
        const box = await el.boundingBox();
        const name = (await el.getAttribute('aria-label')) || (await el.innerText()) || path;
        expect(box!.width, `${name} (ancho)`).toBeGreaterThanOrEqual(40);
        expect(box!.height, `${name} (alto)`).toBeGreaterThanOrEqual(40);
      }
    }
  });
}

test.describe('con sesion', () => {
  test.skip(!email || !password, 'Define E2E_EMAIL y E2E_PASSWORD para correr estos tests');
  test.skip(isLocal, 'Requiere la API desplegada');

  test('study, exam y progress sin scroll horizontal', async ({ page }) => {
    await page.goto('/auth/signin');
    await page.getByRole('textbox', { name: 'Correo electrónico' }).fill(email!);
    await page.getByRole('textbox', { name: 'Contraseña' }).fill(password!);
    await page.getByRole('button', { name: 'Iniciar sesión' }).click();
    await expect(page.getByRole('heading', { name: /Bienvenido/ })).toBeVisible();
    for (const path of ['/study', '/exam', '/progress']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expectNoHorizontalScroll(page);
    }
  });
});
