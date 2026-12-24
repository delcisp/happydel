import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LARGO_MAP } from '../../src/config/assets';
import { OPEN_CUTOFF } from '../../src/config/sound';
import { SOUNDS } from '../../src/data/audio';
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

  it('todo arquivo existe e todo ponto está no mapa', () => {
    for (const sound of SOUNDS) {
      expect(existsSync(fileOf(sound.path)), sound.path).toBe(true);
      if ('point' in sound) {
        expect(() => findPoint(points, sound.point)).not.toThrow();
      }
    }
  });

  it('onde o jogo começa, o show já se ouve, baixo e abafado', () => {
    const far = soundLevel(soundOf('som-palco'), stage, at(start.x, start.y));
    expect(far.volume).toBeGreaterThan(0.05);
    expect(far.volume).toBeLessThan(0.2);
    expect(far.cutoff).toBeLessThan(800);
  });

  it('chegando ao palco, a música só cresce e se abre, até ficar inteira', () => {
    const levels = [1600, 1200, 800, 400, 160].map((distance) =>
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

  it('um som do mapa sem ponto é erro', () => {
    expect(() => soundLevel(soundOf('som-palco'), null, at(0, 0))).toThrow();
  });

  it('a passagem não dá salto e não depende da taxa de quadros', () => {
    const from = { volume: 0, cutoff: 500 };
    const to = { volume: 1, cutoff: 8000 };
    let steps = from;
    for (let index = 0; index < 10; index++) {
      steps = easeLevel(steps, to, 16);
    }
    const once = easeLevel(from, to, 160);
    expect(steps.volume).toBeCloseTo(once.volume);
    expect(steps.cutoff).toBeCloseTo(once.cutoff);
    expect(easeLevel(from, to, 16).volume).toBeLessThan(0.1);
  });
});
