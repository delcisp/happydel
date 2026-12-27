import { describe, expect, it } from 'vitest';
import { DANCE_FRAME_MS } from '../../src/config/extras';
import { SOUNDS, STAGE_KEY } from '../../src/data/audio';
import { STAGE_BEATS } from '../../src/data/stageBeats';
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
