import { expect, test, type Page } from '@playwright/test';
import { openTestScreen, readFrame, recordFrames } from './helpers';

// Área de teste de 960 x 540 com marcador de 16 px e tela de 480 x 270.
const MARKER_LIMITS = { minX: 8, maxX: 952, minY: 8, maxY: 532 };
const CAMERA_LIMITS = { minX: 0, maxX: 480, minY: 0, maxY: 270 };

const KEYS = [
  { key: 'ArrowLeft', x: -1, y: 0 },
  { key: 'KeyA', x: -1, y: 0 },
  { key: 'ArrowRight', x: 1, y: 0 },
  { key: 'KeyD', x: 1, y: 0 },
  { key: 'ArrowUp', x: 0, y: -1 },
  { key: 'KeyW', x: 0, y: -1 },
  { key: 'ArrowDown', x: 0, y: 1 },
  { key: 'KeyS', x: 0, y: 1 },
];

test.beforeEach(async ({ page }) => {
  await openTestScreen(page);
});

async function expectStill(page: Page): Promise<void> {
  const frames = await recordFrames(page, 400);
  expect(new Set(frames.map(({ marker }) => `${marker.x},${marker.y}`)).size).toBe(1);
}

test('cada seta e cada tecla WASD anda só no seu eixo e para ao soltar', async ({ page }) => {
  for (const { key, x, y } of KEYS) {
    await test.step(key, async () => {
      const { marker: before } = await readFrame(page);
      await page.keyboard.down(key);
      await page.waitForTimeout(300);
      await page.keyboard.up(key);
      const { marker: after } = await readFrame(page);

      expect(Math.sign(after.x - before.x), `${key} no eixo x`).toBe(x);
      expect(Math.sign(after.y - before.y), `${key} no eixo y`).toBe(y);
      await expectStill(page);
    });
  }
});

test('duas teclas juntas nunca dão diagonal e vale a última apertada', async ({ page }) => {
  const pairs = [
    ['ArrowRight', 'ArrowUp'],
    ['KeyS', 'KeyA'],
    ['ArrowLeft', 'KeyW'],
  ] as const;

  for (const [first, second] of pairs) {
    await test.step(`${first} + ${second}`, async () => {
      const recording = recordFrames(page, 900);
      await page.keyboard.down(first);
      await page.waitForTimeout(200);
      await page.keyboard.down(second);
      await page.waitForTimeout(300);
      await page.keyboard.up(second);
      await page.waitForTimeout(200);
      await page.keyboard.up(first);
      const frames = await recording;

      const axes = frames.slice(1).flatMap(({ marker }, index) => {
        const previous = frames[index]?.marker ?? marker;
        const movedX = marker.x !== previous.x;
        const movedY = marker.y !== previous.y;
        return movedX && movedY ? ['diagonal'] : movedX ? ['x'] : movedY ? ['y'] : [];
      });
      expect(axes).not.toContain('diagonal');
      // Primeira tecla, segunda, e de novo a primeira ao soltar a segunda.
      const turns = axes.filter((axis, index) => axis !== axes[index - 1]);
      const firstAxis = first === 'KeyS' ? 'y' : 'x';
      expect(turns).toEqual([firstAxis, firstAxis === 'x' ? 'y' : 'x', firstAxis]);
    });
  }
});

test('a câmera acompanha o marcador, que fica no centro da tela', async ({ page }) => {
  for (const key of ['ArrowRight', 'ArrowDown']) {
    const start = await readFrame(page);
    const recording = recordFrames(page, 600);
    await page.keyboard.down(key);
    const frames = await recording;
    await page.keyboard.up(key);

    const last = frames.at(-1) ?? start;
    expect(last.camera).not.toEqual(start.camera);
    for (const { marker, camera } of frames) {
      expect(Math.abs(marker.x - camera.x - 240)).toBeLessThanOrEqual(1);
      expect(Math.abs(marker.y - camera.y - 135)).toBeLessThanOrEqual(1);
    }
  }
});

test('as quatro bordas param o marcador e a câmera', async ({ page }) => {
  const edges = [
    { key: 'ArrowLeft', axis: 'x', marker: MARKER_LIMITS.minX, camera: CAMERA_LIMITS.minX },
    { key: 'ArrowUp', axis: 'y', marker: MARKER_LIMITS.minY, camera: CAMERA_LIMITS.minY },
    { key: 'ArrowRight', axis: 'x', marker: MARKER_LIMITS.maxX, camera: CAMERA_LIMITS.maxX },
    { key: 'ArrowDown', axis: 'y', marker: MARKER_LIMITS.maxY, camera: CAMERA_LIMITS.maxY },
  ] as const;

  for (const { key, axis, marker, camera } of edges) {
    await test.step(key, async () => {
      await page.keyboard.down(key);
      await expect
        .poll(async () => (await readFrame(page)).marker[axis], { timeout: 25_000 })
        .toBe(marker);
      // Continua empurrando contra a borda.
      const frames = await recordFrames(page, 400);
      await page.keyboard.up(key);
      expect(new Set(frames.map((frame) => frame.marker[axis]))).toEqual(new Set([marker]));
      expect(new Set(frames.map((frame) => frame.camera[axis]))).toEqual(new Set([camera]));
    });
  }
});

test('se a janela perde o foco com a tecla apertada, o marcador para', async ({ page }) => {
  const start = await readFrame(page);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).marker.x).toBeGreaterThan(start.marker.x);

  // O navegador sem tela não troca de janela de verdade; o evento é o mesmo que ele enviaria.
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(100);
  await expectStill(page);

  // De volta ao jogo, o teclado continua funcionando.
  await page.keyboard.up('ArrowRight');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const stopped = await readFrame(page);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await readFrame(page)).marker.x).toBeLessThan(stopped.marker.x);
  await page.keyboard.up('ArrowLeft');
});

test('soltar Command para o marcador mesmo sem aviso de que a letra foi solta', async ({ page }) => {
  // Imita o macOS, que não envia o keyup da letra enquanto Command está apertado (BUG-04).
  const start = await readFrame(page);
  await page.keyboard.down('Meta');
  await page.keyboard.down('KeyD');
  await expect.poll(async () => (await readFrame(page)).marker.x).toBeGreaterThan(start.marker.x);
  await page.keyboard.up('Meta');
  await page.waitForTimeout(100);
  await expectStill(page);
});
