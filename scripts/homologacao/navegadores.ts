/**
 * Joga a página montada no Firefox e no WebKitGTK, o motor mais próximo do Safari que roda em Linux.
 * Não usa o Playwright: os navegadores dele não estão na máquina da nuvem. Uso em docs/homologacao.md.
 *
 *   npm run homologacao:navegadores
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { HappyDelDebug } from '../../src/types/debug.ts';

interface Browser {
  readonly name: string;
  readonly driver: string;
  readonly port: number;
  readonly capabilities: Record<string, unknown>;
}

const OUTPUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '.homologacao');
const PAGE = join(OUTPUT, 'pagina');
const SHOTS = join(OUTPUT, 'navegadores');
const PAGE_PORT = 4610;
const JSON_HEADERS = { 'Content-Type': 'application/json' } as const;
const FIREFOX = process.env['FIREFOX_DIR'] ?? '/opt/firefox-hml/bin';

const BROWSERS: readonly Browser[] = [
  {
    name: 'firefox',
    driver: join(FIREFOX, 'geckodriver'),
    port: 4611,
    capabilities: {
      'moz:firefoxOptions': {
        binary: join(FIREFOX, 'firefox'),
        args: ['-headless', '--width=1280', '--height=800'],
      },
    },
  },
  {
    name: 'webkit',
    driver: 'WebKitWebDriver',
    port: 4612,
    capabilities: {
      'webkitgtk:browserOptions': {
        binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser',
        args: ['--automation', '--geometry=1280x800'],
      },
    },
  },
];

const TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

/** Guarda os erros da página desde o começo: nem todo driver entrega o console. */
const ERROR_LOG = `<script>window.__erros=[];addEventListener('error',e=>__erros.push(String(e.message||e.target?.src||e.type)),true);addEventListener('unhandledrejection',e=>__erros.push(String(e.reason)))</script>`;

const server = createServer((request, response) => {
  const path = normalize(new URL(request.url ?? '/', 'http://localhost').pathname);
  const name = path === '/' ? '/index.html' : path;
  try {
    const body = readFileSync(join(PAGE, name));
    response.writeHead(200, { 'Content-Type': TYPES[extname(name)] ?? 'application/octet-stream' });
    response.end(name === '/index.html' ? body.toString('utf8').replace('<head>', `<head>${ERROR_LOG}`) : body);
  } catch {
    response.writeHead(404).end();
  }
});

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

class Session {
  private readonly url: string;

  private constructor(url: string) {
    this.url = url;
  }

  static async open({ port, capabilities }: Browser): Promise<Session> {
    const base = `http://127.0.0.1:${port}/session`;
    for (let attempt = 0; ; attempt++) {
      try {
        const reply = await fetch(base, {
          method: 'POST',
          headers: JSON_HEADERS,
          body: JSON.stringify({ capabilities: { alwaysMatch: capabilities } }),
        });
        const { value } = (await reply.json()) as { value: { sessionId?: string; message?: string } };
        if (!value.sessionId) {
          throw new TypeError(value.message ?? 'o driver não abriu o navegador');
        }
        return new Session(`${base}/${value.sessionId}`);
      } catch (error) {
        // O driver leva um instante para começar a ouvir.
        if (attempt >= 20 || !(error instanceof TypeError && error.message === 'fetch failed')) {
          throw error;
        }
        await sleep(250);
      }
    }
  }

  private async send(method: string, path: string, body?: unknown): Promise<unknown> {
    const reply = await fetch(this.url + path, {
      method,
      ...(body === undefined ? {} : { headers: JSON_HEADERS, body: JSON.stringify(body) }),
    });
    const { value } = (await reply.json()) as { value: unknown };
    if (!reply.ok) {
      throw new Error(`${path}: ${JSON.stringify(value)}`);
    }
    return value;
  }

  goto(url: string): Promise<unknown> {
    return this.send('POST', '/url', { url });
  }

  run(script: string): Promise<unknown> {
    return this.send('POST', '/execute/sync', { script, args: [] });
  }

