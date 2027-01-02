import { expect, test, type Page } from '@playwright/test';
import { BOAT_POINTS, type Boat } from '../../src/data/monument';
import { activeScenes, lightBoat, monument, openTitle, readFrame, talkingTo, walkUntil } from './helpers';
import { serveTestMap, TEST_MAP } from './testMap';

const hint = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.mission?.hint);
const talk = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation);

/** A missão no Largo de verdade, com a Del na frente do monumento. */
async function openMonument(page: Page): Promise<void> {
  await page.route('**/assets/maps/largo.tmj', async (route) => {
    const response = await route.fetch();
    const map = (await response.json()) as {
      layers: { name: string; objects?: { name: string; x: number; y: number }[] }[];
    };
    const start = map.layers
      .find(({ name }) => name === 'pontos')
      ?.objects?.find(({ name }) => name === 'del_inicio');
    Object.assign(start ?? {}, { x: 1368, y: 1792 });
    await route.fulfill({ json: map });
  });
  await openTitle(page, 'debug=monumento');
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
}

test('a volta inteira acende os quatro barcos e chama para os amigos', async ({ page }) => {
  test.setTimeout(60_000);
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await openMonument(page);
  await expect.poll(() => hint(page)).toBe('Dê a volta no monumento');
  const player = async () => (await readFrame(page)).player;
  const isPrompted = async () => (await monument(page))?.isPrompted ?? false;
  const boatAt = (point: string): Boat =>
    (Object.keys(BOAT_POINTS) as Boat[]).find((boat) => BOAT_POINTS[boat] === point) ?? 'europa';

  const picture = page.locator('img.foto:visible');
  await expect.poll(isPrompted).toBe(true);
  await lightBoat(page, boatAt('barco_sul'));
  expect(await isPrompted(), 'o barco aceso não pergunta de novo').toBe(false);
  await walkUntil(page, 'ArrowRight', async () => (await player()).x >= 1456);
  await walkUntil(page, 'ArrowUp', isPrompted);
  await lightBoat(page, boatAt('barco_leste'));
  await walkUntil(page, 'ArrowUp', async () => (await player()).y <= 1612);
  await walkUntil(page, 'ArrowLeft', isPrompted);
  await expect(picture).toHaveCount(0);
  await page.keyboard.press('e');
  await expect(picture, 'a pergunta mostra a foto do barco').toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(picture).toHaveCount(0);
  await lightBoat(page, boatAt('barco_norte'));
  await walkUntil(page, 'ArrowLeft', async () => (await player()).x <= 1280);
  await walkUntil(page, 'ArrowDown', isPrompted);
  await lightBoat(page, boatAt('barco_oeste'));

  await expect
    .poll(() => page.evaluate(() => window.__HAPPYDEL__?.mission?.completed))
    .toBe('O monumento');
  expect(await hint(page)).toBe('Encontre seus amigos no Manauara House');
  expect(problems).toEqual([]);
});

test('errar não acende nem encerra, e Esc sai da pergunta', async ({ page }) => {
  await openMonument(page);
  await expect.poll(async () => (await monument(page))?.isPrompted).toBe(true);
  for (const key of ['e', 'e', 'e']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(80);
  }
  // A primeira resposta da Europa é a errada.
  await page.keyboard.press('e');
  await page.waitForTimeout(80);
  expect(await monument(page)).toMatchObject({ lit: [] });
  await page.keyboard.press('e');
  await expect.poll(() => talk(page)).toMatchObject({ id: 'monumento', selected: 0 });
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => talk(page)).toMatchObject({ selected: 1 });
  await page.keyboard.press('Escape');
  await expect.poll(() => talkingTo(page)).toBeNull();
  expect(await monument(page)).toMatchObject({ isPrompted: true, lit: [] });
  // A abertura não se repete; certa a resposta, o Esc não perde o barco.
  await page.keyboard.press('e');
  await expect.poll(() => talk(page)).toMatchObject({ page: 0, selected: 0 });
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(80);
  await page.keyboard.press('e');
  await expect.poll(async () => (await monument(page))?.lit).toEqual(['europa']);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(80);
  await page.keyboard.press('Escape');
  await expect.poll(() => talkingTo(page)).toBeNull();
  expect(await monument(page)).toMatchObject({ isPrompted: false, lit: ['europa'] });
});

test('antes da hora, o monumento não pergunta nada', async ({ page }) => {
  await serveTestMap(page, [], undefined, {}, [], { barco_sul: TEST_MAP.start });
  await openTitle(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  await page.keyboard.press('e');
  await page.waitForTimeout(200);
  expect(await monument(page)).toEqual({ isPrompted: false, lit: [] });
  expect(await talkingTo(page)).toBeNull();
});

test.describe('no toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('a resposta se escolhe com o dedo', async ({ page }) => {
    await openMonument(page);
    // A tela inicial foi passada com o teclado: o primeiro toque traz os botões.
    await page.touchscreen.tap(600, 60);
    await page.getByRole('button', { name: 'Interagir' }).tap();
    const canvas = await page.locator('canvas').boundingBox();
    if (!canvas) {
      throw new Error('canvas sem tamanho');
    }
    const tapAt = (x: number, y: number) =>
      page.touchscreen.tap(canvas.x + (x * canvas.width) / 480, canvas.y + (y * canvas.height) / 270);
    await expect.poll(() => talk(page)).toMatchObject({ page: 0 });
    await page.waitForTimeout(300);
    await tapAt(300, 220);
    await expect.poll(() => talk(page)).toMatchObject({ page: 1 });
    await page.waitForTimeout(300);
    await tapAt(300, 220);
    await expect.poll(() => talk(page)).toMatchObject({ page: 0 });
    await page.waitForTimeout(300);
    // A segunda resposta, sem marcá-la antes.
    await tapAt(152, 246);
    await expect.poll(async () => (await monument(page))?.lit).toEqual(['europa']);
  });
});
