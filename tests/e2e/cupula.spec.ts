import { expect, test, type Page } from '@playwright/test';
import type { Point } from '../../src/systems/collision';
import { activeScenes, openTitle, readFrame, talkingTo, walkUntil } from './helpers';

const call = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.call);
const mission = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.mission);

/** A missão no Largo de verdade. */
async function openCall(page: Page, start: Point): Promise<void> {
  await page.route('**/assets/maps/largo.tmj', async (route) => {
    const response = await route.fetch();
    const map = (await response.json()) as {
      layers: { name: string; objects?: { name: string; x: number; y: number }[] }[];
    };
    const point = map.layers
      .find(({ name }) => name === 'pontos')
      ?.objects?.find(({ name }) => name === 'del_inicio');
    Object.assign(point ?? {}, start);
    await route.fulfill({ json: map });
  });
  await openTitle(page, 'debug=cupula');
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
}

/** Chama quem está com a tecla E e passa as três falas. */
async function invite(page: Page, count: number): Promise<void> {
  await expect.poll(async () => (await call(page))?.isPrompted).toBe(true);
  for (const _line of ['convite', 'história', 'saída']) {
    await page.keyboard.press('e');
    await expect.poll(() => talkingTo(page)).toBe('chamada');
    await page.waitForTimeout(60);
  }
  await page.keyboard.press('e');
  await expect.poll(async () => (await call(page))?.called).toBe(count);
}

test('a Del chama os quatro, a praça enche e o público manda para o monumento', async ({ page }) => {
  test.setTimeout(150_000);
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await openCall(page, { x: 1680, y: 1690 });
  const player = async () => (await readFrame(page)).player;
  const isPrompted = async () => (await call(page))?.isPrompted ?? false;
  const go = (key: string, isThere: (at: Point) => boolean) =>
    walkUntil(page, key, async () => isThere(await player()));
  const stageVolume = () =>
    page.evaluate(
      () => window.__HAPPYDEL__?.sound?.channels.find(({ key }) => key === 'som-palco')?.volume ?? 0,
    );
  await expect.poll(() => mission(page)).toMatchObject({ hint: 'Chame o povo para o show (0/4)' });
  expect((await call(page))?.isDomeLit).toBe(true);

  // Esc antes da despedida não conta, e dá para chamar de novo.
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('chamada');
  await page.keyboard.press('Escape');
  await expect.poll(() => talkingTo(page)).toBeNull();
  expect(await call(page)).toMatchObject({ called: 0, isPrompted: true });

  await invite(page, 1);
  await expect.poll(() => mission(page)).toMatchObject({ hint: 'Chame o povo para o show (1/4)' });
  await walkUntil(page, 'ArrowUp', isPrompted);
  await invite(page, 2);
  await go('ArrowUp', ({ y }) => y <= 1280);
  await go('ArrowLeft', ({ x }) => x <= 888);
  await go('ArrowDown', ({ y }) => y >= 1468);
  await walkUntil(page, 'ArrowRight', isPrompted);
  await invite(page, 3);
  await go('ArrowLeft', ({ x }) => x <= 860);
  await walkUntil(page, 'ArrowUp', isPrompted);
  const people = (await page.evaluate(() => window.__HAPPYDEL__?.extras?.length)) ?? 0;
  await invite(page, 4);
  await expect.poll(() => mission(page)).toMatchObject({ hint: 'Siga a música até o show' });
  expect(await page.evaluate(() => window.__HAPPYDEL__?.extras?.length)).toBeGreaterThan(people);
  // Quem conversava com a pessoa chamada continua ali, e barra o caminho.
  await go('ArrowLeft', ({ x }) => x <= 832);
  await go('ArrowUp', ({ y }) => y <= 790);
  await go('ArrowLeft', ({ x }) => x <= 570);
  await walkUntil(page, 'ArrowUp', isPrompted);
  await expect.poll(stageVolume).toBeGreaterThan(0.8);
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('chamada');
  await page.keyboard.press('Escape');
  await expect.poll(() => talkingTo(page)).toBeNull();
  expect(await mission(page), 'Esc não termina a missão').toMatchObject({ hint: 'Siga a música até o show' });
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('chamada');
  await page.keyboard.press('e');
  await page.waitForTimeout(60);
  await page.keyboard.press('e');
  await expect
    .poll(() => mission(page))
    .toMatchObject({ completed: 'A cúpula acendeu', hint: 'Dê a volta no monumento' });
  expect(problems).toEqual([]);
});