  async game(): Promise<HappyDelDebug> {
    const text = await this.run('return JSON.stringify(window.__HAPPYDEL__ ?? null)');
    const game = JSON.parse(String(text)) as HappyDelDebug | null;
    if (!game) {
      throw new Error('o jogo não abriu');
    }
    return game;
  }

  key(type: 'keyDown' | 'keyUp', value: string): Promise<unknown> {
    return this.send('POST', '/actions', {
      actions: [{ type: 'key', id: 'teclado', actions: [{ type, value }] }],
    });
  }

  async press(value: string): Promise<void> {
    await this.key('keyDown', value);
    await sleep(60);
    await this.key('keyUp', value);
  }

  /** Clique de verdade, que também libera o som. */
  async click(selector: string): Promise<void> {
    const element = (await this.send('POST', '/element', { using: 'css selector', value: selector })) as Record<string, string>;
    await this.send('POST', `/element/${Object.values(element)[0]}/click`, {});
  }

  /** Aperta a tecla de verdade; a página a solta no quadro em que `condition` vale, porque o driver chega atrasado. */
  async hold([key, code]: (typeof KEYS)[keyof typeof KEYS], what: string, condition: string): Promise<void> {
    await this.run(`window.__chegou = false; (function olhar() {
      if (${condition}) {
        window.dispatchEvent(new KeyboardEvent('keyup', { keyCode: ${code}, bubbles: true }));
        window.__chegou = true;
      } else requestAnimationFrame(olhar);
    })()`);
    await this.key('keyDown', key);
    try {
      await until(what, async () => (await this.run('return window.__chegou')) === true, 25_000);
    } catch (error) {
      throw new Error(`${String(error)}; ela parou em ${JSON.stringify((await this.game()).player)}`);
    } finally {
      await this.key('keyUp', key);
    }
  }

  async walk(axis: 'x' | 'y', target: number): Promise<void> {
    const forward = target > ((await this.game()).player?.[axis] ?? Number.NaN);
    const direction = axis === 'x' ? (forward ? KEYS.right : KEYS.left) : forward ? KEYS.down : KEYS.up;
    await this.hold(
      direction,
      `a Del chegar em ${axis}=${target}`,
      `window.__HAPPYDEL__.player.${axis} ${forward ? '>=' : '<='} ${target}`,
    );
  }

  async shot(file: string): Promise<void> {
    writeFileSync(file, Buffer.from(String(await this.send('GET', '/screenshot')), 'base64'));
  }

  close(): Promise<unknown> {
    return this.send('DELETE', '');
  }
}

/** Códigos de tecla do WebDriver e, nas setas, o do navegador. */
const ENTER = '\uE007';
const KEYS = { left: ['\uE012', 37], up: ['\uE013', 38], right: ['\uE014', 39], down: ['\uE015', 40] } as const;

async function until(what: string, check: () => Promise<boolean>, timeoutMs = 10_000): Promise<void> {
  const limit = Date.now() + timeoutMs;
  while (!(await check())) {
    if (Date.now() > limit) {
      throw new Error(`não aconteceu: ${what}`);
    }
    await sleep(100);
  }
}

