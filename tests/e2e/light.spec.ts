import { expect, test, type Page } from '@playwright/test';
import { openWorld, readFrame } from './helpers';
import { serveTestMap, TEST_MAP } from './testMap';

const DARK = [64, 64, 96];
const LIT = [255, 240, 208];

const channels = (color: number): number[] => [color >> 16, (color >> 8) & 255, color & 255];

async function readLight(page: Page): Promise<number[]> {
  return channels(await page.evaluate(() => window.__HAPPYDEL__?.playerLight ?? 0));
}

/** Troca a luz do mapa por duas metades lisas: `DARK` até `edge` px e `LIT` dali em diante. */
async function serveHalfLight(page: Page, edge: number): Promise<void> {
  await page.goto('/privacidade.html');
  const url = await page.evaluate(
    ({ dark, lit, column }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 120;
      canvas.height = 68;
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Sem canvas 2D.');
      }
      context.fillStyle = `rgb(${dark.join()})`;
      context.fillRect(0, 0, column, 68);
      context.fillStyle = `rgb(${lit.join()})`;
      context.fillRect(column, 0, 120, 68);
      return canvas.toDataURL('image/png');
    },
    { dark: DARK, lit: LIT, column: edge / 8 },
  );
  const body = Buffer.from(url.replace(/^.*,/, ''), 'base64');
  await page.route('**/assets/maps/largo-luz.png', (route) =>
    route.fulfill({ contentType: 'image/png', body }),
  );
}

test('a Del clareia aos poucos ao andar do escuro para a luz', async ({ page }) => {
  const edge = TEST_MAP.start.x + 40;
  await serveTestMap(page);
  await serveHalfLight(page, edge);
  await openWorld(page);
  expect(await readLight(page)).toEqual(DARK);

  const recording = page.evaluate(
    () =>
      new Promise<{ x: number; light: number }[]>((resolve) => {
        const seen: { x: number; light: number }[] = [];
        const start = performance.now();
        const tick = (): void => {
          const { player, playerLight } = window.__HAPPYDEL__ ?? {};
          if (player && typeof playerLight === 'number') {
            seen.push({ x: player.x, light: playerLight });
          }
          if (performance.now() - start < 1500) {
            requestAnimationFrame(tick);
          } else {
            resolve(seen);
          }
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.keyboard.down('ArrowRight');
  const seen = await recording;
  await page.keyboard.up('ArrowRight');

  // A passagem ocupa os 8 px entre os centros dos dois pontos vizinhos.
  for (const { x, light } of seen) {
    const share = Math.min(Math.max((x - (edge - 4)) / 8, 0), 1);
    const expected = DARK.map((dark, i) => Math.round(dark + ((LIT[i] ?? 0) - dark) * share));
    expect(channels(light), `em x = ${x}`).toEqual(expected);
  }
  expect(seen.some(({ x }) => x > edge - 4 && x < edge + 4), 'viu a passagem').toBe(true);
  expect(await readLight(page)).toEqual(LIT);
});

test('no Largo, a Del recebe a luz de onde pisa: clara na poça, escura longe dela', async ({
  page,
}) => {
  await page.goto('/privacidade.html');
  // Pontos livres mais claro e mais escuro da luz publicada, no centro de um quadrado de 8 px.
  const spots = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/assets/maps/largo-luz.png';
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Sem canvas 2D.');
    }
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, image.width, image.height);
    const map = (await (await fetch('/assets/maps/largo.tmj')).json()) as {
      layers: {
        name: string;
        objects: { x: number; y: number; width: number; height: number }[];
      }[];
    };
    const walls = map.layers.find(({ name }) => name === 'colisao')?.objects ?? [];
    const free: { x: number; y: number; color: number[]; sum: number }[] = [];
    // Longe da borda do mapa, onde a Del não chega.
    for (let row = 8; row < image.height - 8; row++) {
      for (let column = 8; column < image.width - 8; column++) {
        const x = column * 8 + 4;
        const y = row * 8 + 4;
        const isBlocked = walls.some(
          (wall) =>
            x + 6 > wall.x && x - 6 < wall.x + wall.width && y > wall.y && y - 8 < wall.y + wall.height,
        );
        if (!isBlocked) {
          const color = [...data.slice((row * image.width + column) * 4).subarray(0, 3)];
          free.push({ x, y, color, sum: color.reduce((sum, value) => sum + value, 0) });
        }
      }
    }
    free.sort((a, b) => a.sum - b.sum);
    return { darkest: free[0], brightest: free.at(-1) };
  });
  const { darkest, brightest } = spots;
  if (!darkest || !brightest) {
    throw new Error('Nenhum ponto livre no mapa.');
  }
  expect(brightest.sum - darkest.sum, 'a luz do mapa varia').toBeGreaterThan(100);

  for (const { x, y, color } of [darkest, brightest]) {
    await page.route('**/assets/maps/largo.tmj', async (route) => {
      const response = await route.fetch();
      const map = (await response.json()) as {
        layers: { objects?: { name: string; x: number; y: number }[] }[];
      };
      const start = map.layers
        .flatMap(({ objects = [] }) => objects)
        .find(({ name }) => name === 'del_inicio');
      Object.assign(start ?? {}, { x, y });
      await route.fulfill({ json: map });
    });
    await openWorld(page);
    expect((await readFrame(page)).player).toMatchObject({ x, y });
    expect(await readLight(page)).toEqual(color);
    await page.unroute('**/assets/maps/largo.tmj');
  }
});
