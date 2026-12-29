import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { Point } from '../../src/systems/collision';
import type { DebugExtra, DebugTelescope } from '../../src/types/debug';
import { openTitle, openWorld, readFrame } from './helpers';
import { serveTestMap, TEST_MAP, TEST_VISTA } from './testMap';

const { start } = TEST_MAP;
const BESIDE: Point = { x: start.x + 40, y: start.y };

async function readTelescope(page: Page): Promise<DebugTelescope> {
  const telescope = await page.evaluate(() => window.__HAPPYDEL__?.telescope);
  if (!telescope) {
    throw new Error('A WorldScene não está ativa.');
  }
  return telescope;
}

const viewProgress = async (page: Page): Promise<number> => (await readTelescope(page)).progress;

async function openWithTelescope(page: Page): Promise<void> {
  await serveTestMap(page, [], undefined, {}, [], { telescopio: BESIDE });
  await openWorld(page);
  await expect.poll(async () => (await readTelescope(page)).isPrompted).toBe(true);
}

/** Aperta P e devolve o arquivo salvo. */
async function savePostcard(page: Page): Promise<Buffer> {
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('p')]);
  expect(download.suggestedFilename()).toBe('happydel-postal.png');
  await download.saveAs(test.info().outputPath('postal.png'));
  return readFileSync(test.info().outputPath('postal.png'));
}

/** Se cada bloco de `size` × `size` pixels tem uma cor só, em um trecho do meio da foto. */
async function hasSquarePixels(page: Page, png: Buffer, size: number): Promise<boolean> {
  return page.evaluate(
    async ([data, block]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      if (!context) {
        return false;
      }
      context.drawImage(image, 0, 0);
      const area = 640;
      const { data: bytes } = context.getImageData(640, 200, area, area);
      const pixels = new Uint32Array(bytes.buffer);
      return pixels.every((color, index) => {
        const x = index % area;
        const y = Math.floor(index / area);
        return color === pixels[(y - (y % block)) * area + x - (x % block)];
      });
    },
    [png.toString('base64'), size] as const,
  );
}

function expectPostcardSize(png: Buffer): void {
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2400, 1350]);
}

for (const closeKey of ['e', 'Escape', 'Enter', 'Space']) {
  test(`telescópio: E abre a vista, a Del fica parada e ${closeKey} fecha`, async ({ page }) => {
    await openWithTelescope(page);
    await page.keyboard.press('e');
    await expect.poll(() => viewProgress(page)).toBe(1);
    expect(await readTelescope(page)).toMatchObject({ isOpen: true, isPrompted: false });

    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(400);
    expect((await readFrame(page)).player).toEqual({ ...start, direction: 'right', isWalking: false });
    await page.keyboard.up('ArrowLeft');

    await page.keyboard.press(closeKey);
    await expect.poll(() => viewProgress(page)).toBe(0);
    expect(await readTelescope(page)).toMatchObject({ isOpen: false, isPrompted: true });
    await page.keyboard.down('ArrowLeft');
    await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(start.x - 20);
    await page.keyboard.up('ArrowLeft');
  });
}

test('um NPC mais perto que o telescópio fica com a tecla E', async ({ page }) => {
  const npcs = { marcos: { x: start.x - 24, y: start.y } };
  await serveTestMap(page, [], undefined, npcs, [], { telescopio: BESIDE });
  await openWorld(page);
  await page.keyboard.press('e');
  await expect
    .poll(() => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id))
    .toBe('marcos');
  expect(await readTelescope(page)).toMatchObject({ isOpen: false, isPrompted: false });
});

test('missão do Teatro: telescópio, depois o Marcos até o fim', async ({ page }) => {
  await serveTestMap(page, [], undefined, { marcos: { x: start.x, y: start.y + 60 } }, [], {
    telescopio: { x: start.x + 30, y: start.y },
  });
  await openWorld(page);
  const mission = () => page.evaluate(() => window.__HAPPYDEL__?.mission);
  const talkPage = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.page ?? null);
  await expect.poll(mission).toEqual({ hint: 'Olhe o Teatro pelo telescópio', completed: null });

  await page.keyboard.press('e');
  await expect.poll(() => viewProgress(page)).toBe(1);
  expect((await mission())?.hint).toBe('Olhe o Teatro pelo telescópio');
  await page.keyboard.press('e');
  await expect.poll(mission).toEqual({ hint: 'Fale com o Marcos, no Teatro', completed: null });
  await expect.poll(() => viewProgress(page)).toBe(0);

  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => (await readFrame(page)).player.y).toBeGreaterThan(start.y + 30);
  await page.keyboard.up('ArrowDown');
  await page.keyboard.press('e');
  await expect.poll(talkPage).toBe(0);
  await page.keyboard.press('Escape');
  await expect.poll(talkPage).toBeNull();
  expect((await mission())?.completed).toBeNull();

  for (let spoken = 0; spoken < 6; spoken++) {
    await page.keyboard.press('e');
    await expect.poll(talkPage).toBe(spoken);
  }
  await page.keyboard.press('e');
  await expect.poll(mission).toEqual({
    hint: 'Dance no show, em frente ao palco',
    completed: 'O Teatro Amazonas',
  });
  await expect.poll(mission).toEqual({ hint: 'Dance no show, em frente ao palco', completed: null });
});

