import { expect, test, type Page } from '@playwright/test';
import type { Rect } from '../../src/systems/collision';
import { openWorld, readFrame, recordFrames, type Frame } from './helpers';
import { serveTestMap, TEST_VISTA } from './testMap';

/** Tamanho da janela, trecho do mapa visto de longe e zoom inteiro da vista. */
const SCREENS = [
  { scale: 1, viewport: { width: 500, height: 300 }, seen: { width: 960, height: 540 } },
  { scale: 2, viewport: { width: 1280, height: 720 }, seen: { width: 960, height: 540 } },
  { scale: 3, viewport: { width: 1500, height: 850 }, seen: { width: 720, height: 405 } },
  { scale: 4, viewport: { width: 1920, height: 1080 }, seen: { width: 960, height: 540 } },
];
const NORMAL = { width: 480, height: 270 };

const isInside = ({ x, y, width, height }: Rect, view: Rect): boolean =>
  x >= view.x &&
  y >= view.y &&
  x + width <= view.x + view.width &&
  y + height <= view.y + view.height;

/** Figura de 28 x 46 px acima dos pés. */
const isPlayerSeen = ({ player, camera }: Frame): boolean =>
  isInside({ x: player.x - 14, y: player.y - 46, width: 28, height: 46 }, camera);

/** Anda até passar de `limit`, conferindo a cada quadro para não ir longe demais. */
async function walkPast(page: Page, key: 'ArrowLeft' | 'ArrowRight', limit: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForFunction(
    ({ isRight, edge }) => {
      const x = window.__HAPPYDEL__?.player?.x;
      return x !== undefined && (isRight ? x > edge : x < edge);
    },
    { isRight: key === 'ArrowRight', edge: limit },
  );
  await page.keyboard.up(key);
}

async function expectView(page: Page, size: { width: number; height: number }): Promise<void> {
  await expect.poll(async () => (await readFrame(page)).camera).toMatchObject(size);
}

/**
 * Nítido: o tamanho na tela não muda, cada pixel do canvas ocupa um número inteiro de pixels
 * físicos e cada pixel do mapa, um número inteiro de pixels do canvas (metade em 1x).
 */
async function expectSharp(page: Page, scale: number, seenWidth: number): Promise<void> {
  const canvas = await page.locator('canvas').evaluate((element) => ({
    pixels: (element as HTMLCanvasElement).width,
    shown: element.getBoundingClientRect().width * window.devicePixelRatio,
  }));
  expect(canvas.shown).toBeCloseTo(480 * scale, 2);
  expect(canvas.shown / canvas.pixels).toBeCloseTo(Math.round(canvas.shown / canvas.pixels), 4);
  const mapPixel = canvas.pixels / seenWidth;
  expect(mapPixel).toBe(scale === 1 && seenWidth > 480 ? 0.5 : Math.round(mapPixel));
}

for (const { scale, viewport, seen } of SCREENS) {
  test.describe(`tela em ${scale}x`, () => {
    test.use({ viewport });

    test('na zona a câmera mostra o quadro inteiro e a Del; fora dela, volta', async ({ page }) => {
      const { zone, subject } = TEST_VISTA;
      await serveTestMap(page, [], TEST_VISTA);
      await openWorld(page);
      expect((await readFrame(page)).camera).toMatchObject(NORMAL);
      await expectSharp(page, scale, NORMAL.width);

      const recording = recordFrames(page, 2500);
      await walkPast(page, 'ArrowRight', zone.x + 20);
      const frames = await recording;
      await expectView(page, seen);
      await expectSharp(page, scale, seen.width);
      const { camera } = await readFrame(page);
      expect(isInside(subject, camera), 'quadro inteiro na tela').toBe(true);

      // Afasta aos poucos, sem recuo, e nunca perde a Del.
      expect(frames.every(isPlayerSeen), 'Del sempre visível').toBe(true);
      const widths = frames.map((frame) => frame.camera.width);
      expect(widths).toEqual([...widths].sort((a, b) => a - b));
      expect(widths.filter((width) => width > 480 && width < seen.width).length).toBeGreaterThan(5);

      // Um pouco fora da zona, dentro da folga, a vista continua.
      await walkPast(page, 'ArrowLeft', zone.x - 4);
      expect((await readFrame(page)).player.x).toBeGreaterThan(zone.x - 32);
      await page.waitForTimeout(300);
      await expectView(page, seen);

      await walkPast(page, 'ArrowLeft', zone.x - 34);
      await expectView(page, NORMAL);
      await expectSharp(page, scale, NORMAL.width);
      const back = await readFrame(page);
      expect(back.player.x - back.camera.x).toBe(240);
    });
  });
}

for (const [scale, viewport, width] of [
  [1, { width: 500, height: 300 }, 640],
  [2, { width: 1280, height: 720 }, 640],
  [3, { width: 1500, height: 850 }, 720],
  [4, { width: 1920, height: 1080 }, 640],
] as const) {
  test(`na frente do Teatro a câmera se afasta menos, com tela em ${scale}x`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await serveTestMap(page, [], TEST_VISTA, {}, [], {}, 'teatro');
    await openWorld(page);
    await walkPast(page, 'ArrowRight', TEST_VISTA.zone.x + 20);
    await expectView(page, { width, height: (width * 9) / 16 });
    const frame = await readFrame(page);
    expect(isInside(TEST_VISTA.subject, frame.camera), 'Teatro inteiro na tela').toBe(true);
    expect(isPlayerSeen(frame)).toBe(true);
  });
}

test('a vista continua certa ao redimensionar a janela', async ({ page }) => {
  await serveTestMap(page, [], TEST_VISTA);
  await openWorld(page);
  await walkPast(page, 'ArrowRight', TEST_VISTA.zone.x + 20);
  for (const { scale, viewport, seen } of SCREENS.toReversed()) {
    await page.setViewportSize(viewport);
    await expectView(page, seen);
    await expectSharp(page, scale, seen.width);
  }
});

for (const [name, point, below] of [
  ['teatro', 'teatro_porta', 40],
  ['monumento', 'monumento', 8],
] as const) {
  test(`no Largo, a Del vê inteiro: ${name}`, async ({ page }) => {
    let subject: Rect | undefined;
    await page.route('**/assets/maps/largo.tmj', async (route) => {
      const map = (await (await route.fetch()).json()) as {
        layers: { objects?: (Rect & { name: string })[] }[];
      };
      const objects = map.layers.flatMap(({ objects: list = [] }) => list);
      const find = (name: string): Rect | undefined => objects.find((object) => object.name === name);
      subject = find(`quadro_${name}`);
      const front = find(point);
      // Nasce bem na frente: ir a pé desde o começo levaria quase um minuto.
      Object.assign(find('del_inicio') ?? {}, { x: front?.x, y: (front?.y ?? 0) + below });
      await route.fulfill({ json: map });
    });
    await openWorld(page);
    const frame = await readFrame(page);
    expect(subject).toBeDefined();
    expect(subject && isInside(subject, frame.camera)).toBe(true);
    expect(isPlayerSeen(frame)).toBe(true);
  });
}
