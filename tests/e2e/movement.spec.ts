import { expect, test, type Page } from '@playwright/test';
import { openWorld, readFrame, recordFrames } from './helpers';
import { serveTestMap, TEST_MAP } from './testMap';

// Mapa de teste de 960 x 544 e tela de 480 x 270; os limites valem para os pés da Del.
const PLAYER_LIMITS = { minX: 14, maxX: 946, minY: 48, maxY: 542 };
const CAMERA_LIMITS = { minX: 0, maxX: 480, minY: 0, maxY: 274 };

const KEYS = [
  { key: 'ArrowLeft', x: -1, y: 0, direction: 'left' },
  { key: 'KeyA', x: -1, y: 0, direction: 'left' },
  { key: 'ArrowRight', x: 1, y: 0, direction: 'right' },
  { key: 'KeyD', x: 1, y: 0, direction: 'right' },
  { key: 'ArrowUp', x: 0, y: -1, direction: 'up' },
  { key: 'KeyW', x: 0, y: -1, direction: 'up' },
  { key: 'ArrowDown', x: 0, y: 1, direction: 'down' },
  { key: 'KeyS', x: 0, y: 1, direction: 'down' },
];

test.beforeEach(async ({ page }) => {
  await serveTestMap(page);
  await openWorld(page);
});

async function expectStill(page: Page): Promise<void> {
  const frames = await recordFrames(page, 400);
  expect(new Set(frames.map(({ player }) => `${player.x},${player.y}`)).size).toBe(1);
  expect(frames.at(-1)?.player.isWalking).toBe(false);
}

