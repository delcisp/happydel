import { expect, test, type Page } from '@playwright/test';
import { activeScenes, readFrame } from './helpers';
import { serveTestMap, TEST_MAP } from './testMap';

test.use({ viewport: { width: 844, height: 340 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });

const pad = (page: Page) => page.locator('#toque .direcional');

async function openByTouch(page: Page): Promise<void> {
  await page.goto('/?debug=sem-abertura');
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('canvas sem tamanho');
  }
  await page.touchscreen.tap(box.x + box.width / 2, box.y + (156 * box.height) / 270);
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
}

type TouchType = 'touchStart' | 'touchMove' | 'touchEnd';

/** Dedo de verdade, pelo protocolo do navegador: sem ponto, ele solta. */
async function createFinger(page: Page) {
  const session = await page.context().newCDPSession(page);
  return (type: TouchType, ...touchPoints: { x: number; y: number; id?: number }[]) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints });
}

test('no celular, joga só com toque: Jogar, andar, virar sem soltar e parar', async ({ page }) => {
  await serveTestMap(page);
  await openByTouch(page);
  await expect(pad(page)).toBeVisible();
  const box = await pad(page).boundingBox();
  if (!box) {
    throw new Error('sem direcional');
  }
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  const finger = await createFinger(page);
  await finger('touchStart', { x: middle.x - box.width / 3, y: middle.y });
  await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(TEST_MAP.start.x - 20);
  await finger('touchMove', { x: middle.x, y: middle.y + box.height / 3 });
  await expect.poll(async () => (await readFrame(page)).player.y).toBeGreaterThan(TEST_MAP.start.y + 10);
  expect((await readFrame(page)).player.direction).toBe('down');
  await finger('touchEnd');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(false);
});

test('E abre a conversa, os botões somem e um toque na caixa fecha', async ({ page }) => {
  const { x, y } = TEST_MAP.start;
  await serveTestMap(page, [], undefined, { wesley: { x, y: y + 40 } });
  await openByTouch(page);
  const talking = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id ?? null);
  await page.getByRole('button', { name: 'Interagir' }).tap();
  await expect.poll(talking).toBe('wesley');
  await expect(page.locator('#toque')).toBeHidden();

  const canvas = await page.locator('canvas').boundingBox();
  if (!canvas) {
    throw new Error('canvas sem tamanho');
  }
  await page.waitForTimeout(300);
  await page.touchscreen.tap(canvas.x + canvas.width / 2, canvas.y + canvas.height * 0.85);
  await expect.poll(talking).toBeNull();
  await expect(pad(page)).toBeVisible();
});

test('um toque na caixa passa só uma fala do Marcos', async ({ page }) => {
  const { x, y } = TEST_MAP.start;
  await serveTestMap(page, [], undefined, { marcos: { x, y: y + 40 } });
  await openByTouch(page);
  const spoken = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.page ?? null);
  await page.getByRole('button', { name: 'Interagir' }).tap();
  await expect.poll(spoken).toBe(0);
  const canvas = await page.locator('canvas').boundingBox();
  if (!canvas) {
    throw new Error('canvas sem tamanho');
  }
  for (const expected of [1, 2]) {
    await page.waitForTimeout(300);
    await page.touchscreen.tap(canvas.x + canvas.width / 2, canvas.y + canvas.height * 0.85);
    await page.waitForTimeout(300);
    expect(await spoken()).toBe(expected);
  }
});

test('em celular 16:9, com o E por cima do canvas, a conversa continua aberta ao soltar', async ({
  page,
}) => {
  const { x, y } = TEST_MAP.start;
  await page.setViewportSize({ width: 667, height: 375 });
  await serveTestMap(page, [], undefined, { wesley: { x, y: y + 40 } });
  await openByTouch(page);
  const button = await page.getByRole('button', { name: 'Interagir' }).boundingBox();
  if (!button) {
    throw new Error('sem botão E');
  }
  // O dedo fica no botão até ele sumir, como numa mão de verdade.
  const finger = await createFinger(page);
  await finger('touchStart', { x: button.x + button.width / 2, y: button.y + button.height / 2 });
  const talking = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.id ?? null);
  await expect.poll(talking).toBe('wesley');
  await expect(page.locator('#toque')).toBeHidden();
  await finger('touchEnd');
  await page.waitForTimeout(500);
  expect(await talking()).toBe('wesley');
});

test('o botão de som desliga e liga', async ({ page }) => {
  await openByTouch(page);
  const isMuted = () => page.evaluate(() => window.__HAPPYDEL__?.sound?.isMuted);
  const button = page.getByRole('button', { name: 'Ligar ou desligar o som' });
  await button.tap();
  await expect.poll(isMuted).toBe(true);
  await button.tap();
  await expect.poll(isMuted).toBe(false);
});