async function play(session: Session, name: string): Promise<string[]> {
  const report: string[] = [];
  const shot = (step: string): Promise<void> => session.shot(join(SHOTS, `${name}-${step}.png`));
  const inScene = (scene: string) => async (): Promise<boolean> =>
    (await session.game()).activeScenes.includes(scene);

  await session.goto(`http://127.0.0.1:${PAGE_PORT}/?debug`);
  await until('o jogo abrir', async () => (await session.run('return Boolean(window.__HAPPYDEL__)')) === true, 30_000);
  await until('tela inicial', inScene('TitleScene'), 30_000);
  await session.click('#hml button.forte');
  await sleep(500);
  await shot('1-titulo');
  await session.press(ENTER);
  await until('abertura', inScene('OpeningScene'));
  await sleep(9000);
  await shot('2-abertura');
  await until('Largo depois da abertura', inScene('WorldScene'), 60_000);
  report.push('abertura até o fim');

  const start = await session.game();
  // O Firefox não liga o som em máquina sem placa de som, nem em uma página mínima: aí não dá para conferir.
  const soundState = start.sound?.contextState === 'running' ? 'ligado' : 'NÃO CONFERIDO, o navegador não ligou o som';
  report.push(`som: ${soundState}`);
  const from = start.player?.x ?? 0;
  const startedAt = Date.now();
  await session.walk('x', from - 160);
  report.push(`160 px andados em ${((Date.now() - startedAt) / 1000).toFixed(1)} s (o certo é perto de 2 s)`);
  await shot('3-largo');
  report.push(
    `quadros por segundo: ${await session.run(`return new Promise((r) => { let n = 0; const t = performance.now(); (function f() { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(Math.round(n / 2)); })(); })`)}`,
  );

  // Caminho livre de árvores e bancos, conferido no mapa.
  await session.walk('x', 1576);
  await session.walk('y', 1480);
  await session.walk('x', 1432);
  await until('indicador do telescópio', async () => (await session.game()).telescope?.isPrompted === true);
  await session.press('e');
  await until('vista do telescópio', async () => (await session.game()).telescope?.progress === 1);
  await shot('4-telescopio');
  await session.press('e');
  await until('telescópio fechado', async () => (await session.game()).telescope?.progress === 0);
  report.push('telescópio');

  await session.press('p');
  await until('som do postal', async () => Object.entries((await session.game()).sound?.played ?? {}).some(([key, times]) => key.includes('postal') && times > 0));
  report.push('postal');

  await session.walk('x', 1560);
  await session.walk('y', 1008);
  await session.walk('x', 1480);
  await session.walk('y', 760);
  await session.walk('x', 1500);
  await until('indicador do Marcos', async () => (await session.game()).talk?.prompted === 'marcos');
  for (let page = 0; ; page++) {
    await session.press('e');
    await sleep(500);
    const { talk } = await session.game();
    if (!talk?.conversation) {
      report.push(`conversa do Marcos: ${page} falas`);
      break;
    }
    if (page === 1) await shot('5-marcos');
    if (page > 20) throw new Error('a conversa do Marcos não termina');
  }
  await session.press('m');
  await until('som desligado', async () => (await session.game()).sound?.isMuted === true);
  report.push('tecla M');

  // Pelo lado do palco até a luz no chão, no meio do público; caminho conferido no mapa.
  for (const [axis, target] of [['y', 776], ['x', 956], ['y', 1200], ['x', 688], ['y', 684], ['x', 568]] as const) {
    await session.walk(axis, target);
  }
  await until('indicador da dança', async () => (await session.run('return window.__HAPPYDEL__.dance.isPrompted')) === true);
  // A página aperta na hora da luz, porque o driver chega atrasado.
  await session.run(`(function dancar(podeApertar) {
    const luz = window.__HAPPYDEL__.dance?.light;
    const naHora = Boolean(luz && luz.progress > 0.95);
    if (naHora && podeApertar) {
      const [key, keyCode] = luz.side === 'left' ? ['ArrowLeft', ${KEYS.left[1]}] : ['ArrowRight', ${KEYS.right[1]}];
      for (const type of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(type, { key, keyCode, bubbles: true }));
    }
    requestAnimationFrame(() => dancar(!naHora));
  })(true)`);
  await session.press('e');
  let rounds = 0;
  for (; (await session.run('return window.__HAPPYDEL__.dance.isBusy')) === true; rounds++) {
    if (rounds > 4) throw new Error('a dança não termina');
    if (rounds === 0) {
      await sleep(3500);
      await shot('6-danca');
    }
    await until('fala do público', async () => (await session.game()).talk?.conversation?.id === 'publico', 30_000);
    await sleep(600);
    if (rounds === 0) await shot('7-publico');
    await session.press('e');
    await sleep(400);
  }
  report.push(`dança: ${rounds} sequências, dica "${await session.run('return window.__HAPPYDEL__.mission.hint')}"`);

  // Até a mesa dos amigos, pelo lado da rua.
  for (const [axis, target] of [['y', 776], ['x', 340], ['y', 1888], ['x', 380], ['y', 1948]] as const) {
    await session.walk(axis, target);
  }
  const photoLine = async (): Promise<void> => {
    await until('fala da foto', async () => (await session.game()).talk?.conversation?.id === 'foto', 20_000);
    await sleep(600);
    await session.press('e');
    await sleep(300);
  };
  const hintIs = (hint: string) => async (): Promise<boolean> => (await session.game()).mission?.hint === hint;
  const free = async (): Promise<boolean> => (await session.run('return window.__HAPPYDEL__.photo.isBusy')) === false;
  await session.press('e');
  await photoLine();
  await until('a praça', hintIs('Peça uma foto a alguém por perto'));
  await until('a tela clarear', free);
  await session.walk('y', 1905);
  await session.hold(KEYS.left, 'alguém para tirar a foto', 'window.__HAPPYDEL__.photo.isPrompted');
  await session.press('e');
  await photoLine();
  await photoLine();
  await session.walk('x', 1364);
  await session.hold(KEYS.up, 'a pose', 'window.__HAPPYDEL__.photo.isBusy');
  await sleep(1000);
  await shot('8-pose');
  await photoLine();
  await session.hold(KEYS.down, 'quem tirou a foto', 'window.__HAPPYDEL__.photo.isPrompted');
  await session.press('e');
  await sleep(2500);
  await shot('9-foto');
  await session.press('e');
  await until('a foto fechar', free);
  report.push(`foto, dica "${(await session.game()).mission?.hint}"`);

  // De volta à rua: começa o final.
  for (const [axis, target] of [['x', 1540], ['y', 1584], ['x', 1900], ['y', start.player?.y ?? 0]] as const) {
    await session.walk(axis, target);
  }
  await session.walk('x', 1930);
  await session.key('keyDown', KEYS.right[0]);
  await until('o final começar', inScene('EndingScene'));
  await session.key('keyUp', KEYS.right[0]);
  await sleep(6000);
  await shot('10-final-rua');
  await sleep(6500);
  await shot('11-final-carro');
  await until('tela inicial depois do final', inScene('TitleScene'), 40_000);
  await sleep(1500);
  await shot('12-titulo-de-novo');
  report.push('final, até a tela inicial');
  const errors = JSON.parse(String(await session.run('return JSON.stringify(window.__erros)'))) as string[];
  report.push(errors.length ? `ERROS: ${errors.join(' | ')}` : 'nenhum erro de JavaScript');
  return report;
}

async function test(browser: Browser): Promise<boolean> {
  let driver: ChildProcess | undefined;
  let session: Session | undefined;
  try {
    driver = spawn(browser.driver, [`--port=${browser.port}`], { stdio: 'ignore' });
    driver.on('error', (error) => console.error(`${browser.name}: ${error.message}`));
    session = await Session.open(browser);
    const report = await play(session, browser.name);
    console.log(`\n${browser.name}: jogou até o fim\n- ${report.join('\n- ')}`);
    return !report.some((line) => line.startsWith('ERROS'));
  } catch (error) {
    console.error(`\n${browser.name}: FALHOU. ${error instanceof Error ? error.message : String(error)}`);
    await session?.shot(join(SHOTS, `${browser.name}-falha.png`)).catch(() => undefined);
    return false;
  } finally {
    await session?.close().catch(() => undefined);
    driver?.kill();
  }
}

mkdirSync(SHOTS, { recursive: true });
await new Promise<void>((resolve) => server.listen(PAGE_PORT, '127.0.0.1', resolve));
const results = await Promise.all(BROWSERS.map(test));
server.close();
server.closeAllConnections();
process.exitCode = results.every(Boolean) ? 0 : 1;