test('P salva o postal no mapa e na vista, sem repetir', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  let downloads = 0;
  page.on('download', () => downloads++);
  await openWithTelescope(page);

  const mapPng = await savePostcard(page);
  expectPostcardSize(mapPng);
  expect(await hasSquarePixels(page, mapPng, 5)).toBe(true);

  await page.waitForTimeout(500);
  await page.keyboard.down('p');
  for (let repeat = 0; repeat < 12; repeat++) {
    await page.keyboard.down('p');
    await page.waitForTimeout(60);
  }
  await page.keyboard.up('p');
  await expect.poll(() => downloads).toBe(2);

  await page.keyboard.press('e');
  await expect.poll(() => viewProgress(page)).toBe(1);
  const viewPng = await savePostcard(page);
  expectPostcardSize(viewPng);
  expect(await hasSquarePixels(page, viewPng, 5)).toBe(true);
  expect(viewPng.equals(mapPng)).toBe(false);
  expect(problems).toEqual([]);
});

test('na câmera afastada o postal continua nítido', async ({ page }) => {
  await serveTestMap(page, [], { ...TEST_VISTA, zone: { ...TEST_VISTA.zone, x: 400 } });
  await openWorld(page);
  const png = await savePostcard(page);
  expectPostcardSize(png);
  expect(await hasSquarePixels(page, png, 2)).toBe(true);
});

test('P não salva na tela inicial nem durante uma conversa', async ({ page }) => {
  let downloads = 0;
  page.on('download', () => downloads++);
  await serveTestMap(page, [], undefined, { marcos: BESIDE });
  await openTitle(page);
  // Na tela inicial, P abre o aviso de privacidade.
  await page.keyboard.press('p');
  await openWorld(page);
  await page.keyboard.press('e');
  await expect
    .poll(() => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id))
    .toBe('marcos');
  await page.keyboard.press('p');
  await page.waitForTimeout(500);
  expect(downloads).toBe(0);
});

test('o violinista toca, recebe luz, barra a Del e não conversa', async ({ page }) => {
  await serveTestMap(page, [], undefined, {}, [], { violinista: BESIDE });
  await openWorld(page);
  const violinist = async (): Promise<DebugExtra | null | undefined> =>
    page.evaluate(() => window.__HAPPYDEL__?.violinist);
  for (const frame of [0, 1, 2, 3, 0]) {
    await expect.poll(async () => (await violinist())?.frame, { intervals: [40] }).toBe(frame);
  }
  expect((await violinist())?.light).not.toBe(0xffffff);

  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.x).toBe(BESIDE.x - 12);
  await page.waitForTimeout(200);
  await page.keyboard.up('ArrowRight');
  expect((await readFrame(page)).player).toMatchObject({ x: BESIDE.x - 12, y: start.y });
  await page.keyboard.press('e');
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__HAPPYDEL__?.talk)).toEqual({
    conversation: null,
    prompted: null,
    greeters: [],
  });
});

for (const [name, x, isNear] of [
  ['de perto, em balão', start.x + 60, true],
  ['de longe, em texto', start.x + 170, false],
] as const) {
  test(`o dono da barraca chama ${name}, some e não para a Del`, async ({ page }) => {
    await serveTestMap(page, [], undefined, {}, [], { dono_kikao: { x, y: start.y - 20 } });
    await openWorld(page);
    const call = (): Promise<unknown> => page.evaluate(() => window.__HAPPYDEL__?.call);
    await expect.poll(call, { timeout: 15000 }).toEqual({ line: 'Tá com fome? Vai de kikão!', isNear });
    const before = (await readFrame(page)).player.x;
    await page.keyboard.press('ArrowLeft', { delay: 300 });
    expect((await readFrame(page)).player.x).toBeLessThan(before);
    await expect.poll(call).toBeNull();
  });
}