test('com o celular em pé, pede para virar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/');
  await expect(page.getByText('Vire o celular de lado para jogar.')).toBeVisible();
  await page.setViewportSize({ width: 844, height: 340 });
  await expect(page.getByText('Vire o celular de lado para jogar.')).toBeHidden();
});

test('o toque no aviso de virar o celular não passa a fala escondida', async ({ page }) => {
  const { x, y } = TEST_MAP.start;
  await serveTestMap(page, [], undefined, { marcos: { x, y: y + 40 } });
  await openByTouch(page);
  const spoken = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.page ?? null);
  await page.getByRole('button', { name: 'Interagir' }).tap();
  await expect.poll(spoken).toBe(0);
  await page.setViewportSize({ width: 390, height: 700 });
  await expect(page.locator('#vire')).toBeVisible();
  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('canvas sem tamanho');
  }
  await page.waitForTimeout(300);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height * 0.85);
  await page.waitForTimeout(300);
  expect(await spoken()).toBe(0);
});

/** Imita o iPhone: só deixa ligar o som ao soltar o dedo, e recusa qualquer outra tentativa. */
async function actLikeIPhone(page: Page, isEmbedded = false): Promise<void> {
  await page.addInitScript((ignoresRequest) => {
    // Dentro de outra página, o Safari ignora o pedido do modo de mídia, sem erro.
    const session = ignoresRequest
      ? { get type() { return 'auto'; }, set type(_) {} }
      : { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', { value: session });
    const { play } = HTMLMediaElement.prototype;
    HTMLMediaElement.prototype.play = function () {
      Object.assign(window, { silence: this });
      return play.call(this);
    };
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      private isAllowed = false;
      constructor() {
        super();
        void super.suspend();
      }
      override get state(): AudioContextState {
        return this.isAllowed ? super.state : 'suspended';
      }
      override resume(): Promise<void> {
        if (window.event?.type !== 'touchend' && !this.isAllowed) {
          return Promise.reject(new DOMException('sem gesto', 'NotAllowedError'));
        }
        this.isAllowed = true;
        return super.resume();
      }
    };
  }, isEmbedded);
}

test('no iPhone, o som liga ao soltar o dedo e toca até no modo silencioso', async ({ page }) => {
  await actLikeIPhone(page);
  await openByTouch(page);
  const state = () => page.evaluate(() => window.__HAPPYDEL__?.sound?.contextState ?? null);
  await expect.poll(state).toBe('running');
  expect(
    await page.evaluate(() => (navigator as { audioSession?: { type: string } }).audioSession?.type),
  ).toBe('playback');
  expect(await page.evaluate(() => 'silence' in window), 'sem o arquivo de silêncio').toBe(false);
});

test('no iPhone, com o jogo dentro de outra página, um silêncio em repetição segura o som', async ({
  page,
}) => {
  await actLikeIPhone(page, true);
  await openByTouch(page);
  const silence = () =>
    page.evaluate(() => {
      const { silence: audio } = window as { silence?: HTMLAudioElement };
      return audio ? { isPlaying: !audio.paused && audio.currentTime > 0, loop: audio.loop } : null;
    });
  await expect.poll(silence).toEqual({ isPlaying: true, loop: true });
});

test('depois de perder o foco, um toque devolve o som', async ({ page }) => {
  await openByTouch(page);
  const state = () => page.evaluate(() => window.__HAPPYDEL__?.sound?.contextState ?? null);
  await expect.poll(state).toBe('running');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(state).toBe('suspended');
  await page.touchscreen.tap(600, 100);
  await expect.poll(state).toBe('running');
});

/** Uma captura de tela ou um gesto do sistema pode engolir o fim do toque. Chamar antes de abrir o jogo. */
async function allowSwallow(page: Page): Promise<(value: 'sim' | 'nao') => Promise<void>> {
  await page.addInitScript(() => {
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'touchend', 'touchcancel']) {
      window.addEventListener(
        type,
        (event) => {
          if (document.documentElement.dataset['engole'] === 'sim') {
            event.stopImmediatePropagation();
          }
        },
        true,
      );
    }
  });
  return (value) =>
    page.evaluate((next) => {
      document.documentElement.dataset['engole'] = next;
    }, value);
}

