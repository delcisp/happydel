import { expect, test, type Page } from '@playwright/test';
import type { Rect } from '../../src/systems/collision';
import { openWorld, readFrame, recordFrames } from './helpers';

interface TiledMap {
  readonly layers: readonly {
    readonly name: string;
    readonly objects?: readonly (Rect & { readonly name: string })[];
  }[];
}

/** Lê do mapa publicado, para o teste acompanhar as mudanças da planta. */
async function readLargo(page: Page): Promise<{ start: Rect; obstacles: readonly Rect[] }> {
  const map = (await (await page.request.get('/assets/maps/largo.tmj')).json()) as TiledMap;
  const objects = (layer: string) => map.layers.find(({ name }) => name === layer)?.objects ?? [];
  const start = objects('pontos').find(({ name }) => name === 'del_inicio');
  if (!start) {
    throw new Error('O mapa não tem del_inicio.');
  }
  return { start, obstacles: objects('colisao') };
}

test('no Largo, a Del nasce em del_inicio e anda sem entrar em obstáculo', async ({ page }) => {
  const { start, obstacles } = await readLargo(page);
  expect(obstacles.length).toBeGreaterThan(0);

  await openWorld(page);
  expect((await readFrame(page)).player).toMatchObject({ x: start.x, y: start.y });

  let walked = 0;
  for (const key of ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp']) {
    await page.keyboard.down(key);
    const frames = await recordFrames(page, 4000);
    await page.keyboard.up(key);
    const from = frames[0]?.player ?? start;
    const to = frames.at(-1)?.player ?? start;
    walked += Math.abs(to.x - from.x) + Math.abs(to.y - from.y);

    // Corpo de 12 x 8 acima dos pés; a posição lida é arredondada, daí a folga de 1 px.
    const inside = frames.filter(({ player: { x, y } }) =>
      obstacles.some(
        (rect) =>
          x + 5 > rect.x &&
          x - 5 < rect.x + rect.width &&
          y - 1 > rect.y &&
          y - 7 < rect.y + rect.height,
      ),
    );
    expect(inside, key).toEqual([]);
  }
  expect(walked).toBeGreaterThan(100);
});
