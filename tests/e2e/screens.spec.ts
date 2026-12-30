import { expect, test, type Page } from '@playwright/test';
import { activeScenes, countCanvasColors, openWorld, openTitle, readFrame } from './helpers';
import { serveTestMap } from './testMap';

async function expectLoadError(page: Page): Promise<void> {
  await expect(page.getByText('Não foi possível carregar o jogo.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tentar de novo' })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  expect(await activeScenes(page)).toEqual(['PreloadScene']);
}

test('vai do título ao Largo com Enter, sem erros na página', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(message.text());
    }
  });

  await openTitle(page);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);
  expect(await activeScenes(page), 'só o Enter inicia').toEqual(['TitleScene']);

  await openWorld(page);
  await page.waitForTimeout(500);
  expect(problems).toEqual([]);
});

async function clickAt(
  page: Page,
  x: number,
  y: number,
  button: 'left' | 'right' = 'left',
): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  if (!box) {
    throw new Error('canvas sem tamanho');
  }
  await page.mouse.click(box.x + (x * box.width) / 480, box.y + (y * box.height) / 270, { button });
}

test('o botão Jogar inicia com um clique', async ({ page }) => {
  await openTitle(page);
  await clickAt(page, 240, 156);
  await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
});

test('o botão direito não inicia o jogo', async ({ page }) => {
  await openTitle(page);
  await clickAt(page, 240, 156, 'right');
  await page.waitForTimeout(300);
  expect(await activeScenes(page)).toEqual(['TitleScene']);
});

for (const [name, open] of [
  ['clique', (page: Page) => clickAt(page, 240, 181)],
  ['tecla C', (page: Page) => page.keyboard.press('c')],
] as const) {
  test(`Controles abre por ${name} e o Enter fecha antes de iniciar`, async ({ page }) => {
    await openTitle(page);
    const openPanel = async (): Promise<void> => {
      await open(page);
      // O clique segue o que já foi desenhado: espera o painel aparecer.
      await page.waitForTimeout(100);
    };
    await openPanel();
    // O painel cobre o botão Jogar: o clique ali só fecha.
    await clickAt(page, 240, 156);
    await page.waitForTimeout(200);
    expect(await activeScenes(page), 'o clique fechou o painel').toEqual(['TitleScene']);

    await openPanel();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    expect(await activeScenes(page), 'o Enter fechou o painel').toEqual(['TitleScene']);

    await page.keyboard.press('Enter');
    await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
  });
}

test('os nomes dos lugares só aparecem com ?debug=nomes', async ({ page }) => {
  const shootWorld = async (debug: string): Promise<Buffer> => {
    await page.goto(`/?${debug}`);
    await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
    await page.keyboard.press('Enter');
    await expect.poll(() => activeScenes(page)).toEqual(['WorldScene', 'UIScene']);
    await page.waitForTimeout(200);
    const box = await page.locator('canvas').boundingBox();
    if (!box) {
      throw new Error('canvas sem tamanho');
    }
    // Só a metade direita: a Del, no centro, troca de quadro parada e mudaria a captura.
    const x = box.x + box.width * 0.6;
    return page.screenshot({ clip: { ...box, x, width: box.width * 0.4 } });
  };
  // Um nome só, à direita da Del, para a captura não depender do Largo.
  await serveTestMap(page, [{ name: 'Largo', x: 600, y: 250 }]);
  const plain = await shootWorld('debug=sem-abertura');
  expect(plain.equals(await shootWorld('debug=sem-abertura')), 'a captura se repete').toBe(true);
  expect(plain.equals(await shootWorld('debug=nomes'))).toBe(false);
});

test('sem ?debug o gancho de depuração não existe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect.poll(() => countCanvasColors(page), 'título desenhado').toBeGreaterThan(3);
  expect(await page.evaluate(() => '__HAPPYDEL__' in window)).toBe(false);
});

test('arquivo ausente mostra a tela de erro e não abre o título', async ({ page }) => {
  await page.goto('/?debug=asset-error');
  await expectLoadError(page);
});

