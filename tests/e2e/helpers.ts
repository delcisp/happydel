import { expect, type Page } from '@playwright/test';
import { BOATS, BOAT_TALKS, type Boat } from '../../src/data/monument';
import type { DebugCamera, DebugPlayer } from '../../src/types/debug';

export interface Frame {
  readonly time: number;
  readonly player: DebugPlayer;
  readonly camera: DebugCamera;
}

export async function activeScenes(page: Page): Promise<string[]> {
  return page.evaluate(() => [...(window.__HAPPYDEL__?.activeScenes ?? [])]);
}

/** Sem a abertura, o Enter leva direto ao Largo. */
export async function openTitle(page: Page, debug = 'debug=sem-abertura'): Promise<void> {
  await page.goto(`/?${debug}`);
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
}

export async function openWorld(page: Page, query?: string): Promise<void> {
  await openTitle(page, query);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
}

/** Lê a Del e a câmera a cada quadro, durante `durationMs`. */
export async function recordFrames(page: Page, durationMs: number): Promise<Frame[]> {
  return page.evaluate(
    (duration) =>
      new Promise<Frame[]>((resolve) => {
        const frames: Frame[] = [];
        const start = performance.now();
        const tick = (): void => {
          const time = performance.now() - start;
          const { player, camera } = window.__HAPPYDEL__ ?? {};
          if (player && camera) {
            frames.push({ time, player, camera });
          }
          if (time < duration) {
            requestAnimationFrame(tick);
          } else {
            resolve(frames);
          }
        };
        requestAnimationFrame(tick);
      }),
    durationMs,
  );
}

export async function readFrame(page: Page): Promise<Frame> {
  const frame = (await recordFrames(page, 0))[0];
  if (!frame) {
    throw new Error('Del ou câmera indisponível: a WorldScene não está ativa.');
  }
  return frame;
}

/** Quantas cores diferentes o canvas mostra, lidas de uma captura da tela. */
export async function countCanvasColors(page: Page): Promise<number> {
  const png = (await page.locator('canvas').screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) {
      return 0;
    }
    context.drawImage(image, 0, 0);
    const { data: bytes } = context.getImageData(0, 0, image.width, image.height);
    return new Set(new Uint32Array(bytes.buffer)).size;
  }, png);
}

/** Estado dos barcos do monumento. */
export const monument = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.monument);

/** Com a Del diante de `boat`: a pista, a resposta certa e a lembrança. No primeiro, também a abertura. */
export async function lightBoat(page: Page, boat: Boat): Promise<void> {
  const at = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation);
  const before = (await monument(page))?.lit ?? [];
  const press = async (key: string): Promise<void> => {
    await page.keyboard.press(key);
    await page.waitForTimeout(80);
  };
  await press('e');
  if (before.length === 0) {
    await expect.poll(at).toMatchObject({ id: 'monumento', page: 0 });
    await press('e');
    await expect.poll(at).toMatchObject({ page: 1 });
    await press('e');
  }
  await expect.poll(at).toMatchObject({ id: 'monumento', page: 0, selected: 0 });
  const { choices, answer } = BOAT_TALKS[boat];
  for (let step = choices.indexOf(answer); step > 0; step--) {
    await press('ArrowRight');
  }
  await press('e');
  await expect.poll(async () => (await monument(page))?.lit).toEqual([...before, boat]);
  // O que a fala certa diz, a lembrança e, no último, as duas do fim.
  for (let lines = before.length === BOATS.length - 1 ? 4 : 2; lines > 0; lines--) {
    await expect.poll(at).toMatchObject({ id: 'monumento' });
    await press('e');
  }
  await expect.poll(at).toBeNull();
}

export async function walkUntil(page: Page, key: string, isThere: () => Promise<boolean>): Promise<void> {
  await page.keyboard.down(key);
  // Intervalo curto e fixo: o do Playwright cresce, e a Del passaria do ponto.
  await expect.poll(isThere, { intervals: [30], timeout: 15_000 }).toBe(true);
  await page.keyboard.up(key);
}

/** Estado da foto com os amigos. */
export const photo = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.photo);
export const talkingTo = (page: Page) =>
  page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id ?? null);

interface PhotoControls {
  /** A tecla E no mapa. */
  readonly interact: () => Promise<void>;
  /** Passa a fala ou fecha a foto. */
  readonly next: () => Promise<void>;
  /** Anda para o lado da seta até a condição valer. */
  readonly walk: (key: string, isThere: () => Promise<boolean>) => Promise<void>;
  readonly whilePosing?: () => Promise<void>;
}

/** A missão da foto inteira, com a Del ao lado de um dos amigos, no mapa do Largo. */
export async function finishPhoto(
  page: Page,
  controls: PhotoControls = {
    interact: () => page.keyboard.press('e'),
    next: () => page.keyboard.press('e'),
    walk: (key, isThere) => walkUntil(page, key, isThere),
  },
): Promise<void> {
  const { interact, next, walk, whilePosing } = controls;
  const mission = () => page.evaluate(() => window.__HAPPYDEL__?.mission);
  const player = async () => (await readFrame(page)).player;
  const pass = async (): Promise<void> => {
    await expect.poll(() => talkingTo(page)).toBe('foto');
    // A fala precisa estar inteira na tela antes do toque.
    await page.waitForTimeout(500);
    await next();
  };
  await interact();
  await pass();
  await expect.poll(mission).toMatchObject({ hint: 'Peça uma foto a alguém por perto' });
  await expect.poll(() => photo(page)).toMatchObject({ isBusy: false });
  const { x: placeX, y: arrivalY } = await player();

  await walk('ArrowDown', async () => (await player()).y >= arrivalY + 105);
  await walk('ArrowLeft', async () => (await photo(page))?.isPrompted ?? false);
  await interact();
  await pass();
  await page.waitForTimeout(200);
  await pass();
  await expect.poll(mission).toMatchObject({ hint: 'Fique no meio dos amigos' });

  await walk('ArrowRight', async () => (await player()).x >= placeX - 6);
  await walk('ArrowUp', async () => (await photo(page))?.isBusy ?? false);
  await whilePosing?.();
  await expect.poll(() => talkingTo(page), { timeout: 15_000 }).toBe('foto');
  expect((await player()).x).toBe(placeX);
  await pass();
  await expect.poll(mission).toMatchObject({ hint: 'Vá ver a foto' });

  await walk('ArrowDown', async () => (await photo(page))?.isPrompted ?? false);
  await interact();
  await expect.poll(() => photo(page)).toMatchObject({ isBusy: true, progress: 1 });
  // Apertar de novo antes de a imagem aparecer não fecha a foto.
  await next();
  await page.waitForTimeout(300);
  expect(await photo(page)).toMatchObject({ isBusy: true, progress: 1 });
  await page.waitForTimeout(1300);
  await next();
  await expect.poll(mission).toMatchObject({ completed: 'A foto com os amigos' });
  await expect.poll(() => photo(page)).toMatchObject({ isBusy: false, progress: 0 });
}