test('cada seta e cada tecla WASD anda só no seu eixo e para ao soltar', async ({ page }) => {
  for (const { key, x, y, direction } of KEYS) {
    await test.step(key, async () => {
      const { player: before } = await readFrame(page);
      await page.keyboard.down(key);
      await page.waitForTimeout(300);
      expect((await readFrame(page)).player).toMatchObject({ direction, isWalking: true });
      await page.keyboard.up(key);
      const { player: after } = await readFrame(page);

      expect(Math.sign(after.x - before.x), `${key} no eixo x`).toBe(x);
      expect(Math.sign(after.y - before.y), `${key} no eixo y`).toBe(y);
      await expectStill(page);
      expect((await readFrame(page)).player).toMatchObject({ direction, isWalking: false });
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

      const axes = frames.slice(1).flatMap(({ player }, index) => {
        const previous = frames[index]?.player ?? player;
        const movedX = player.x !== previous.x;
        const movedY = player.y !== previous.y;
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

test('a câmera acompanha a Del, que fica no centro da tela', async ({ page }) => {
  for (const key of ['ArrowRight', 'ArrowDown']) {
    const start = await readFrame(page);
    const recording = recordFrames(page, 600);
    await page.keyboard.down(key);
    const frames = await recording;
    await page.keyboard.up(key);

    const last = frames.at(-1) ?? start;
    expect(last.camera).not.toEqual(start.camera);
    for (const { player, camera } of frames) {
      // Exato em todo quadro: qualquer diferença apareceria como tremor.
      expect(player.x - camera.x).toBe(240);
      // O centro é o meio do corpo, 23 px acima dos pés.
      expect(player.y - camera.y).toBe(135 + 23);
    }
  }
});

test('as quatro bordas param a Del e a câmera', async ({ page }) => {
  const edges = [
    { key: 'ArrowLeft', axis: 'x', player: PLAYER_LIMITS.minX, camera: CAMERA_LIMITS.minX },
    { key: 'ArrowUp', axis: 'y', player: PLAYER_LIMITS.minY, camera: CAMERA_LIMITS.minY },
    { key: 'ArrowRight', axis: 'x', player: PLAYER_LIMITS.maxX, camera: CAMERA_LIMITS.maxX },
    { key: 'ArrowDown', axis: 'y', player: PLAYER_LIMITS.maxY, camera: CAMERA_LIMITS.maxY },
  ] as const;

  for (const { key, axis, player, camera } of edges) {
    await test.step(key, async () => {
      await page.keyboard.down(key);
      await expect
        .poll(async () => (await readFrame(page)).player[axis], { timeout: 25_000 })
        .toBe(player);
      // Continua empurrando contra a borda.
      const frames = await recordFrames(page, 400);
      await page.keyboard.up(key);
      expect(new Set(frames.map((frame) => frame.player[axis]))).toEqual(new Set([player]));
      expect(new Set(frames.map((frame) => frame.camera[axis]))).toEqual(new Set([camera]));
    });
  }
});

test('se a janela perde o foco com a tecla apertada, a Del para', async ({ page }) => {
  const start = await readFrame(page);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeGreaterThan(start.player.x);

  // O navegador sem tela não troca de janela de verdade; o evento é o mesmo que ele enviaria.
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForTimeout(100);
  await expectStill(page);

  // De volta ao jogo, o teclado continua funcionando.
  await page.keyboard.up('ArrowRight');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const stopped = await readFrame(page);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(stopped.player.x);
  await page.keyboard.up('ArrowLeft');
});

test('soltar Command para a Del mesmo sem aviso de que a letra foi solta', async ({ page }) => {
  // Imita o macOS, que não envia o keyup da letra enquanto Command está apertado (BUG-04).
  const start = await readFrame(page);
  await page.keyboard.down('Meta');
  await page.keyboard.down('KeyD');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeGreaterThan(start.player.x);
  await page.keyboard.up('Meta');
  await page.waitForTimeout(100);
  await expectStill(page);
});

/** Ocupa o processador por `busyMs` a cada quadro, até o fim do teste. */
async function slowDown(page: Page, busyMs: number): Promise<void> {
  await page.evaluate((duration) => {
    const busyFrame = (): void => {
      const end = performance.now() + duration;
      while (performance.now() < end);
      requestAnimationFrame(busyFrame);
    };
    requestAnimationFrame(busyFrame);
  }, busyMs);
}

test('com poucos quadros por segundo a Del anda na mesma velocidade (BUG-03)', async ({ page }) => {
  await slowDown(page, 120);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
  const frames = await recordFrames(page, 3000);

  const first = frames[0];
  const last = frames.at(-1);
  if (!first || !last) {
    throw new Error('Nenhum quadro registrado.');
  }
  const seconds = (last.time - first.time) / 1000;
  expect((frames.length - 1) / seconds, 'quadros por segundo').toBeLessThan(10);
  const speed = (last.player.x - first.player.x) / seconds;
  expect(speed).toBeGreaterThan(73);
  expect(speed).toBeLessThan(87);
});

test('um travamento longo não faz a Del saltar', async ({ page }) => {
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
  const recording = recordFrames(page, 2000);
  await page.evaluate(() => {
    const end = performance.now() + 1500;
    while (performance.now() < end);
  });
  const frames = await recording;
  const jumps = frames.slice(1).map(({ player }, i) => player.x - (frames[i]?.player.x ?? player.x));
  // 250 ms a 80 px/s dão 20 px, mais 1 do arredondamento.
  expect(Math.max(...jumps)).toBeLessThanOrEqual(21);
});

for (const { name, busyMs } of [
  { name: 'em velocidade normal', busyMs: 0 },
  // Passos de uns 20 px: conferir só a chegada deixaria a Del pular a parede.
  { name: 'em quadro muito lento', busyMs: 260 },
]) {
  test(`a parede fina para a Del ${name}`, async ({ page }) => {
    if (busyMs > 0) {
      await slowDown(page, busyMs);
    }
    // Encostada: a base da parede no topo do corpo de 8 px.
    const stopY = TEST_MAP.wall.y + TEST_MAP.wall.height + 8;
    const recording = recordFrames(page, 4000);
    await page.keyboard.down('ArrowUp');
    const frames = await recording;

    expect(Math.min(...frames.map(({ player }) => player.y))).toBe(stopY);
    const last = frames.slice(-3).map(({ player }) => player);
    for (const player of last) {
      expect(player).toEqual({ x: TEST_MAP.start.x, y: stopY, direction: 'up', isWalking: false });
    }
    await page.keyboard.up('ArrowUp');
  });
}
