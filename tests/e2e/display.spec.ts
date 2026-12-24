import { expect, test, type Page } from '@playwright/test';
import { openTitle } from './helpers';

const SIZES = [
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 1000, height: 1300 },
  { width: 400, height: 300 },
];

async function expectCanvasFits(page: Page, width: number, height: number): Promise<void> {
  const label = `${width} x ${height}`;
  const canvas = page.locator('canvas');
  // Maior múltiplo inteiro que cabe; abaixo de 1x, o que couber.
  const fit = Math.min(width / 480, height / 270);
  const expectedZoom = fit >= 1 ? Math.floor(fit) : fit;
  // O ajuste ocorre no evento de redimensionamento, um pouco depois da mudança da janela.
  await expect
    .poll(async () => ((await canvas.boundingBox())?.width ?? 0) / 480, label)
    .toBeCloseTo(expectedZoom, 1);

  const box = await canvas.boundingBox();
  if (!box) {
    throw new Error(`Canvas sem área visível em ${label}.`);
  }
  expect(Math.abs(box.width / box.height - 16 / 9), label).toBeLessThan(0.01);
  expect(box.x, label).toBeGreaterThanOrEqual(0);
  expect(box.y, label).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width, label).toBeLessThanOrEqual(width + 0.01);
  expect(box.y + box.height, label).toBeLessThanOrEqual(height + 0.01);
  expect(Math.abs(box.x * 2 + box.width - width), `${label}: centralizado`).toBeLessThanOrEqual(1);
}

test('o canvas cabe na janela ao abrir em tamanhos diferentes', async ({ page }) => {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await openTitle(page);
    await expectCanvasFits(page, size.width, size.height);
  }
});

test('o canvas cabe na janela depois de redimensionar', async ({ page }) => {
  await openTitle(page);
  for (const size of [...SIZES, ...SIZES.toReversed()]) {
    await page.setViewportSize(size);
    await expectCanvasFits(page, size.width, size.height);
  }
});

for (const deviceScaleFactor of [1.25, 1.5, 2]) {
  test.describe(`tela do sistema em ${deviceScaleFactor * 100}%`, () => {
    test.use({ deviceScaleFactor, viewport: { width: 1200, height: 700 } });

    test('cada pixel do jogo ocupa um número inteiro de pixels físicos', async ({ page }) => {
      await openTitle(page);
      const width = await page.locator('canvas').evaluate((el) => el.getBoundingClientRect().width);
      const physicalZoom = (width * deviceScaleFactor) / 480;
      expect(Math.abs(physicalZoom - Math.round(physicalZoom))).toBeLessThan(0.001);
    });
  });
}
