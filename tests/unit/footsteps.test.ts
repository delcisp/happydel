import { describe, expect, it } from 'vitest';
import { FOOTSTEP_GAP_MS, FOOTSTEP_VOLUME } from '../../src/config/sound';
import { WALK_SPEED } from '../../src/config/walk';
import { FOOTSTEPS } from '../../src/data/audio';
import {
  NO_FOOTSTEPS,
  stepFootsteps,
  type Footstep,
  type FootstepState,
} from '../../src/systems/footsteps';

/** Anda por `ms` e devolve os passos ouvidos, com o momento de cada um. */
function walk(ms: number, fps: number, from: FootstepState = NO_FOOTSTEPS) {
  const frameMs = 1000 / fps;
  const heard: (Footstep & { readonly atMs: number })[] = [];
  let state = from;
  for (let frame = 1; frame <= Math.round(ms / frameMs); frame++) {
    const next = stepFootsteps(state, (WALK_SPEED * frame * frameMs) / 1000, frameMs, Math.random);
    if (next.last && next.last !== state.last) {
      heard.push({ ...next.last, atMs: frame * frameMs });
    }
    state = next;
  }
  return { heard, state };
}

describe('passos da Del', () => {
  it('o primeiro soa ao sair e os outros a cada 0,4 s, em qualquer taxa de quadros', () => {
    for (const fps of [144, 60, 30, 10]) {
      const { heard } = walk(1900, fps);
      expect(heard, `${fps} quadros/s`).toHaveLength(5);
      heard.forEach(({ atMs }, index) => {
        expect(Math.abs(atMs - index * 400)).toBeLessThanOrEqual(1000 / fps + 0.001);
      });
    }
  });

  it('nunca repete o passo anterior, usa todos e varia pouco o volume', () => {
    const { heard } = walk(200_000, 60);
    heard.slice(1).forEach(({ slice }, index) => expect(slice).not.toBe(heard[index]?.slice));
    expect(new Set(heard.map(({ slice }) => slice)).size).toBe(FOOTSTEPS.slices);
    for (const { volume } of heard) {
      expect(volume).toBeGreaterThanOrEqual(FOOTSTEP_VOLUME * 0.79);
      expect(volume).toBeLessThanOrEqual(FOOTSTEP_VOLUME * 1.13);
    }
  });

  it('parada ou contra a parede não soa', () => {
    let state = walk(100, 60).state;
    const { last } = state;
    for (let frame = 0; frame < 100; frame++) {
      state = stepFootsteps(state, 0, 16, Math.random);
    }
    expect(state.last).toBe(last);
  });

  it('parar e sair logo não cola dois passos; com uma pausa, o novo soa na hora', () => {
    const { state } = walk(100, 60);
    const soon = walk(50, 60, stepFootsteps(state, 0, 16, Math.random));
    expect(soon.heard).toHaveLength(0);
    const later = walk(50, 60, stepFootsteps(state, 0, FOOTSTEP_GAP_MS, Math.random));
    expect(later.heard).toHaveLength(1);
  });
});
