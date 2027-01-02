import { devices, expect, test, type Page } from '@playwright/test';
import { activeScenes, openWorld, readFrame } from './helpers';
import { serveTestMap } from './testMap';

const playing = (page: Page) =>
  page.evaluate(() => window.__HAPPYDEL__?.sound?.channels.some(({ isPlaying }) => isPlaying));
const WORLD = ['WorldScene', 'UIScene'];

test('Esc para tudo e volta do mesmo ponto, sem sair andando', async ({ page }) => {
  await serveTestMap(page);
  await openWorld(page);
  await expect.poll(() => playing(page)).toBe(true);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).toEqual(['PauseScene']);
  expect(await playing(page)).toBe(false);
  await page.keyboard.up('ArrowRight');

  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).toEqual(WORLD);
  await expect.poll(() => playing(page)).toBe(true);
  const { x } = (await readFrame(page)).player;
  await page.waitForTimeout(300);
  expect((await readFrame(page)).player.x).toBe(x);
  await page.keyboard.press('ArrowLeft', { delay: 200 });
  expect((await readFrame(page)).player.x).toBeLessThan(x);
});

test('começar novamente volta à tela inicial, e o jogo recomeça com som', async ({ page }) => {
  await serveTestMap(page);
  await openWorld(page);
  await expect.poll(() => playing(page)).toBe(true);
  const { player } = await readFrame(page);
  await page.keyboard.press('ArrowRight', { delay: 300 });
  await page.keyboard.press('Escape');
  await expect.poll(() => activeScenes(page)).toEqual(['PauseScene']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('e');
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(WORLD);
  expect((await readFrame(page)).player).toMatchObject({ x: player.x, y: player.y });
  await expect.poll(() => playing(page)).toBe(true);
});

test('o Esc que fecha a conversa não abre a pausa', async ({ page }) => {
  await serveTestMap(page, [], undefined, { marcos: { x: 480, y: 230 } });
  await openWorld(page);
  await page.keyboard.press('e');
  const talking = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id ?? null);
  await expect.poll(talking).toBe('marcos');
  await page.keyboard.press('Escape');
  await expect.poll(talking).toBeNull();
  await page.waitForTimeout(200);
  expect(await activeScenes(page)).toEqual(WORLD);
});

test.describe('no celular', () => {
  const { defaultBrowserType: _browser, ...phone } = devices['iPhone 13 landscape'];
  test.use(phone);

  test('o botão pausa, esconde os controles, e Retomar volta', async ({ page }) => {
    await serveTestMap(page);
    await page.goto('/?debug=sem-abertura');
    await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
    const canvas = await page.locator('canvas').boundingBox();
    if (!canvas) {
      throw new Error('canvas sem tamanho');
    }
    const tap = (x: number, y: number) =>
      page.touchscreen.tap(canvas.x + (x * canvas.width) / 480, canvas.y + (y * canvas.height) / 270);
    await tap(240, 156);
    await expect.poll(() => activeScenes(page)).toEqual(WORLD);
    const controls = page.locator('#toque');
    await expect(controls).toBeVisible();
    await page.waitForTimeout(200);
    await tap(460, 12);
    await expect.poll(() => activeScenes(page)).toEqual(['PauseScene']);
    await expect(controls).toBeHidden();
    await tap(240, 130);
    await expect.poll(() => activeScenes(page)).toEqual(WORLD);
    await expect(controls).toBeVisible();
  });
});
