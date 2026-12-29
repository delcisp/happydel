import { describe, expect, it } from 'vitest';
import { MISSION_DONE_MS } from '../../src/config/missions';
import { MISSION_STEPS, type MissionStep } from '../../src/data/missions';
import { NPCS } from '../../src/data/npcs';
import { advance, currentStep, FIRST_STEP, tickMissions } from '../../src/systems/missions';

const STEPS: readonly MissionStep[] = [
  { mission: 'A', hint: 'a1', doneBy: 'olhou o telescópio' },
  { mission: 'A', hint: 'a2', doneBy: 'ouviu um' },
  { mission: 'B', hint: 'b1', doneBy: 'ouviu dois' },
  { mission: 'B', hint: 'b2', doneBy: 'ouviu três' },
];

const secondStep = advance(FIRST_STEP, 'olhou o telescópio', STEPS);
const endOfA = advance(secondStep, 'ouviu um', STEPS);

describe('missões', () => {
  it('segue a ordem de MISSION_STEPS até acabar', () => {
    let state = FIRST_STEP;
    for (const step of MISSION_STEPS) {
      expect(currentStep(state)).toBe(step);
      state = advance(state, step.doneBy);
    }
    expect(currentStep(state)).toBeNull();
  });

  it('o último passo é a volta para a rua, que abre o final', () => {
    const endings = MISSION_STEPS.filter(({ doneBy }) => doneBy === 'voltou para a rua');
    expect(endings).toEqual([MISSION_STEPS.at(-1)]);
  });

  it('evento fora de hora devolve o mesmo estado', () => {
    expect(advance(FIRST_STEP, 'ouviu um', STEPS)).toBe(FIRST_STEP);
    expect(advance(secondStep, 'olhou o telescópio', STEPS)).toBe(secondStep);
  });

  it('passo no meio da missão avança sem aviso', () => {
    expect(secondStep).toEqual({ index: 1, completed: null, remainingMs: 0 });
  });

  it('fim de missão no meio da lista avisa e já mostra o passo seguinte', () => {
    expect(endOfA).toEqual({ index: 2, completed: 'A', remainingMs: MISSION_DONE_MS });
    expect(currentStep(endOfA, STEPS)).toBe(STEPS[2]);
  });

  it('fim da última missão avisa, e depois nada mais avança', () => {
    const end = advance(advance(endOfA, 'ouviu dois', STEPS), 'ouviu três', STEPS);
    expect(end).toEqual({ index: 4, completed: 'B', remainingMs: MISSION_DONE_MS });
    expect(currentStep(end, STEPS)).toBeNull();
    expect(advance(end, 'ouviu três', STEPS)).toBe(end);
  });

  it('avançar na missão seguinte não corta o aviso', () => {
    const next = advance(tickMissions(endOfA, 1000), 'ouviu dois', STEPS);
    expect(next).toEqual({ index: 3, completed: 'A', remainingMs: MISSION_DONE_MS - 1000 });
  });

  it('o aviso some no fim do tempo, sem mudar o passo', () => {
    const almost = tickMissions(endOfA, MISSION_DONE_MS - 1);
    expect(almost).toEqual({ index: 2, completed: 'A', remainingMs: 1 });
    const gone = { index: 2, completed: null, remainingMs: 0 };
    expect(tickMissions(almost, 1)).toEqual(gone);
    expect(tickMissions(almost, 50)).toEqual(gone);
  });

  it('sem aviso, o tempo devolve o mesmo estado', () => {
    expect(tickMissions(FIRST_STEP, 16)).toBe(FIRST_STEP);
  });

  it('todo "ouviu X" aponta para um NPC com fala', () => {
    const talkers = NPCS.filter(({ talk }) => talk !== null).map(({ id }) => id);
    const heard = MISSION_STEPS.map(({ doneBy }) => doneBy)
      .filter((event) => event.startsWith('ouviu '))
      .map((event) => event.slice('ouviu '.length));
    expect(heard.length).toBeGreaterThan(0);
    for (const id of heard) expect(talkers).toContain(id);
  });
});
