import { OPEN_CUTOFF } from '../config/sound';
import type { SoundData } from '../systems/soundMix';

/** Os arquivos têm uma sobra antes e depois da volta: ver `assets-src/sons/preparar.py`. */
export const LOOP_START = 0.2;

export const STAGE_KEY = 'som-palco';
export const VIOLIN_KEY = 'som-violino';

/** Cada um toca uma vez, já no volume certo: o carro da abertura, a conversa que abre e o postal. */
export const EFFECTS = {
  'carro-chega': 'assets/audio/carro-chega.mp3',
  'carro-dentro': 'assets/audio/carro-dentro.mp3',
  'carro-porta-abre': 'assets/audio/carro-porta-abre.mp3',
  'carro-porta-fecha': 'assets/audio/carro-porta-fecha.mp3',
  'carro-sai': 'assets/audio/carro-sai.mp3',
  conversa: 'assets/audio/conversa.mp3',
  postal: 'assets/audio/postal.mp3',
} as const;

export type EffectKey = keyof typeof EFFECTS;

/** Um segundo de silêncio, só para o iPhone: ver `src/scenes/keepSoundAwake.ts`. */
export const SILENCE_PATH = 'assets/audio/silencio.mp3';

/** Passos da Del: silêncio até `start` e depois uma fatia por passo, em segundos. */
export const FOOTSTEPS = {
  key: 'passos',
  path: 'assets/audio/passos.mp3',
  start: 0.1,
  sliceSeconds: 0.4,
  slices: 8,
} as const;

/** O terreno do Teatro, dentro das grades, e a rua em frente, onde fica o violinista. */
export const THEATRE_GROUNDS = { rect: { x: 944, y: 176, width: 992, height: 1104 }, fade: 240 } as const;

/** Quem fala do show, e a partir de qual fala, contada do zero. */
export const SHOW_CALL = { npc: 'marcos', page: 6 } as const;
/** Em qual fala dele a cúpula acende. */
export const DOME_PAGE = 7;

/** Sons do Largo, todos em repetição. Origem e licença de cada um em `docs/sistemas/audio.md`. */
export const SOUNDS: readonly SoundData[] = [
  {
    // Bem baixo, abaixo de todos os outros, a pedido da Delciane em 24/12/2026.
    key: 'som-praca',
    path: 'assets/audio/praca.mp3',
    loopSeconds: 60,
    level: { volume: 0.1, cutoff: OPEN_CUTOFF },
  },
  {
    // "Corta-Jaca", de Chiquinha Gonzaga: baixo e abafado de longe, inteiro perto do palco.
    key: STAGE_KEY,
    path: 'assets/audio/palco.mp3',
    loopSeconds: 175,
    point: 'palco',
    near: { distance: 160, volume: 0.8, cutoff: OPEN_CUTOFF },
    far: { distance: 2000, volume: 0.12, cutoff: 500 },
    // No Teatro quem se ouve é o violino.
    hushed: { ...THEATRE_GROUNDS, volume: 0.14 },
    // Menos quando o Marcos manda ouvir o show (Delciane, 29/12/2026).
    featured: { ...THEATRE_GROUNDS, volume: 0.3, cutoff: 6000 },
    crowded: 1.25,
  },
  {
    // Ao fundo em todo o Teatro e mais forte perto do violinista (Delciane, 24/12/2026).
    key: VIOLIN_KEY,
    path: 'assets/audio/violino.mp3',
    loopSeconds: 59,
    point: 'violinista',
    near: { distance: 60, volume: 0.6, cutoff: OPEN_CUTOFF },
    far: { distance: 480, volume: 0, cutoff: 1500 },
    background: { ...THEATRE_GROUNDS, volume: 0.25, cutoff: 4000 },
    yielding: { ...THEATRE_GROUNDS, volume: 0.3 },
  },
  {
    key: 'som-churrasqueira',
    path: 'assets/audio/churrasqueira.mp3',
    loopSeconds: 20,
    point: 'barraca_churrasquinho',
    near: { distance: 40, volume: 0.2, cutoff: OPEN_CUTOFF },
    far: { distance: 260, volume: 0, cutoff: 3000 },
  },
];
