import { expect, test, type Page } from '@playwright/test';
import type { Point } from '../../src/systems/collision';
import type { DebugTalk } from '../../src/types/debug';
import { openWorld, readFrame, recordFrames } from './helpers';
import { serveTestMap, TEST_MAP, TEST_VISTA } from './testMap';

const { start } = TEST_MAP;
/** À direita da Del, já ao alcance. */
const BESIDE: Point = { x: start.x + 40, y: start.y };

async function openWith(page: Page, npcs: Readonly<Record<string, Point>>): Promise<void> {
  await serveTestMap(page, [], undefined, npcs);
  await openWorld(page);
}

async function readTalk(page: Page): Promise<DebugTalk> {
  const talk = await page.evaluate(() => window.__HAPPYDEL__?.talk);
  if (!talk) {
    throw new Error('A WorldScene não está ativa.');
  }
  return talk;
}

async function expectConversation(page: Page, expected: DebugTalk['conversation']): Promise<void> {
  await expect.poll(async () => (await readTalk(page)).conversation).toEqual(expected);
}

test('E abre a conversa, a Del vira para o NPC e fica parada até fechar', async ({ page }) => {
  await openWith(page, { wesley: BESIDE });
  await expect.poll(async () => (await readTalk(page)).prompted).toBe('wesley');
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
  }
  await expectConversation(page, null);

  await page.keyboard.press('e');
  await expectConversation(page, { id: 'wesley', page: 0, selected: 0 });
  expect((await readTalk(page)).prompted, 'sem indicador durante a conversa').toBeNull();

  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(400);
  expect((await readFrame(page)).player).toEqual({ ...start, direction: 'right', isWalking: false });
  await page.keyboard.up('ArrowLeft');

  await page.keyboard.press('Escape');
  await expectConversation(page, null);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(start.x - 20);
  await page.keyboard.up('ArrowLeft');
});

test('a tecla que fecha não reabre, nem segurada', async ({ page }) => {
  await openWith(page, { wesley: BESIDE });
  await page.keyboard.press('e');
  await expectConversation(page, { id: 'wesley', page: 0, selected: 0 });

  await page.keyboard.down('e');
  await expectConversation(page, null);
  for (let repeat = 0; repeat < 5; repeat++) {
    // Sem soltar antes, o Playwright manda a repetição do teclado.
    await page.keyboard.down('e');
    await page.waitForTimeout(50);
    expect((await readTalk(page)).conversation).toBeNull();
  }
  await page.keyboard.up('e');

  await page.keyboard.press('e');
  await expectConversation(page, { id: 'wesley', page: 0, selected: 0 });
});

test('Marcos conta a história fala por fala; Esc sai no meio', async ({ page }) => {
  await openWith(page, { marcos: BESIDE });
  for (let spoken = 0; spoken < 8; spoken++) {
    await page.keyboard.press('e');
    await expectConversation(page, { id: 'marcos', page: spoken, selected: 0 });
  }
  await page.keyboard.press('e');
  await expectConversation(page, null);

  await page.keyboard.press('e');
  await page.keyboard.press('e');
  await expectConversation(page, { id: 'marcos', page: 1, selected: 0 });
  await page.keyboard.press('Escape');
  await expectConversation(page, null);
});

test('as duas escolhas da Caipirinha da Momo fecham a conversa', async ({ page }) => {
  await openWith(page, { vendedora_momo: BESIDE });
  const id = 'vendedora_momo';

  await page.keyboard.press('e');
  await expectConversation(page, { id, page: 0, selected: 0 });
  await page.keyboard.press('Enter');
  await expectConversation(page, null);

  await page.keyboard.press('e');
  await page.keyboard.press('ArrowRight');
  await expectConversation(page, { id, page: 0, selected: 1 });
  await page.keyboard.press('a');
  await expectConversation(page, { id, page: 0, selected: 0 });
  await page.keyboard.press('d');
  await expectConversation(page, { id, page: 0, selected: 1 });
  await page.keyboard.press('Space');
  await expectConversation(page, null);
});

test('clicar em uma escolha fecha; clicar fora dela, não', async ({ page }) => {
  await openWith(page, { vendedora_momo: BESIDE });
  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('canvas sem tamanho');
  }
  const click = (x: number, y: number): Promise<void> =>
    page.mouse.click(box.x + (x * box.width) / 480, box.y + (y * box.height) / 270);

  for (const x of [130, 330]) {
    await page.keyboard.press('e');
    await expectConversation(page, { id: 'vendedora_momo', page: 0, selected: 0 });
    await click(240, 100);
    await page.waitForTimeout(100);
    // Só o botão esquerdo escolhe.
    await page.mouse.click(box.x + (x * box.width) / 480, box.y + (246 * box.height) / 270, { button: 'right' });
    await page.waitForTimeout(100);
    expect((await readTalk(page)).conversation).not.toBeNull();
    await click(x, 246);
    await expectConversation(page, null);
  }
});