for (const [name, order] of [
  ['um toque novo no direcional', 'direcional'],
  ['um toque em outro botão', 'botao'],
] as const) {
  test(`se o celular não avisa que o dedo saiu, ${name} solta a Del`, async ({ page }) => {
    const swallow = await allowSwallow(page);
    await serveTestMap(page);
    await openByTouch(page);
    const box = await pad(page).boundingBox();
    if (!box) {
      throw new Error('sem direcional');
    }
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const finger = await createFinger(page);
    await finger('touchStart', { x: middle.x, y: middle.y + box.height / 3 });
    await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
    await swallow('sim');
    await finger('touchEnd');
    await swallow('nao');
    expect((await readFrame(page)).player.isWalking, 'o jogo não soube que o dedo saiu').toBe(true);

    if (order === 'botao') {
      await page.getByRole('button', { name: 'Ligar ou desligar o som' }).tap();
      await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(false);
      return;
    }
    const { x } = (await readFrame(page)).player;
    await finger('touchStart', { x: middle.x - box.width / 3, y: middle.y });
    await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(x - 20);
    await finger('touchEnd');
    await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(false);
  });
}

test('se o jogo perde o foco com o dedo no direcional, a Del para e o botão apaga', async ({ page }) => {
  await serveTestMap(page);
  await openByTouch(page);
  const box = await pad(page).boundingBox();
  if (!box) {
    throw new Error('sem direcional');
  }
  const finger = await createFinger(page);
  await finger('touchStart', { x: box.x + box.width / 2, y: box.y + box.height * 0.85 });
  await expect(pad(page)).toHaveAttribute('data-lado', 'down');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(pad(page)).toHaveAttribute('data-lado', '');
});

for (const [name, isLost] of [
  ['um dedo que saiu sem aviso', true],
  ['um polegar parado na tela', false],
] as const) {
  test(`${name} não impede de passar as falas`, async ({ page }) => {
    const { x, y } = TEST_MAP.start;
    const swallow = await allowSwallow(page);
    await serveTestMap(page, [], undefined, { marcos: { x, y: y + 40 } });
    await openByTouch(page);
    const spoken = () => page.evaluate(() => window.__HAPPYDEL__?.talk?.conversation?.page ?? null);
    await page.getByRole('button', { name: 'Interagir' }).tap();
    await expect.poll(spoken).toBe(0);
    const canvas = await page.locator('canvas').boundingBox();
    if (!canvas) {
      throw new Error('canvas sem tamanho');
    }
    // Longe da caixa: este dedo não passa fala.
    const resting = { x: canvas.x + canvas.width * 0.2, y: canvas.y + canvas.height * 0.2, id: 1 };
    const box = { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height * 0.85, id: 2 };
    const finger = await createFinger(page);
    // Mais vezes que os dedos que o jogo acompanha.
    for (const expected of [1, 2, 3, 4, 5]) {
      if (isLost || expected === 1) {
        await finger('touchStart', resting);
      }
      if (isLost) {
        await swallow('sim');
        await finger('touchEnd');
        await swallow('nao');
      }
      await page.waitForTimeout(300);
      await finger('touchStart', ...(isLost ? [box] : [resting, box]));
      await page.waitForTimeout(60);
      // Com pontos, o protocolo tira só esses dedos.
      await finger('touchEnd', ...(isLost ? [] : [box]));
      await expect.poll(spoken).toBe(expected);
    }
  });
}

test('uma pinça ao lado do jogo não amplia a página', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await serveTestMap(page);
  await openByTouch(page);
  const finger = await createFinger(page);
  await finger('touchStart', { x: 800, y: 60, id: 1 }, { x: 800, y: 90, id: 2 });
  for (let step = 1; step <= 10; step++) {
    await finger('touchMove', { x: 800, y: 60 - step * 5, id: 1 }, { x: 800, y: 90 + step * 12, id: 2 });
    await page.waitForTimeout(30);
  }
  await finger('touchEnd');
  expect(await page.evaluate(() => window.visualViewport?.scale)).toBe(1);
});

test('no tablet com a tela dividida, joga em pé', async ({ page }) => {
  for (const size of [
    { width: 590, height: 820 },
    { width: 410, height: 1180 },
  ]) {
    await page.setViewportSize(size);
    await openByTouch(page);
    await expect(page.locator('#vire')).toBeHidden();
    await expect(pad(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Interagir' })).toBeInViewport({ ratio: 1 });
  }
});

test('um segundo dedo no direcional manda enquanto está lá, e o primeiro continua depois', async ({ page }) => {
  await serveTestMap(page);
  await openByTouch(page);
  const box = await pad(page).boundingBox();
  if (!box) {
    throw new Error('sem direcional');
  }
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const first = { x: middle.x, y: middle.y + box.height / 3, id: 1 };
  const second = { x: middle.x - box.width / 3, y: middle.y, id: 2 };
  const finger = await createFinger(page);
  await finger('touchStart', first);
  await expect(pad(page)).toHaveAttribute('data-lado', 'down');
  await finger('touchStart', first, second);
  await expect(pad(page)).toHaveAttribute('data-lado', 'left');
  await finger('touchEnd', second);
  await expect(pad(page)).toHaveAttribute('data-lado', 'down');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
  await finger('touchEnd');
  await expect(pad(page)).toHaveAttribute('data-lado', '');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(false);
});
