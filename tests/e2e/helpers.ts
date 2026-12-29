import { expect, type Page } from '@playwright/test';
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

export async function openWorld(page: Page): Promise<void> {
  await openTitle(page);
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

/** Estado da dança no show. */
export const dance = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.dance);
const talking = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id);

/** Espera a próxima luz chegar à tecla e diz de que lado ela veio. */
export async function nextLight(page: Page): Promise<'left' | 'right'> {
  const side = await page.waitForFunction(() => {
    const light = window.__HAPPYDEL__?.dance?.light;
    return light && light.progress > 0.93 ? light.side : null;
  });
  return (await side.jsonValue()) ?? 'left';
}

export async function finishRound(page: Page, press: (side: 'left' | 'right') => Promise<void>): Promise<void> {
  for (let hits = 1; hits <= 4; hits++) {
    await press(await nextLight(page));
    if (hits < 4) {
      await expect.poll(async () => (await dance(page))?.hits).toBe(hits);
    }
  }
  await expect.poll(() => talking(page)).toBe('publico');
}

export const byKey =
  (page: Page) =>
  (side: 'left' | 'right'): Promise<void> =>
    page.keyboard.press(side === 'left' ? 'ArrowLeft' : 'ArrowRight');
