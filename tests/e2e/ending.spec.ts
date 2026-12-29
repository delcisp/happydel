import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { STREET_X } from '../../src/config/ending';
import { DANCE_ROUNDS } from '../../src/data/dance';
import { feetBodyAt, type Rect } from '../../src/systems/collision';
import type { DebugCutscene } from '../../src/types/debug';
import {
  activeScenes,
  byKey,
  dance,
  finishPhoto,
  finishRound,
  openWorld,
  readFrame,
  walkUntil,
} from './helpers';

interface MapObject extends Rect {
  readonly name: string;
}
interface LargoMap {
  readonly layers: { readonly name: string; objects: MapObject[] }[];
}

const START = { x: 1822, y: 1580 };
const CAR_STOP = { x: 2082, y: 1584 };
const PHOTO = { x: 1660, y: 1546 };
const MONUMENT = { x: 1296, y: 1632, width: 144, height: 144 };

const readMap = (): LargoMap =>
  JSON.parse(readFileSync('public/assets/maps/largo.tmj', 'utf8')) as LargoMap;

function findPoint({ layers }: LargoMap, wanted: string): MapObject {
  const point = layers.flatMap(({ objects }) => objects ?? []).find(({ name }) => name === wanted);
  if (!point) {
    throw new Error(`Falta o ponto ${wanted} no mapa.`);
  }
  return point;
}

/** O Largo de verdade, com os lugares das missões ao lado de onde a Del começa. */
async function serveNearMissions(page: Page): Promise<void> {
  const near: Readonly<Record<string, { x: number; y: number }>> = {
    telescopio: { x: START.x + 30, y: START.y },
    npc_marcos: { x: START.x, y: START.y + 60 },
    publico: { x: START.x - 60, y: START.y },
    npc_isabele: { x: START.x - 126, y: START.y },
    foto: PHOTO,
    foto_camera: { x: PHOTO.x, y: PHOTO.y + 64 },
  };
  const map = readMap();
  const points = map.layers.find(({ name }) => name === 'pontos');
  if (points) {
    points.objects = points.objects.map((point) => ({ ...point, ...near[point.name] }));
  }
  // Quem tira a foto fica à mesma distância dela que no mapa.
  const real = findPoint(readMap(), 'foto');
  const extras = map.layers.find(({ name }) => name === 'figurantes');
  if (extras) {
    extras.objects = extras.objects.map((extra) =>
      Math.abs(extra.x - 1276) < 20 && extra.y === 1928
        ? { ...extra, x: extra.x - real.x + PHOTO.x, y: extra.y - real.y + PHOTO.y }
        : extra,
    );
  }
  // Sem uma bola de pedra e o poste: se a tecla demorar a soltar, a Del ainda acha a passagem.
  const collision = map.layers.find(({ name }) => name === 'colisao');
  if (collision) {
    collision.objects = collision.objects.filter(({ x, y }) => !(x === 1952 && y === 1536) && !(x === 1840 && y === 1552));
  }
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
}

const mission = (page: Page) => page.evaluate(() => window.__HAPPYDEL__?.mission);

async function finishMissions(page: Page): Promise<void> {
  await expect.poll(() => mission(page)).toMatchObject({ hint: 'Olhe o Teatro pelo telescópio' });
  await page.keyboard.press('e');
  await expect.poll(() => page.evaluate(() => window.__HAPPYDEL__?.telescope?.progress)).toBe(1);
  await page.keyboard.press('e');
  await expect.poll(() => page.evaluate(() => window.__HAPPYDEL__?.telescope?.progress)).toBe(0);
  await walkUntil(page, 'ArrowDown', async () => (await readFrame(page)).player.y > START.y + 25);
  for (let spoken = 0; spoken < 7; spoken++) {
    await page.keyboard.press('e');
    await expect
      .poll(() => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.page))
      .toBe(spoken);
  }
  await page.keyboard.press('e');
  await expect.poll(() => mission(page)).toMatchObject({ completed: 'O Teatro Amazonas' });
  await walkUntil(page, 'ArrowUp', async () => (await readFrame(page)).player.y <= START.y);
  await walkUntil(page, 'ArrowLeft', async () => (await dance(page))?.isPrompted ?? false);
  await page.keyboard.press('e');
  for (const round of DANCE_ROUNDS.keys()) {
    await expect.poll(() => dance(page)).toMatchObject({ round, hits: 0 });
    await finishRound(page, byKey(page));
    await page.waitForTimeout(500);
    await page.keyboard.press('e');
  }
  await expect.poll(() => mission(page)).toMatchObject({ completed: 'O show no Largo' });
  await walkUntil(page, 'ArrowLeft', () =>
    page.evaluate(() => window.__HAPPYDEL__?.talk?.prompted === 'isabele'),
  );
  await finishPhoto(page);
  await walkUntil(page, 'ArrowUp', async () => (await readFrame(page)).player.y <= START.y);
}

