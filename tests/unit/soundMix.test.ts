import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LARGO_MAP } from '../../src/config/assets';
import { OPEN_CUTOFF, PAN_MAX } from '../../src/config/sound';
import { VIEW_LISTENER } from '../../src/config/telescope';
import { EFFECTS, FOOTSTEPS, SOUNDS } from '../../src/data/audio';
import type { Point } from '../../src/systems/collision';
import { findPoint, readPoints, type MapObject } from '../../src/systems/mapObjects';
import { easeLevel, soundLevel, type Listener, type SoundData } from '../../src/systems/soundMix';

const fileOf = (path: string): URL => new URL(`../../public/${path}`, import.meta.url);
const map = JSON.parse(readFileSync(fileOf(LARGO_MAP.path), 'utf8')) as {
  readonly layers: readonly { readonly name: string; readonly objects?: readonly MapObject[] }[];
};
const points = readPoints(
  map.layers.find(({ name }) => name === LARGO_MAP.objectLayers.points)?.objects ?? [],
);

function soundOf(key: string): SoundData {
  const sound = SOUNDS.find((candidate) => candidate.key === key);
  if (!sound) {
    throw new Error(`Falta o som ${key}.`);
  }
  return sound;
}

const stage = findPoint(points, 'palco');
const start = findPoint(points, 'del_inicio');
const at = (x: number, y: number, place: Listener['place'] = 'largo'): Listener => ({ x, y, place });

