import { test, expect } from '@playwright/test';

// Una ruta por pagina: el adapter de Amplify solo sirve *.html, asi que cada
// ruta debe estar declarada en amplify.jsonc. Este test detecta si falta alguna.
const pages = [
  '/',
  '/auth/signin',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/achievements',
  '/exam',
  '/exam/results',
  '/exam/session',
  '/progress',
  '/settings/reminders',
  '/settings/reports',
  '/study',
  '/study/review',
  '/study/session',
  '/offline',
  '/privacy',
  '/terms',
];

for (const path of pages) {
  test(`pagina ${path} responde 200`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
  });
}

test('API publica: /api/questions devuelve datos', async ({ request }) => {
  const res = await request.get('/api/questions');
  expect(res.status()).toBe(200);
});

test('API: signin con cuerpo vacio devuelve 401', async ({ request }) => {
  const res = await request.post('/api/auth/signin', { data: {} });
  expect(res.status()).toBe(401);
});

test('API: scheduler sin clave devuelve 401', async ({ request }) => {
  const res = await request.post('/api/scheduler/reminders/process');
  expect(res.status()).toBe(401);
});
