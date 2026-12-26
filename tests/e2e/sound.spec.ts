import { expect, test, type Page } from '@playwright/test';
import type { DebugSound } from '../../src/types/debug';
import { activeScenes, openTitle, openWorld } from './helpers';

const readSound = (page: Page): Promise<DebugSound | null> =>
  page.evaluate(() => window.__HAPPYDEL__?.sound ?? null);

const volumeOf = async (page: Page, key: string): Promise<number> =>
  (await readSound(page))?.channels.find((channel) => channel.key === key)?.volume ?? 0;

test('a tela inicial é muda e, no Largo, os sons tocam', async ({ page }) => {
  await openTitle(page);
  await expect.poll(async () => (await readSound(page))?.channels.length).toBe(4);
  expect((await readSound(page))?.channels.some(({ isPlaying }) => isPlaying)).toBe(false);

  await page.keyboard.press('Enter');
  await expect
    .poll(async () => (await readSound(page))?.channels.every(({ isPlaying }) => isPlaying))
    .toBe(true);
  await expect.poll(() => volumeOf(page, 'som-palco'), 'o show se ouve de longe').toBeGreaterThan(0.08);
  expect(await volumeOf(page, 'som-palco')).toBeLessThan(0.3);
  expect(await volumeOf(page, 'som-churrasqueira')).toBeLessThan(0.01);
});

test('os passos soam com a Del andando e param com ela; o palco vem do lado certo', async ({ page }) => {
  await openWorld(page);
  await expect
    .poll(async () => (await readSound(page))?.channels.filter(({ isPlaying }) => isPlaying).length)
    .toBe(4);
  const steps = async (): Promise<number> => (await readSound(page))?.played['passos'] ?? 0;
  await page.waitForTimeout(1500);
  expect(await steps()).toBe(0);
  const pans = (await readSound(page))?.channels.map(({ key, pan }) => [key, pan] as const);
  const panOf = new Map(pans);
  expect(panOf.get('som-palco'), 'o palco fica à esquerda de onde ela começa').toBeLessThan(-0.2);
  expect(panOf.get('som-praca')).toBe(0);

  await page.keyboard.down('ArrowDown');
  await expect.poll(steps, { intervals: [20], timeout: 1000 }).toBe(1);
  await expect.poll(steps).toBeGreaterThanOrEqual(4);
  await page.keyboard.up('ArrowDown');
  await page.waitForTimeout(100);
  const walked = await steps();
  await page.waitForTimeout(800);
  expect(await steps()).toBe(walked);
});

test('na pausa do Minueto, o violinista para o arco', async ({ page }) => {
  // Adianta o relógio do som, que é de onde o jogo tira a posição da música.
  await page.addInitScript(() => {
    const clock = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime')?.get;
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', {
      get(this: BaseAudioContext) {
        return Number(clock?.call(this)) + Number(document.documentElement.dataset['skip'] ?? 0);
      },
    });
  });
  await openWorld(page);
  await expect
    .poll(async () =>
      (await readSound(page))?.channels.some(({ key, isPlaying }) => key === 'som-violino' && isPlaying),
    )
    .toBe(true);
  const framesSeen = (): Promise<number[]> =>
    page.evaluate(async () => {
      const seen = new Set<number>();
      for (let i = 0; i < 40; i++) {
        seen.add(window.__HAPPYDEL__?.violinist?.frame ?? -1);
        await new Promise((resolve) => setTimeout(resolve, 45));
      }
      return [...seen].sort();
    });
  expect(await framesSeen()).toEqual([0, 1, 2, 3]);
  await page.evaluate(() => {
    document.documentElement.dataset['skip'] = '54';
  });
  await expect
    .poll(framesSeen, { message: 'parado no primeiro quadro', intervals: [0] })
    .toEqual([0]);
});

