import { readFileSync } from 'node:fs';
import { devices, expect, test, type Page } from '@playwright/test';
import { activeScenes, finishPhoto, openTitle, photo, readFrame, talkingTo, walkUntil } from './helpers';

const TABLE = { x: 300, y: 1890 };

/** O Largo de verdade, com a Del já ao lado da mesa dos amigos e as missões anteriores feitas. */
async function openTable(page: Page): Promise<void> {
  const map = JSON.parse(readFileSync('public/assets/maps/largo.tmj', 'utf8')) as {
    layers: { name: string; objects: { name: string; x: number; y: number }[] }[];
  };
  const start = map.layers
    .find(({ name }) => name === 'pontos')
    ?.objects.find(({ name }) => name === 'del_inicio');
  Object.assign(start ?? {}, TABLE);
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
  await openTitle(page, 'debug=foto');
}

async function enterByKey(page: Page): Promise<void> {
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  await expect.poll(() => hint(page)).toBe('Encontre seus amigos no Manauara House');
}

const hint = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.mission?.hint);

test('do convite à foto na mão', async ({ page }) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await openTable(page);
  await enterByKey(page);
  const atTable = (await photo(page))?.friends;

  await finishPhoto(page);

  expect((await photo(page))?.friends).not.toEqual(atTable);
  await expect.poll(() => hint(page)).toBe('Volte para a Rua 10 de Julho');
  // Depois da foto, os amigos voltam a conversar.
  await walkUntil(page, 'ArrowUp', async () =>
    page.evaluate(() => Boolean(window.__HAPPYDEL__?.talk?.prompted)),
  );
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).not.toBeNull();
  expect(await talkingTo(page)).not.toBe('foto');
  expect(problems).toEqual([]);
});

test('em tela de 144 Hz a foto também sai', async ({ page }) => {
  test.setTimeout(120_000);
  // Quadros de 1/144 s, no ritmo de uma tela assim, sem depender da deste computador.
  await page.addInitScript(() => {
    let waiting: FrameRequestCallback[] = [];
    let now = 0;
    window.requestAnimationFrame = (callback) => waiting.push(callback);
    window.setInterval(() => {
      now += 1000 / 144;
      const callbacks = waiting;
      waiting = [];
      callbacks.forEach((callback) => callback(now));
    }, 1000 / 144);
  });
  await openTable(page);
  await enterByKey(page);
  await finishPhoto(page);
});

test('Esc no convite e no pedido não avança, e dá para falar de novo', async ({ page }) => {
  await openTable(page);
  await enterByKey(page);
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('foto');
  await page.keyboard.press('Escape');
  await expect.poll(() => talkingTo(page)).toBeNull();
  await page.waitForTimeout(800);
  expect((await readFrame(page)).player).toMatchObject(TABLE);
  expect(await hint(page)).toBe('Encontre seus amigos no Manauara House');

  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('foto');
  await page.keyboard.press('e');
  await expect.poll(() => photo(page)).toMatchObject({ isBusy: false, friends: [{ y: 2146 }, {}, {}, {}] });
  await expect.poll(() => hint(page)).toBe('Peça uma foto a alguém por perto');
  await walkUntil(page, 'ArrowDown', async () => (await readFrame(page)).player.y >= 2279);
  await walkUntil(page, 'ArrowLeft', async () => (await photo(page))?.isPrompted ?? false);
  await page.keyboard.press('e');
  await expect.poll(() => talkingTo(page)).toBe('foto');
  await page.keyboard.press('Escape');
  await expect.poll(() => photo(page)).toMatchObject({ isPrompted: true });
  expect(await hint(page)).toBe('Peça uma foto a alguém por perto');
});

test.describe('no celular', () => {
  const { defaultBrowserType: _browser, ...phone } = devices['iPhone 13 landscape'];
  test.use(phone);

  test('o convite e a foto por toque', async ({ page }) => {
    test.setTimeout(90_000);
    await openTable(page);
    const canvas = await page.locator('canvas').boundingBox();
    if (!canvas) {
      throw new Error('canvas sem tamanho');
    }
    const middle = canvas.x + canvas.width / 2;
    await page.touchscreen.tap(middle, canvas.y + (156 * canvas.height) / 270);
    await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
    const interact = page.getByRole('button', { name: 'Interagir' });
    const pad = page.locator('#toque .direcional');
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchEnd', touchPoints: { x: number; y: number }[]) =>
      session.send('Input.dispatchTouchEvent', { type, touchPoints });
    // Com o direcional de verdade: uma tecla do teclado esconderia os botões.
    const walk = async (key: string, isThere: () => Promise<boolean>): Promise<void> => {
      await expect(pad).toBeVisible();
      const box = await pad.boundingBox();
      if (!box) {
        throw new Error('sem direcional');
      }
      const [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key] ?? [0, 0];
      const x = box.x + box.width * (0.5 + (dx ?? 0) / 3);
      const y = box.y + box.height * (0.5 + (dy ?? 0) / 3);
      await touch('touchStart', [{ x, y }]);
      await expect.poll(isThere, { intervals: [30], timeout: 15_000 }).toBe(true);
      await touch('touchEnd', []);
    };
    const tapBox = () => page.touchscreen.tap(middle, canvas.y + canvas.height * 0.85);

    await finishPhoto(page, {
      interact: () => interact.tap(),
      next: tapBox,
      walk,
      whilePosing: () => expect(pad).toBeHidden(),
    });
  });
});
