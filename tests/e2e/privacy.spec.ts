import { expect, test, type Page } from '@playwright/test';
import { activeScenes, openWorld, openTitle } from './helpers';

/** Centro da palavra "Privacidade" na tela de 480 × 270. */
const LINK_POSITION = { x: 430, y: 12 };

async function clickLinkCorner(page: Page): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('canvas sem tamanho');
  }
  await page.mouse.click(
    box.x + (LINK_POSITION.x * box.width) / 480,
    box.y + (LINK_POSITION.y * box.height) / 270,
  );
}

test('clique em "Privacidade" abre o aviso em outra aba', async ({ page }) => {
  await openTitle(page);
  const popup = page.waitForEvent('popup');
  await clickLinkCorner(page);
  const notice = await popup;
  await expect(notice).toHaveURL(/\/privacidade\.html$/);
  await expect(notice.getByRole('heading', { level: 1 })).toHaveText('Privacidade');
  expect(await activeScenes(page), 'o jogo continua no título').toEqual(['TitleScene']);
});

test('tecla P abre o aviso em outra aba', async ({ page }) => {
  await openTitle(page);
  const popup = page.waitForEvent('popup');
  await page.keyboard.press('p');
  await expect(await popup).toHaveURL(/\/privacidade\.html$/);
});

test('depois do Enter, a tecla P e o clique no canto não abrem nada', async ({ page, context }) => {
  await openWorld(page);
  await page.keyboard.press('p');
  await clickLinkCorner(page);
  await page.waitForTimeout(1000);
  expect(context.pages()).toHaveLength(1);
});

test('o aviso credita o OpenStreetMap e volta ao jogo', async ({ page }) => {
  await page.goto('/privacidade.html');
  await expect(page.getByRole('link', { name: /OpenStreetMap/ })).toHaveAttribute(
    'href',
    'https://www.openstreetmap.org/copyright',
  );
  const licenses = await page.request.get('/licencas.txt');
  expect(await licenses.text()).toContain('Permission is hereby granted');
  await expect(page.getByRole('link', { name: 'licenças' })).toHaveAttribute('href', 'licencas.txt');
  await page.getByRole('link', { name: 'Voltar ao jogo' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('canvas')).toBeVisible();
});
