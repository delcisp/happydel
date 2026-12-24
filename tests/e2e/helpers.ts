import { expect, type Page } from '@playwright/test';
import type { DebugPoint } from '../../src/types/debug';

export interface Frame {
  readonly time: number;
  readonly marker: DebugPoint;
  readonly camera: DebugPoint;
}

export async function activeScenes(page: Page): Promise<string[]> {
  return page.evaluate(() => [...(window.__HAPPYDEL__?.activeScenes ?? [])]);
}

export async function openTitle(page: Page): Promise<void> {
  await page.goto('/?debug');
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
}

export async function openTestScreen(page: Page): Promise<void> {
  await openTitle(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
}

/** Lê marcador e câmera a cada quadro, durante `durationMs`. */
export async function recordFrames(page: Page, durationMs: number): Promise<Frame[]> {
  return page.evaluate(
    (duration) =>
      new Promise<Frame[]>((resolve) => {
        const frames: Frame[] = [];
        const start = performance.now();
        const tick = (): void => {
          const time = performance.now() - start;
          const { marker, camera } = window.__HAPPYDEL__ ?? {};
          if (marker && camera) {
            frames.push({ time, marker, camera });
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
    throw new Error('Marcador ou câmera indisponível: a WorldScene não está ativa.');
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