test('NPC sem fala não tem indicador, não abre conversa e barra o caminho', async ({ page }) => {
  await openWith(page, { luiz_felipe: BESIDE });
  await page.keyboard.press('e');
  await page.waitForTimeout(200);
  expect(await readTalk(page)).toMatchObject({ conversation: null, prompted: null });

  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(true);
  await expect.poll(async () => (await readFrame(page)).player.isWalking).toBe(false);
  await page.keyboard.up('ArrowRight');
  // Dois corpos de 12 px encostados.
  expect((await readFrame(page)).player.x).toBe(BESIDE.x - 12);
});

test('os amigos dizem "Oi!" juntos, sem travar a Del, e param sozinhos', async ({ page }) => {
  const friends = ['maria_gabriela', 'beatriz_lorena', 'isabele', 'wesley'];
  await openWith(
    page,
    Object.fromEntries(friends.map((id, i) => [id, { x: start.x + 140 + i * 24, y: start.y - 40 }])),
  );
  expect((await readTalk(page)).greeters).toEqual([]);

  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await readTalk(page)).greeters).toEqual(friends);
  expect((await readFrame(page)).player.isWalking).toBe(true);
  await page.keyboard.up('ArrowRight');
  await expect.poll(async () => (await readTalk(page)).greeters).toEqual([]);
  await page.waitForTimeout(500);
  expect((await readTalk(page)).greeters, 'não repete enquanto ela fica').toEqual([]);
});

test('na vista, a câmera se aproxima para a conversa e se afasta depois', async ({ page }) => {
  const zone = { ...TEST_VISTA.zone, x: 400 };
  await serveTestMap(page, [], { ...TEST_VISTA, zone }, { wesley: BESIDE });
  await openWorld(page);
  const cameraWidth = async (): Promise<number> => (await readFrame(page)).camera.width;
  expect(await cameraWidth()).toBeGreaterThan(480);

  await page.keyboard.press('e');
  await expect.poll(cameraWidth).toBe(480);
  await page.keyboard.press('e');
  await expect.poll(cameraWidth).toBeGreaterThan(700);
});

test('quem conta uma história mostra a vista, mesmo com a Del fora dela', async ({ page }) => {
  // A zona pega o Marcos, mas não a Del.
  const zone = { ...TEST_VISTA.zone, x: BESIDE.x - 8 };
  await serveTestMap(page, [], { ...TEST_VISTA, zone }, { marcos: BESIDE });
  await openWorld(page);
  const cameraWidth = async (): Promise<number> => (await readFrame(page)).camera.width;
  await page.keyboard.press('e');
  await expectConversation(page, { id: 'marcos', page: 0, selected: 0 });
  expect(await cameraWidth()).toBe(480);
  await page.keyboard.press('e');
  await expect.poll(cameraWidth).toBeGreaterThan(700);
  await page.keyboard.press('Escape');
  // A saída da vista tem folga: a câmera volta quando a Del se afasta.
  await page.keyboard.down('ArrowLeft');
  await expect.poll(cameraWidth).toBe(480);
  await page.keyboard.up('ArrowLeft');
});

test('a história mostra o quadro inteiro mesmo com a Del embaixo dele, sem salto na câmera', async ({
  page,
}) => {
  // O Marcos fica bem embaixo do quadro: com a Del na tela, o alto dele ficaria de fora.
  const low = {
    zone: { x: start.x - 100, y: 440, width: 200, height: 100 },
    subject: { x: 288, y: 60, width: 384, height: 336 },
  };
  await serveTestMap(page, [], low, { marcos: { x: start.x, y: 520 } }, [], {}, 'teatro');
  await openWorld(page);
  await page.keyboard.down('ArrowDown');
  await expect
    .poll(() => page.evaluate(() => window.__HAPPYDEL__?.talk?.prompted))
    .toBe('marcos');
  await page.keyboard.up('ArrowDown');
  await page.keyboard.press('e');
  await page.keyboard.press('e');
  await expect
    .poll(async () => (await readFrame(page)).camera.y)
    .toBeLessThanOrEqual(low.subject.y);

  const recording = recordFrames(page, 2000);
  await page.keyboard.press('Escape');
  const frames = await recording;
  frames.forEach(({ camera, time }, i) => {
    const before = frames[i - 1];
    if (before) {
      expect(Math.abs(camera.y - before.camera.y)).toBeLessThan(0.8 * (time - before.time) + 8);
    }
  });
  const last = frames.at(-1);
  expect((last?.camera.y ?? 0) + (last?.camera.height ?? 0)).toBeGreaterThan(last?.player.y ?? 0);
});
