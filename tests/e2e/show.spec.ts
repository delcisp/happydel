import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { DANCE_ROUNDS } from '../../src/data/dance';
import { byKey, dance, finishRound, nextLight, openWorld, readFrame } from './helpers';

interface MapObject {
  readonly name: string;
  readonly x: number;
  readonly y: number;
}

/** O Largo de verdade, com a Del começando no meio do público. */
async function openShow(page: Page): Promise<void> {
  const map = JSON.parse(readFileSync('public/assets/maps/largo.tmj', 'utf8')) as {
    layers: { name: string; objects: MapObject[] }[];
  };
  const points = map.layers.find(({ name }) => name === 'pontos');
  if (points) {
    points.objects = points.objects.map((point) =>
      point.name === 'del_inicio' ? { ...point, x: 568, y: 664 } : point,
    );
  }
  await page.route('**/assets/maps/largo.tmj', (route) => route.fulfill({ json: map }));
  await openWorld(page);
  await expect.poll(() => dance(page)).toMatchObject({ isPrompted: true, isBusy: false });
}

test('quatro sequências no ritmo, e o público conta quatro coisas', async ({ page }) => {
  test.setTimeout(90_000);
  await openShow(page);
  const start = (await readFrame(page)).player;
  await page.keyboard.press('e');
  for (const round of DANCE_ROUNDS.keys()) {
    await expect.poll(() => dance(page)).toMatchObject({ isBusy: true, round, hits: 0 });
    await finishRound(page, byKey(page));
    // O aperto que ainda era da dança não passa a fala.
    await page.waitForTimeout(500);
    await page.keyboard.press('e');
  }
  await expect.poll(() => dance(page)).toMatchObject({ isBusy: false, round: 0 });
  expect((await readFrame(page)).player).toMatchObject({ x: start.x, y: start.y });
  await page.keyboard.down('ArrowDown');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
  await page.keyboard.up('ArrowDown');
});

test('sair no meio guarda as sequências feitas, e errar não encerra', async ({ page }) => {
  await openShow(page);
  await page.keyboard.press('e');
  await byKey(page)((await nextLight(page)) === 'left' ? 'right' : 'left');
  await expect.poll(async () => (await dance(page))?.light?.progress).toBeLessThan(0.9);
  expect(await dance(page)).toMatchObject({ isBusy: true, hits: 0 });
  await finishRound(page, byKey(page));
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  await expect.poll(() => dance(page)).toMatchObject({ round: 1 });
  await page.keyboard.press('Escape');
  await expect.poll(() => dance(page)).toMatchObject({ isBusy: false });
  await page.keyboard.press('e');
  await expect.poll(() => dance(page)).toMatchObject({ isBusy: true, round: 1 });
});

test('sair durante a fala guarda a sequência feita', async ({ page }) => {
  await openShow(page);
  await page.keyboard.press('e');
  await finishRound(page, byKey(page));
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await expect.poll(() => dance(page)).toMatchObject({ isBusy: false, round: 1 });
});

test('sem som no aparelho, dá para dançar pelo relógio do jogo', async ({ page }) => {
  // O navegador nunca liga o som: o contexto fica suspenso.
  await page.addInitScript(() => {
    AudioContext.prototype.resume = () => new Promise(() => undefined);
    const { get } = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'state') ?? {};
    Object.defineProperty(BaseAudioContext.prototype, 'state', {
      get(this: BaseAudioContext) {
        void (this as AudioContext).suspend?.();
        return get?.call(this) === 'closed' ? 'closed' : 'suspended';
      },
    });
  });
  await openShow(page);
  expect(await page.evaluate(() => window.__HAPPYDEL__?.sound?.contextState)).toBe('suspended');
  await page.keyboard.press('e');
  await finishRound(page, byKey(page));
});

test('E logo depois do último acerto não perde a sequência', async ({ page }) => {
  await openShow(page);
  await page.keyboard.press('e');
  await finishRound(page, async (side) => {
    await byKey(page)(side);
    if ((await dance(page))?.light === null) {
      await page.keyboard.press('e');
    }
  });
  expect(await dance(page)).toMatchObject({ isBusy: true, round: 0 });
});

test.describe('no toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('o polegar em qualquer ponto do lado da luz vale, e o botão E sai', async ({ page }) => {
    await openShow(page);
    // A tela inicial foi passada com o teclado: o primeiro toque traz os botões.
    await page.touchscreen.tap(600, 60);
    await page.locator('.interagir').tap();
    await expect.poll(() => dance(page)).toMatchObject({ isBusy: true });
    await expect(page.locator('.postal')).toBeHidden();
    await finishRound(page, (side) => page.touchscreen.tap(side === 'left' ? 12 : 785, 320));
    await page.waitForTimeout(500);
    await page.touchscreen.tap(422, 340);
    await expect.poll(() => dance(page)).toMatchObject({ round: 1 });
    await page.locator('.interagir').tap();
    await expect.poll(() => dance(page)).toMatchObject({ isBusy: false });
  });
});
