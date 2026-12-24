import { expect, test } from '@playwright/test';
import { activeScenes, countCanvasColors, openTestScreen, openTitle } from './helpers';

test('vai do título à tela de teste com Enter, sem erros na página', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(message.text());
    }
  });

  await openTitle(page);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  expect(await activeScenes(page), 'só o Enter inicia').toEqual(['TitleScene']);

  await openTestScreen(page);
  await page.waitForTimeout(500);
  expect(problems).toEqual([]);
});

test('sem ?debug o gancho de depuração não existe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => countCanvasColors(page), 'título desenhado').toBeGreaterThan(3);
  expect(await page.evaluate(() => '__HAPPYDEL__' in window)).toBe(false);
});

test('arquivo ausente mostra a tela de erro e não abre o título', async ({ page }) => {
  await page.goto('/?debug=asset-error');
  await expect.poll(() => countCanvasColors(page), 'mensagem desenhada').toBeGreaterThan(1);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  expect(await activeScenes(page)).toEqual(['PreloadScene']);
});