test('na abertura, os sons do carro seguem a cena, uma vez cada', async ({ page }) => {
  await openTitle(page, 'debug');
  await expect.poll(async () => (await readSound(page))?.channels.length).toBe(4);
  const recording = page.evaluate(
    () =>
      new Promise<{ key: string; view: string | null; carY: number; hasDel: boolean }[]>((resolve) => {
        const heard: { key: string; view: string | null; carY: number; hasDel: boolean }[] = [];
        const counts: Record<string, number> = {};
        const tick = (): void => {
          const { opening, player, sound } = window.__HAPPYDEL__ ?? {};
          for (const [key, count] of Object.entries(sound?.played ?? {})) {
            if (opening && count !== counts[key]) {
              counts[key] = count;
              heard.push({ key, view: opening.view, carY: opening.car.y, hasDel: opening.del !== null });
            }
          }
          if (player) {
            resolve(heard);
          } else {
            requestAnimationFrame(tick);
          }
        };
        tick();
      }),
  );
  await page.keyboard.press('Enter');
  const heard = await recording;
  const car = heard.filter(({ key }) => key !== 'passos');
  expect(car.map(({ key }) => key)).toEqual([
    'carro-chega',
    'carro-dentro',
    'carro-porta-abre',
    'carro-porta-fecha',
    'carro-sai',
  ]);
  const [arriving, inside, opening, closing, leaving] = car;
  expect(arriving?.view).toBeNull();
  expect(inside?.view, 'um pouco antes de a cena passar para dentro').toBeNull();
  expect(opening).toMatchObject({ view: null, hasDel: false, carY: 1584 });
  expect(closing).toMatchObject({ view: null, hasDel: true, carY: 1584 });
  expect(leaving?.carY).toBeLessThan(1600);
  const steps = heard.filter(({ key }) => key === 'passos');
  expect(steps.length).toBeGreaterThan(8);
  expect(steps.every(({ hasDel }) => hasDel)).toBe(true);
});

test('sem foco, os sons do carro não se acumulam para a volta', async ({ page }) => {
  const played = async (): Promise<string[]> => Object.keys((await readSound(page))?.played ?? {});
  await openTitle(page, 'debug');
  await expect.poll(async () => (await readSound(page))?.channels.length).toBe(4);
  await page.keyboard.press('Enter');
  await expect.poll(played).toEqual(['carro-chega']);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(() => page.evaluate(() => window.__HAPPYDEL__?.opening?.view)).toBe('ride');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.waitForTimeout(500);
  expect(await played()).toEqual(['carro-chega']);
});

test('a tecla M desliga e liga o som, no título e no jogo', async ({ page }) => {
  const isMuted = async (): Promise<boolean | undefined> => (await readSound(page))?.isMuted;
  await openTitle(page);
  await expect.poll(isMuted).toBe(false);
  await page.keyboard.press('m');
  await expect.poll(isMuted).toBe(true);
  await page.keyboard.press('Enter');
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  expect(await isMuted(), 'continua desligado ao entrar no jogo').toBe(true);
  await page.keyboard.press('m');
  await expect.poll(isMuted).toBe(false);
});

test('na abertura, o som chega abafado no carro e mais aberto na janela', async ({ page }) => {
  await openTitle(page, 'debug');
  await page.keyboard.press('Enter');
  const crowd = async (view: string): Promise<{ volume: number; cutoff: number }> => {
    await expect
      .poll(() => page.evaluate(() => window.__HAPPYDEL__?.opening?.view), { timeout: 30_000 })
      .toBe(view);
    await page.waitForTimeout(1500);
    const channel = (await readSound(page))?.channels.find(({ key }) => key === 'som-praca');
    return channel ?? { volume: 0, cutoff: 0 };
  };
  const inside = await crowd('ride');
  const looking = await crowd('window');
  expect(inside.volume).toBeGreaterThan(0);
  expect(looking.volume).toBeGreaterThan(inside.volume);
  expect(looking.cutoff).toBeGreaterThan(inside.cutoff);
});

test('sem os arquivos de som, o jogo funciona mudo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/assets/audio/**', (route) => route.abort());
  await openWorld(page);
  await page.keyboard.press('ArrowDown', { delay: 1000 });
  expect(await readSound(page)).toMatchObject({ channels: [], played: {} });
  expect(await activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  expect(errors).toEqual([]);
});
