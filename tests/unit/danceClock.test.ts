import { describe, expect, it } from 'vitest';
import { DANCE_FRAME_MS, VIOLIN_FRAMES } from '../../src/config/extras';
import { SOUNDS, STAGE_KEY, VIOLIN_KEY } from '../../src/data/audio';
import { STAGE_BEATS } from '../../src/data/stageBeats';
import { VIOLIN_PULSES } from '../../src/data/violinPulses';
import { danceClock } from '../../src/systems/danceClock';

describe('dança no compasso da música', () => {
  it('cada batida começa um quadro novo', () => {
    STAGE_BEATS.forEach((beat, index) => {
      expect(Math.floor(danceClock(beat + 0.001, STAGE_BEATS) / DANCE_FRAME_MS)).toBe(index);
      expect(Math.floor(danceClock(beat - 0.001, STAGE_BEATS) / DANCE_FRAME_MS)).toBe(Math.max(index - 1, 0));
    });
  });

  it('antes da primeira batida e depois da última fica parado, e a volta emenda', () => {
    expect(danceClock(0, STAGE_BEATS)).toBe(0);
    const end = danceClock(1000, STAGE_BEATS);
    expect(danceClock((STAGE_BEATS.at(-1) ?? 0) + 0.1, STAGE_BEATS)).toBe(end);
    // O quadro seguinte ao último é o primeiro da volta nova.
    expect((end / DANCE_FRAME_MS + 1) % 4).toBe(0);
  });

  it('as batidas estão em ordem e cabem na volta da música', () => {
    const loop = SOUNDS.find(({ key }) => key === STAGE_KEY)?.loopSeconds ?? 0;
    STAGE_BEATS.slice(1).forEach((beat, index) => {
      const gap = beat - (STAGE_BEATS[index] ?? 0);
      expect(gap).toBeGreaterThan(0.4);
      expect(gap).toBeLessThan(1);
    });
    expect(STAGE_BEATS.at(-1)).toBeLessThan(loop);
  });
});

describe('arco do violinista no compasso do Minueto', () => {
  const frameAt = (seconds: number): number =>
    Math.floor(danceClock(seconds, VIOLIN_PULSES) / DANCE_FRAME_MS) % VIOLIN_FRAMES;

  it('no tempo forte de cada compasso o arco está em uma das pontas', () => {
    // Medidos na gravação: um compasso a cada seis pulsos.
    for (const downbeat of [3.15, 5.14, 7.09, 9.06, 10.98, 12.89, 24.48, 42.09, 47.91]) {
      const pulse = VIOLIN_PULSES.findIndex((seconds) => Math.abs(seconds - downbeat) < 0.05);
      expect((pulse - 2) % 6, `${downbeat} s`).toBe(0);
      expect([0, 2]).toContain(frameAt(downbeat + 0.05));
    }
  });

  it('os pulsos estão em ordem, cabem na volta, e a pausa deixa o arco parado', () => {
    const loop = SOUNDS.find(({ key }) => key === VIOLIN_KEY)?.loopSeconds ?? 0;
    VIOLIN_PULSES.slice(1).forEach((pulse, index) => {
      const gap = pulse - (VIOLIN_PULSES[index] ?? 0);
      expect(gap).toBeGreaterThan(0.25);
      expect(gap).toBeLessThan(0.45);
    });
    expect(VIOLIN_PULSES.at(-1)).toBeLessThan(loop);
    expect([frameAt(0), frameAt(55.5), frameAt(loop - 0.01)]).toEqual([0, 0, 0]);
  });
});
