import type { DanceSide } from '../systems/dance';

export interface DanceRound {
  /** Lado de cada luz; depois da última, a sequência recomeça até todos os acertos. */
  readonly sides: readonly DanceSide[];
  /** O que alguém do público conta quando a sequência se completa. */
  readonly line: string;
}

/** As falas são cópia letra por letra de GAME_DESIGN.md. */
export const DANCE_ROUNDS: readonly DanceRound[] = [
  {
    sides: ['left', 'right', 'left', 'right'],
    line: 'Sabia que aqui no Largo tem projeto de música às quartas desde 2005?',
  },
  {
    sides: ['left', 'left', 'right', 'right'],
    line: 'Começou só com bossa nova. Depois entrou samba, choro, reggae...',
  },
  {
    sides: ['right', 'left', 'left', 'right'],
    line: 'Teve um Réveillon aqui com mais de 28 mil pessoas, acredita?',
  },
  {
    sides: ['left', 'right', 'right', 'left'],
    line: 'Já teve ópera aqui na praça, de graça! Veio umas quatro mil pessoas.',
  },
];

/** Quem conta não tem nome: é gente do público. */
export const AUDIENCE_NAME = 'Público';
