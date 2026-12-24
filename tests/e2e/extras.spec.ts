import { expect, test, type Page } from '@playwright/test';
import type { DebugExtra } from '../../src/types/debug';
import { openWorld, readFrame } from './helpers';
import { serveTestMap, TEST_MAP, type TestExtra } from './testMap';

const { start } = TEST_MAP;
const SHEET_COLUMNS = 27;

async function openWith(page: Page, extras: readonly TestExtra[]): Promise<void> {
  await serveTestMap(page, [], undefined, {}, extras);
  await openWorld(page);
}

async function readExtra(page: Page, index = 0): Promise<DebugExtra> {
  const extra = await page.evaluate((at) => window.__HAPPYDEL__?.extras?.[at], index);
  if (!extra) {
    throw new Error('Figurante indisponível.');
  }
  return extra;
}

const readColumn = async (page: Page, index = 0): Promise<number> =>
  (await readExtra(page, index)).frame % SHEET_COLUMNS;

test('quem dança alterna os dois quadros, e fora da câmera ninguém é desenhado', async ({ page }) => {
  await openWith(page, [
    { x: start.x + 60, y: start.y, pessoa: 7, pose: 'costas', danca: true },
    { x: 60, y: 60, pessoa: 5, pose: 'frente', danca: true },
  ]);
  for (const column of [6, 7, 6, 7]) {
    await expect.poll(() => readColumn(page), { intervals: [20] }).toBe(column);
  }
  expect((await readExtra(page)).isVisible).toBe(true);
  expect((await readExtra(page, 1)).isVisible).toBe(false);
});

test('quem anda vai, volta e espera a Del sair da frente', async ({ page }) => {
  const beyond = start.x + 60;
  await openWith(page, [
    { x: 420, y: start.y + 60, pessoa: 2, pose: 'direita', danca: false, ate_x: 450 },
    { x: start.x - 60, y: start.y, pessoa: 1, pose: 'direita', danca: false, ate_x: beyond },
  ]);
  const extraX = async (index: number): Promise<number> => (await readExtra(page, index)).x;
  await expect.poll(() => extraX(0), { intervals: [50] }).toBe(450);
  await expect.poll(() => extraX(0), { intervals: [50] }).toBe(420);

  // O segundo já parou diante da Del, que está no meio do caminho dele.
  const waitingX = await extraX(1);
  expect(start.x - waitingX).toBeGreaterThan(12);
  expect(start.x - waitingX).toBeLessThanOrEqual(28);
  expect(await readColumn(page, 1), 'parado de lado').toBeLessThan(6);
  await page.waitForTimeout(1000);
  expect(await extraX(1), 'continua esperando').toBe(waitingX);
  expect((await readFrame(page)).player).toMatchObject(start);

  await page.keyboard.down('ArrowUp');
  await expect.poll(() => extraX(1), { intervals: [50] }).toBe(beyond);
  await page.keyboard.up('ArrowUp');
});

test('quem anda para baixo também espera a Del e volta', async ({ page }) => {
  await openWith(page, [
    { x: start.x, y: start.y - 60, pessoa: 8, pose: 'frente', danca: false, ate_y: start.y + 40 },
    { x: 420, y: start.y + 60, pessoa: 5, pose: 'costas', danca: false, ate_y: start.y + 30 },
  ]);
  const extraY = async (index: number): Promise<number> => (await readExtra(page, index)).y;
  await expect.poll(() => extraY(1), { intervals: [50] }).toBe(start.y + 30);
  await expect.poll(() => extraY(1), { intervals: [50] }).toBe(start.y + 60);
  const waitingY = await extraY(0);
  expect(start.y - waitingY).toBeGreaterThan(8);
  expect(start.y - waitingY).toBeLessThanOrEqual(28);
});

test('a dupla de foto se reveza: um tira, com flash, e o outro posa', async ({ page }) => {
  await openWith(page, [
    { x: 400, y: start.y, pessoa: 0, pose: 'direita', danca: false, foto: 'primeiro' },
    { x: 440, y: start.y, pessoa: 7, pose: 'esquerda', danca: false, foto: 'segundo' },
  ]);
  const columns = async (): Promise<number[]> => [await readColumn(page, 0), await readColumn(page, 1)];
  for (const [first, second] of [
    [14, 16],
    [16, 14],
  ]) {
    await expect.poll(columns, { intervals: [50] }).toEqual([first, second]);
  }
  await expect.poll(() => readColumn(page, 1), { intervals: [20] }).toBe(15);
});

test('o figurante barra a passagem, sem indicador nem conversa', async ({ page }) => {
  const x = start.x + 40;
  await openWith(page, [{ x, y: start.y, pessoa: 4, pose: 'esquerda', danca: false }]);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.x).toBe(x - 12);
  await page.waitForTimeout(200);
  await page.keyboard.up('ArrowRight');
  expect((await readFrame(page)).player.x).toBe(x - 12);

  await page.keyboard.press('e');
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__HAPPYDEL__?.talk)).toEqual({
    conversation: null,
    prompted: null,
    greeters: [],
  });
});

test('quem está sentado respira e não barra a passagem', async ({ page }) => {
  const x = start.x + 30;
  await openWith(page, [
    { x, y: start.y, pessoa: 4, pose: 'esquerda', danca: false, sentado: true, ordem: start.y + 10 },
  ]);
  for (const column of [25, 26]) {
    await expect.poll(() => readColumn(page), { intervals: [50] }).toBe(column);
  }
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeGreaterThan(x + 12);
  await page.keyboard.up('ArrowRight');
});

test('a Del segue atrás de quem anda sem atravessar nem engasgar', async ({ page }) => {
  await openWith(page, [
    { x: start.x + 24, y: start.y, pessoa: 0, pose: 'direita', danca: false, ate_x: start.x + 200 },
  ]);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(800);
  const seen = await page.evaluate(
    () =>
      new Promise<{ gap: number; isWalking: boolean }[]>((resolve) => {
        const list: { gap: number; isWalking: boolean }[] = [];
        const tick = (): void => {
          const { player, extras } = window.__HAPPYDEL__ ?? {};
          const extra = extras?.[0];
          if (player && extra) {
            list.push({ gap: extra.x - player.x, isWalking: player.isWalking });
          }
          if (list.length < 120) {
            requestAnimationFrame(tick);
          } else {
            resolve(list);
          }
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.keyboard.up('ArrowRight');
  // Posições arredondadas, daí a folga de 1 px.
  expect(Math.min(...seen.map(({ gap }) => gap))).toBeGreaterThanOrEqual(11);
  expect(seen.filter(({ isWalking }) => !isWalking).length).toBeLessThanOrEqual(3);
});
