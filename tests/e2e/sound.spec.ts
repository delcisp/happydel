import { expect, test, type Page } from '@playwright/test';
import type { DebugSound } from '../../src/types/debug';
import { activeScenes, openTitle, openWorld } from './helpers';

const readSound = (page: Page): Promise<DebugSound | null> =>
  page.evaluate(() => window.__HAPPYDEL__?.sound ?? null);

const volumeOf = async (page: Page, key: string): Promise<number> =>
  (await readSound(page))?.channels.find((channel) => channel.key === key)?.volume ?? 0;

test('a tela inicial é muda e, no Largo, os sons tocam', async ({ page }) => {
  await openTitle(page);
  await expect.poll(async () => (await readSound(page))?.channels.length).toBe(4);
  expect((await readSound(page))?.channels.some(({ isPlaying }) => isPlaying)).toBe(false);

  await page.keyboard.press('Enter');
  await expect
    .poll(async () => (await readSound(page))?.channels.every(({ isPlaying }) => isPlaying))
    .toBe(true);
  await expect.poll(() => volumeOf(page, 'som-palco'), 'o show se ouve de longe').toBeGreaterThan(0.08);
  expect(await volumeOf(page, 'som-palco')).toBeLessThan(0.3);
  expect(await volumeOf(page, 'som-churrasqueira')).toBeLessThan(0.01);
});

test('a tecla M desliga e liga o som, no título e no jogo', async ({ page }) => {
  const isMuted = async (): Promise<boolean | undefined> => (await readSound(page))?.isMuted;
  await openTitle(page);
  await expect.poll(isMuted).toBe(false);
  await page.keyboard.press('m');
  await expect.poll(isMuted).toBe(true);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  expect(await isMuted(), 'continua desligado ao entrar no jogo').toBe(true);
  await page.keyboard.press('m');
  await expect.poll(isMuted).toBe(false);
});

test('na abertura, o som chega abafado no carro e mais aberto na janela', async ({ page }) => {
  await openTitle(page, 'debug');
  await page.keyboard.press('Enter');
  const crowd = async (view: string): Promise<{ volume: number; cutoff: number }> => {
    await expect
      .poll(() => page.evaluate(() => window.__HAPPYDEL__?.opening?.view), { timeout: 30_000 })
      .toBe(view);
    await page.waitForTimeout(1500);
    const channel = (await readSound(page))?.channels.find(({ key }) => key === 'som-praca');
    return channel ?? { volume: 0, cutoff: 0 };
  };
  const inside = await crowd('ride');
  const looking = await crowd('window');
  expect(inside.volume).toBeGreaterThan(0);
  expect(looking.volume).toBeGreaterThan(inside.volume);
  expect(looking.cutoff).toBeGreaterThan(inside.cutoff);
});

test('sem os arquivos de som, o jogo funciona mudo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/assets/audio/**', (route) => route.abort());
  await openWorld(page);
  await page.waitForTimeout(1000);
  expect((await readSound(page))?.channels).toEqual([]);
  expect(await activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  expect(errors).toEqual([]);
});
