import { expect, test, type Page } from '@playwright/test';
import { activeScenes, countCanvasColors, openWorld, openTitle } from './helpers';

async function expectLoadError(page: Page): Promise<void> {
  await expect.poll(() => countCanvasColors(page), 'mensagem desenhada').toBeGreaterThan(1);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  expect(await activeScenes(page)).toEqual(['PreloadScene']);
}

test('vai do título ao Largo com Enter, sem erros na página', async ({ page }) => {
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

  await openWorld(page);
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
  await expectLoadError(page);
});

for (const file of ['maps/largo.tmj', 'tilesets/blocos.png']) {
  test(`sem ${file} aparece a tela de erro`, async ({ page }) => {
    // Como o servidor de verdade responde a um arquivo que não existe: 200 com a página.
    await page.route(`**/assets/${file}`, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>HappyDel</title>' }),
    );
    await page.goto('/?debug');
    await expectLoadError(page);
  });
}