interface Sample extends DebugCutscene {
  readonly time: number;
}

/** Grava o final a cada quadro, até a tela inicial voltar. */
async function recordEnding(page: Page): Promise<Sample[]> {
  return page.evaluate(
    () =>
      new Promise<Sample[]>((resolve) => {
        const samples: Sample[] = [];
        const tick = (): void => {
          const { ending, activeScenes: scenes } = window.__HAPPYDEL__ ?? {};
          if (ending) {
            samples.push({ time: performance.now(), ...ending });
          }
          if (samples.length > 0 && scenes?.includes('TitleScene')) {
            resolve(samples);
          } else {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      }),
  );
}

test('antes da última missão, pisar na rua não acaba o jogo', async ({ page }) => {
  await openWorld(page);
  await walkUntil(page, 'ArrowRight', async () => (await readFrame(page)).player.x > STREET_X + 30);
  await page.waitForTimeout(600);
  expect(await activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
});

test('no fim ela entra no carro e vai embora, e dá para jogar de novo', async ({ page }) => {
  test.setTimeout(270_000);
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await serveNearMissions(page);
  await openWorld(page);

  for (const round of [1, 2]) {
    await test.step(`volta ${round}`, async () => {
      await finishMissions(page);
      await expect
        .poll(() => mission(page))
        .toEqual({ hint: 'Volte para a Rua 10 de Julho', completed: null });
      const recording = recordEnding(page);
      await walkUntil(page, 'ArrowRight', async () =>
        (await activeScenes(page)).includes('EndingScene'),
      );
      // Nenhuma tecla muda a cena.
      for (const key of ['e', 'Enter', 'Escape', 'ArrowLeft', 'p']) {
        await page.keyboard.press(key);
      }
      checkEnding(await recording);

      await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
      await expect
        .poll(() =>
          page.evaluate(() => window.__HAPPYDEL__?.sound?.channels.some(({ isPlaying }) => isPlaying)),
        )
        .toBe(false);
      await page.keyboard.press('Enter');
      await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
      expect((await readFrame(page)).player).toMatchObject(START);
    });
  }
  expect(problems).toEqual([]);
});

function checkEnding(samples: readonly Sample[]): void {
  const boarded = samples.findIndex(({ del }) => del === null);
  expect(boarded).toBeGreaterThan(0);
  expect(samples.slice(boarded).every(({ del }) => del === null), 'não sai mais do carro').toBe(true);

  const ys = samples.map(({ car }) => car.y);
  expect(ys, 'o carro nunca recua').toEqual([...ys].sort((a, b) => a - b));
  expect(samples[boarded]?.car, 'parado quando ela entra').toEqual(CAR_STOP);
  expect(ys.at(-1), 'vai embora').toBeGreaterThanOrEqual(CAR_STOP.y + 600);

  const lines = samples.map(({ line }) => line);
  expect(lines.filter((line, i) => line !== null && line !== lines[i - 1])).toEqual([
    'Se divertiu?',
    'Sim! Mais uma noite para ficar marcada.',
  ]);
  expect(samples.every(({ line, view }) => line === null || view === 'home')).toBe(true);

  const obstacles = readMap().layers.find(({ name }) => name === 'colisao')?.objects ?? [];
  expect(obstacles.length).toBeGreaterThan(0);
  samples.forEach(({ del, camera, time }, i) => {
    if (del) {
      expect(del.x - 14).toBeGreaterThanOrEqual(camera.x);
      expect(del.x + 14).toBeLessThanOrEqual(camera.x + camera.width);
      const feet = feetBodyAt(del);
      const isBlocked = obstacles.some(
        ({ x, y, width, height }) =>
          feet.x < x + width && feet.x + feet.width > x && feet.y < y + height && feet.y + feet.height > y,
      );
      expect(isBlocked, 'não atravessa obstáculo').toBe(false);
    }
    const before = samples[i - 1];
    // Com a cena ilustrada na frente, a câmera do mapa muda de lugar sem ninguém ver.
    if (before && before.view === null) {
      const moved = Math.hypot(camera.x - before.camera.x, camera.y - before.camera.y);
      expect(moved, 'a câmera não salta').toBeLessThan(1.6 * (time - before.time) + 20);
    }
  });

  const last = samples.at(-1);
  expect(last?.camera.x).toBeLessThanOrEqual(MONUMENT.x);
  expect((last?.camera.x ?? 0) + (last?.camera.width ?? 0)).toBeGreaterThanOrEqual(
    MONUMENT.x + MONUMENT.width,
  );
  const duration = (last?.time ?? 0) - (samples[0]?.time ?? 0);
  expect(duration).toBeGreaterThan(19_000);
  expect(duration).toBeLessThan(27_000);
}
