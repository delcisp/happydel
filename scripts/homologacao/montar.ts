/**
 * Monta a versão de homologação: a `main` mais os PRs em teste, juntos em uma cópia separada.
 * Não faz merge, não envia nada ao GitHub e não publica. Uso em docs/homologacao.md.
 *
 *   npm run homologacao -- --rodada 1 --pr 19:etapa-9-publicacao --pr 20:laterais-teatro
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

interface PullRequest {
  readonly number: string;
  readonly branch: string;
  readonly commit: string;
}

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const OUTPUT = join(ROOT, '.homologacao');
const CANDIDATE = join(OUTPUT, 'candidata');
const PAGE = join(OUTPUT, 'pagina');

const { values } = parseArgs({
  options: { rodada: { type: 'string' }, pr: { type: 'string', multiple: true, default: [] } },
});
const round = values.rodada;
if (!round || !/^\d+$/.test(round)) {
  throw new Error('Informe o número da rodada: --rodada 1');
}
const requested = values.pr.map((entry) => {
  const match = /^(\d+):([\w./-]+)$/.exec(entry);
  if (!match?.[1] || !match[2]) {
    throw new Error(`PR inválido: "${entry}". Use número:branch, como 20:laterais-teatro.`);
  }
  return { number: match[1], branch: match[2] };
});

function run(command: string, args: readonly string[], cwd: string): void {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function git(...args: string[]): string {
  return execFileSync('git', args, { cwd: CANDIDATE, encoding: 'utf8' }).trim();
}

function prepareCandidate(): { base: string; pulls: PullRequest[] } {
  run('git', ['fetch', 'origin', 'main', ...requested.map(({ branch }) => branch)], ROOT);
  if (existsSync(CANDIDATE)) {
    run('git', ['worktree', 'remove', '--force', CANDIDATE], ROOT);
  }
  rmSync(OUTPUT, { recursive: true, force: true });
  run('git', ['worktree', 'prune'], ROOT);
  run('git', ['worktree', 'add', '--detach', CANDIDATE, 'origin/main'], ROOT);

  const base = git('rev-parse', '--short', 'HEAD');
  const pulls = requested.map(({ number, branch }) => {
    const commit = git('rev-parse', '--short', `origin/${branch}`);
    try {
      git('merge', '--no-edit', '--no-ff', `origin/${branch}`);
    } catch {
      // Quem resolve o conflito é o autor do PR; aqui só se relata.
      throw new Error(`O PR ${number} (${branch}) não se junta com os anteriores:\n${git('status', '--short')}`);
    }
    return { number, branch, commit };
  });
  return { base, pulls };
}

function buildPage(base: string, pulls: readonly PullRequest[]): void {
  run('npm', ['ci', '--no-audit', '--no-fund'], CANDIDATE);
  run('npm', ['run', 'typecheck'], CANDIDATE);
  run('npm', ['test'], CANDIDATE);
  // Caminhos relativos: a página de testes não fica na raiz de um site.
  run('npx', ['vite', 'build', '--base', './'], CANDIDATE);
  cpSync(join(CANDIDATE, 'dist'), PAGE, { recursive: true });
  // Só servem ao Cloudflare e ao Git.
  rmSync(join(PAGE, '_headers'), { force: true });
  rmSync(join(PAGE, 'assets', '.gitkeep'), { force: true });
  renameMapFile();

  const checklist: unknown = JSON.parse(readFileSync(join(HERE, 'roteiro.json'), 'utf8'));
  const info = { rodada: round, data: new Date().toISOString(), main: base, prs: pulls, roteiro: checklist };
  const panel = readFileSync(join(HERE, 'painel.html'), 'utf8').replace('/*DADOS*/null', () =>
    JSON.stringify(info).replaceAll('<', '\\u003c'),
  );
  const file = join(PAGE, 'index.html');
  const html = readFileSync(file, 'utf8');
  const title = `<title>HappyDel: homologação</title>`;
  if (!/<title>.*<\/title>/.test(html)) {
    throw new Error('index.html sem <title>: o painel de testes não foi colocado.');
  }
  // No <head>, para o painel ouvir o teclado antes do jogo.
  writeFileSync(file, html.replace(/<title>.*<\/title>/, () => `${title}\n${panel}`));
  writeFileSync(join(OUTPUT, 'versao.json'), `${JSON.stringify({ ...info, roteiro: undefined }, null, 2)}\n`);
}

/** A página privada não entrega arquivos .tmj; o conteúdo do mapa é JSON. */
function renameMapFile(): void {
  const scripts = readdirSync(join(PAGE, 'assets')).filter((name) => name.endsWith('.js'));
  const withMap = scripts.filter((name) => readFileSync(join(PAGE, 'assets', name), 'utf8').includes('maps/largo.tmj'));
  if (withMap.length === 0) {
    throw new Error('O caminho do mapa não foi encontrado no jogo gerado.');
  }
  for (const name of withMap) {
    const file = join(PAGE, 'assets', name);
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('maps/largo.tmj', 'maps/largo.json'));
  }
  renameSync(join(PAGE, 'assets/maps/largo.tmj'), join(PAGE, 'assets/maps/largo.json'));
}

const { base, pulls } = prepareCandidate();
buildPage(base, pulls);
console.log(`\nRodada ${round} pronta: main ${base}${pulls.map(({ number, commit }) => ` + PR ${number} (${commit})`).join('')}`);
console.log(`Página: ${PAGE}\nCópia para os testes: ${CANDIDATE}`);