describe('sons do Largo', () => {
  it('a praça é o som mais baixo, mesmo com o show ao longe', () => {
    const square = soundLevel(soundOf('som-praca'), null, at(start.x, start.y)).volume;
    expect(square).toBeLessThan(soundLevel(soundOf('som-palco'), stage, at(start.x, start.y)).volume);
    const stall = findPoint(points, 'barraca_churrasquinho');
    expect(square).toBeLessThan(soundLevel(soundOf('som-churrasqueira'), stall, at(stall.x, stall.y)).volume);
  });

  it('na janela do carro, só a praça ganha destaque', () => {
    const ratio = (key: string, source: typeof stage | null): number =>
      soundLevel(soundOf(key), source, at(start.x, start.y, 'janela')).volume /
      soundLevel(soundOf(key), source, at(start.x, start.y)).volume;
    expect(ratio('som-praca', null)).toBeGreaterThan(ratio('som-palco', stage) * 1.5);
  });

  it('com o telescópio aberto, o violino se ouve ao fundo e o show cede lugar', () => {
    const telescope = findPoint(points, 'telescopio');
    const violinist = findPoint(points, 'violinista');
    const heard = (key: string, source: typeof stage, from: Point): number =>
      soundLevel(soundOf(key), source, at(from.x, from.y)).volume;
    const violin = heard('som-violino', violinist, VIEW_LISTENER);
    expect(violin).toBeCloseTo(0.25);
    expect(violin).toBeGreaterThan(heard('som-violino', violinist, telescope) * 3);
    expect(heard('som-palco', stage, VIEW_LISTENER)).toBeLessThan(heard('som-palco', stage, telescope));
  });

  it('todo arquivo existe e todo ponto está no mapa', () => {
    for (const path of [...SOUNDS.map((sound) => sound.path), ...Object.values(EFFECTS), FOOTSTEPS.path]) {
      expect(existsSync(fileOf(path)), path).toBe(true);
    }
    for (const sound of SOUNDS) {
      if ('point' in sound) {
        expect(() => findPoint(points, sound.point)).not.toThrow();
      }
    }
  });

  it('onde o jogo começa, o show já se ouve, baixo e abafado', () => {
    const far = soundLevel(soundOf('som-palco'), stage, at(start.x, start.y));
    expect(far.volume).toBeGreaterThan(0.05);
    expect(far.volume).toBeLessThan(0.2);
    expect(far.cutoff).toBeLessThan(1200);
  });

  it('chegando ao palco, a música só cresce e se abre, até ficar inteira', () => {
    const levels = [2000, 1600, 1200, 800, 400, 160].map((distance) =>
      soundLevel(soundOf('som-palco'), stage, at(stage.x, stage.y + distance)),
    );
    levels.slice(1).forEach((level, index) => {
      expect(level.volume).toBeGreaterThan(levels[index]?.volume ?? Infinity);
      expect(level.cutoff).toBeGreaterThan(levels[index]?.cutoff ?? Infinity);
    });
    expect(levels.at(-1)?.volume).toBeCloseTo(0.8);
    expect(levels.at(-1)?.cutoff).toBeCloseTo(OPEN_CUTOFF);
  });

  it('a churrasqueira só se ouve perto dela', () => {
    const grill = soundOf('som-churrasqueira');
    const stall = findPoint(points, 'barraca_churrasquinho');
    expect(soundLevel(grill, stall, at(stall.x + 30, stall.y)).volume).toBeCloseTo(0.2);
    expect(soundLevel(grill, stall, at(stall.x + 300, stall.y)).volume).toBe(0);
  });

  it('perto do violinista, o violino fica bem acima do show', () => {
    const violinist = findPoint(points, 'violinista');
    const listener = at(violinist.x, violinist.y + 48);
    const violin = soundLevel(soundOf('som-violino'), violinist, listener).volume;
    expect(violin).toBeGreaterThan(soundLevel(soundOf('som-palco'), stage, listener).volume * 2.5);
  });

  it('no Teatro inteiro o violino fica ao fundo, abaixo do que se ouve perto dele e acima do show', () => {
    const violinist = findPoint(points, 'violinista');
    const violin = (x: number, y: number): number =>
      soundLevel(soundOf('som-violino'), violinist, at(x, y)).volume;
    const marcos = findPoint(points, 'npc_marcos');
    const beside = violin(violinist.x, violinist.y + 48);
    for (const { x, y } of [marcos, { x: 960, y: 750 }, { x: 1850, y: 800 }, { x: 1040, y: 1150 }]) {
      expect(violin(x, y)).toBeCloseTo(0.25);
      expect(violin(x, y)).toBeLessThan(beside / 2);
      // O dobro, porque o arquivo do show soa cerca de 6 dB mais forte que o do violino.
      const show = soundLevel(soundOf('som-palco'), stage, at(x, y)).volume;
      expect(violin(x, y)).toBeGreaterThan(show * 2);
    }
    expect(violin(stage.x, stage.y + 100), 'não chega ao palco').toBe(0);
  });

  it('quando o Marcos manda ouvir o show, ele passa o violino, e longe do Teatro nada muda', () => {
    const violinist = findPoint(points, 'violinista');
    const heard = (key: string, source: Point, { x, y }: Point, isShowCalled: boolean) =>
      soundLevel(soundOf(key), source, { x, y, place: 'largo', isShowCalled });
    const marcos = findPoint(points, 'npc_marcos');
    const show = heard('som-palco', stage, marcos, true);
    expect(show.volume).toBeCloseTo(0.3);
    expect(show.cutoff).toBeGreaterThan(heard('som-palco', stage, marcos, false).cutoff);
    expect(show.volume).toBeGreaterThan(heard('som-violino', violinist, marcos, true).volume * 3);
    // Inteiro mesmo assim só em frente ao palco.
    expect(show.volume).toBeLessThan(heard('som-palco', stage, stage, true).volume / 2);
    for (const away of [start, stage, { x: 1400, y: 1530 }]) {
      for (const [key, source] of [['som-palco', stage], ['som-violino', violinist]] as const) {
        expect(heard(key, source, away, true)).toEqual(heard(key, source, away, false));
      }
    }
  });

  it('com a praça cheia, só o show sobe, e sem passar do máximo', () => {
    const near = { x: stage.x + 80, y: stage.y + 130, place: 'largo' } as const;
    const show = (isCrowded: boolean) => soundLevel(soundOf('som-palco'), stage, { ...near, isCrowded });
    expect(show(true).volume).toBeCloseTo(show(false).volume * 1.25);
    expect(show(true).volume).toBeLessThanOrEqual(1);
    const violin = (isCrowded: boolean) => soundLevel(soundOf('som-violino'), stage, { ...near, isCrowded });
    expect(violin(true)).toEqual(violin(false));
  });

  it('o show não perde volume em frente ao palco', () => {
    expect(soundLevel(soundOf('som-palco'), stage, at(stage.x + 80, stage.y + 130)).volume).toBeCloseTo(0.8);
  });

  it('dentro do carro tudo chega mais baixo e abafado que pela janela', () => {
    for (const key of ['som-praca', 'som-palco']) {
      const sound = soundOf(key);
      const [inside, window] = (['carro', 'janela'] as const).map((place) =>
        soundLevel(sound, stage, at(2091, 1584, place)),
      );
      expect(inside?.volume).toBeLessThan(window?.volume ?? 0);
      expect(inside?.cutoff).toBeLessThanOrEqual(window?.cutoff ?? 0);
    }
  });

  it('palco, violino e churrasqueira vêm do lado em que estão', () => {
    for (const key of ['som-palco', 'som-violino', 'som-churrasqueira']) {
      const panAt = (x: number, place?: Listener['place']): number =>
        soundLevel(soundOf(key), stage, at(stage.x + x, stage.y, place)).pan;
      expect(panAt(0)).toBe(0);
      expect(panAt(450), 'fonte à esquerda').toBeCloseTo(-PAN_MAX / 2);
      expect(panAt(-450), 'fonte à direita').toBeCloseTo(PAN_MAX / 2);
      expect(panAt(-5000), 'nunca passa do máximo').toBeCloseTo(PAN_MAX);
      expect(panAt(450, 'carro')).toBe(0);
      expect(panAt(450, 'janela')).toBe(0);
    }
    expect(soundLevel(soundOf('som-praca'), null, at(0, 0)).pan).toBe(0);
  });

  it('um som do mapa sem ponto é erro', () => {
    expect(() => soundLevel(soundOf('som-palco'), null, at(0, 0))).toThrow();
  });

  it('a passagem não dá salto e não depende da taxa de quadros', () => {
    const from = { volume: 0, cutoff: 500, pan: 0 };
    const to = { volume: 1, cutoff: 8000, pan: -0.6 };
    let steps = from;
    for (let index = 0; index < 10; index++) {
      steps = easeLevel(steps, to, 16);
    }
    const once = easeLevel(from, to, 160);
    expect(steps.volume).toBeCloseTo(once.volume);
    expect(steps.cutoff).toBeCloseTo(once.cutoff);
    expect(steps.pan).toBeCloseTo(once.pan);
    expect(easeLevel(from, to, 16).volume).toBeLessThan(0.1);
  });
});
