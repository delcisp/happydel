import { describe, expect, it } from 'vitest';
import { GREET_DISTANCE, GREET_EXIT_MARGIN, GREET_MS, TALK_DISTANCE } from '../../src/config/talk';
import {
  directionTo,
  nearestTalker,
  nextConversation,
  stepGreeting,
  talkAction,
  type Conversation,
  type Greeting,
  type Talker,
} from '../../src/systems/talk';

const FEET = { x: 100, y: 100 };
const talker = (id: string, x: number, choices: readonly string[] = []): Talker => ({
  id,
  x,
  y: 100,
  talk: { name: id, line: 'fala', choices },
});
const silent = (x: number): Talker => ({ id: 'sem fala', x, y: 100, talk: null });

describe('nearestTalker', () => {
  it('escolhe o mais próximo, em qualquer ordem', () => {
    const near = talker('perto', 110);
    const far = talker('longe', 70);
    expect(nearestTalker(FEET, 'down', [near, far])).toBe(near);
    expect(nearestTalker(FEET, 'down', [far, near])).toBe(near);
  });

  it('alcança até TALK_DISTANCE', () => {
    const edge = talker('borda', FEET.x + TALK_DISTANCE);
    expect(nearestTalker(FEET, 'down', [edge])).toBe(edge);
    expect(nearestTalker(FEET, 'down', [talker('fora', FEET.x + TALK_DISTANCE + 1)])).toBeNull();
  });

  it('prefere quem está para onde a Del olha', () => {
    const near = talker('perto', 110);
    const ahead = talker('à frente', 70);
    expect(nearestTalker(FEET, 'left', [near, ahead])).toBe(ahead);
    expect(nearestTalker(FEET, 'up', [near, ahead])).toBe(near);
  });

  it('quem está à frente vale mesmo um pouco mais longe que alguém ao lado', () => {
    const beside = talker('ao lado', FEET.x + 40);
    const ahead = { ...talker('à frente', FEET.x), y: FEET.y - TALK_DISTANCE - 15 };
    expect(nearestTalker(FEET, 'up', [beside, ahead])).toBe(ahead);
    expect(nearestTalker(FEET, 'down', [ahead])).toBeNull();
  });

  it('ignora quem não tem fala, mesmo mais perto', () => {
    const near = talker('com fala', 130);
    expect(nearestTalker(FEET, 'down', [silent(105), near])).toBe(near);
    expect(nearestTalker(FEET, 'down', [silent(105)])).toBeNull();
  });
});

describe('nextConversation', () => {
  const plain = talker('simples', 110);
  const withChoices = talker('escolhas', 110, ['um', 'dois']);
  const open = (from: Talker): Conversation => {
    const conversation = nextConversation(null, 'interact', from);
    if (!conversation) {
      throw new Error('não abriu');
    }
    return conversation;
  };

  it('só E abre, e só perto de quem tem fala', () => {
    expect(open(plain)).toMatchObject({ id: 'simples', selected: 0 });
    expect(nextConversation(null, 'confirm', plain)).toBeNull();
    expect(nextConversation(null, 'next', plain)).toBeNull();
    expect(nextConversation(null, 'interact', null)).toBeNull();
    expect(nextConversation(null, 'interact', silent(110))).toBeNull();
  });

  it.each(['interact', 'confirm', 'close'] as const)('%s fecha, sem reabrir', (action) => {
    expect(nextConversation(open(plain), action, plain)).toBeNull();
  });

  it('com várias falas, confirmar passa uma a uma, e as escolhas só valem na última', () => {
    const base = talker('várias', 110, ['um', 'dois']);
    const several: Talker = { ...base, talk: base.talk && { ...base.talk, more: ['b', 'c'] } };
    const first = open(several);
    expect(nextConversation(first, 'next', several)).toBe(first);
    const second = nextConversation(first, 'interact', several);
    const third = nextConversation(second, 'confirm', several);
    expect([first.page, second?.page, third?.page]).toEqual([0, 1, 2]);
    expect(nextConversation(third, 'next', several)?.selected).toBe(1);
    expect(nextConversation(third, 'interact', several)).toBeNull();
    expect(nextConversation(second, 'close', several)).toBeNull();
  });

  it('troca a escolha sem passar das pontas, e as duas fecham', () => {
    const first = open(withChoices);
    expect(nextConversation(first, 'previous', withChoices)).toBe(first);
    const second = nextConversation(first, 'next', withChoices);
    expect(second?.selected).toBe(1);
    expect(nextConversation(second, 'next', withChoices)).toBe(second);
    expect(nextConversation(second, 'previous', withChoices)?.selected).toBe(0);
    expect(nextConversation(first, 'interact', withChoices)).toBeNull();
    expect(nextConversation(second, 'interact', withChoices)).toBeNull();
  });
});

it('talkAction lê as teclas, também com Caps Lock', () => {
  expect(['e', 'E', 'Enter', ' ', 'Escape', 'a', 'ArrowLeft', 'D', 'ArrowRight'].map(talkAction)).toEqual([
    'interact',
    'interact',
    'confirm',
    'confirm',
    'close',
    'previous',
    'previous',
    'next',
    'next',
  ]);
  expect(talkAction('w')).toBeNull();
});

it('directionTo olha pelo eixo maior', () => {
  expect(directionTo(FEET, { x: 140, y: 110 })).toBe('right');
  expect(directionTo(FEET, { x: 60, y: 110 })).toBe('left');
  expect(directionTo(FEET, { x: 105, y: 60 })).toBe('up');
  expect(directionTo(FEET, { x: 105, y: 140 })).toBe('down');
});

describe('stepGreeting', () => {
  const friends = [
    { x: 0, y: 0 },
    { x: 40, y: 0 },
  ];
  const at = (x: number, from: Greeting, elapsedMs = 16): Greeting =>
    stepGreeting(from, { x, y: 0 }, friends, elapsedMs);
  const away: Greeting = { isNear: false, remainingMs: 0 };
  const edge = 40 + GREET_DISTANCE;

  it('começa ao chegar perto de qualquer amigo e dura GREET_MS', () => {
    expect(at(edge + 1, away)).toEqual(away);
    const started = at(edge, away);
    expect(started.remainingMs).toBe(GREET_MS);
    expect(at(edge, started, GREET_MS - 1).remainingMs).toBe(1);
    expect(at(edge, started, GREET_MS).remainingMs).toBe(0);
  });

  it('não repete enquanto ela fica por perto, nem na borda; só depois de se afastar', () => {
    let greeting = at(edge, at(edge, away), GREET_MS);
    for (const x of [edge + 2, edge, edge + GREET_EXIT_MARGIN, edge - 20]) {
      greeting = at(x, greeting);
      expect(greeting.remainingMs, `em x = ${x}`).toBe(0);
    }
    greeting = at(edge + GREET_EXIT_MARGIN + 1, greeting);
    expect(greeting).toEqual(away);
    expect(at(edge, greeting).remainingMs).toBe(GREET_MS);
  });
});