for (const file of [
  'ui/titulo-fundo.png',
  'maps/largo.tmj',
  'maps/largo-fundo.png',
  'maps/largo-objetos.png',
  'maps/largo-objetos.json',
  'maps/largo-luz.png',
  'sprites/abertura/carro.png',
  'sprites/abertura/farol.png',
  'sprites/abertura/retratos.png',
  'sprites/abertura/cabine-del.png',
  'sprites/abertura/cabine-rosto.png',
  'sprites/abertura/cabine-clarao.png',
  'sprites/abertura/cabine-fora.png',
  'sprites/abertura/cabine-luzes.png',
  'sprites/abertura/janela-camadas.png',
  'sprites/abertura/janela-chao.png',
  'sprites/abertura/janela-carro.png',
  'sprites/abertura/janela-pessoas.png',
  'sprites/npcs/npcs-sheet.png',
  'sprites/banda/banda-sheet.png',
  'sprites/violinista/violinista-sheet.png',
  'sprites/donos/donos-sheet.png',
  'ui/vista-teatro.png',
  'ui/vista-teatro-brilho.png',
]) {
  test(`sem ${file} aparece a tela de erro`, async ({ page }) => {
    // Como o servidor de verdade responde a um arquivo que não existe: 200 com a página.
    await page.route(`**/assets/${file}`, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>HappyDel</title>' }),
    );
    await page.goto('/?debug');
    await expectLoadError(page);
  });
}

test('carregando aparece antes do jogo e some no título', async ({ page }) => {
  let deliver = (): void => undefined;
  const delivered = new Promise<void>((resolve) => (deliver = resolve));
  await page.route('**/assets/ui/titulo-fundo.png', async (route) => {
    await delivered;
    await route.continue();
  });
  await page.goto('/?debug');
  await expect(page.getByText('Carregando...')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tentar de novo' })).toBeHidden();
  deliver();
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
  await expect(page.locator('#aviso')).toBeHidden();
});

test('arquivo que nunca chega: depois de 30 s oferece tentar de novo, e funciona', async ({ page }) => {
  await page.clock.install();
  let isStuck = true;
  await page.route('**/assets/ui/foto-amigos.png', (route) => (isStuck ? undefined : route.continue()));
  await page.goto('/?debug');
  await expect(page.getByText('Carregando...')).toBeVisible();
  await page.clock.fastForward(31_000);
  await expect(page.getByText('Está demorando mais que o normal.')).toBeVisible();
  isStuck = false;
  await page.getByRole('link', { name: 'Tentar de novo' }).click();
  await expect.poll(() => activeScenes(page)).toEqual(['TitleScene']);
});

for (const [name, response] of [
  ['não existe', { status: 404, body: '' }],
  ['vem cortado', { contentType: 'text/javascript', body: 'const jogo = {' }],
] as const) {
  test(`se o arquivo do jogo ${name}, a página avisa`, async ({ page }) => {
    await page.route(/assets\/index-.*\.js$/, (route) => route.fulfill(response));
    await page.goto('/');
    await expect(page.getByText('Não foi possível carregar o jogo.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tentar de novo' })).toBeVisible();
  });
}

test('se o aparelho toma a placa de vídeo, o jogo espera com um aviso e volta', async ({ page }) => {
  await openWorld(page);
  const { x } = (await readFrame(page)).player;
  await page.evaluate(() => {
    const extension = document.querySelector('canvas')?.getContext('webgl')?.getExtension('WEBGL_lose_context');
    Object.assign(window, { giveBack: () => extension?.restoreContext() });
    extension?.loseContext();
  });
  await expect(page.getByText('O jogo parou de aparecer na tela.')).toBeVisible();
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowLeft');
  expect((await readFrame(page)).player.x).toBe(x);
  await page.evaluate(() => (window as unknown as { giveBack: () => void }).giveBack());
  await expect(page.locator('#aviso')).toBeHidden();
  await expect.poll(() => countCanvasColors(page)).toBeGreaterThan(50);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await readFrame(page)).player.x).toBeLessThan(x - 10);
  await page.keyboard.up('ArrowLeft');
});
