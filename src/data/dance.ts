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
    line: 'O Marcos te contou do Teatro? Pois em 2005 começou um projeto de música aqui fora, às quartas.',
  },
  {
    sides: ['left', 'left', 'right', 'right'],
    line: 'Eram umas dez pessoas ouvindo bossa nova. Depois veio samba, choro, reggae... e mais gente!',
  },
  {
    sides: ['right', 'left', 'left', 'right'],
    line: 'Aí até a ópera veio pra praça, de graça! Umas quatro mil pessoas assistiram.',
  },
  {
    sides: ['left', 'right', 'right', 'left'],
    line: 'E num Réveillon foram mais de 28 mil! Cadê teus amigos, mana? Essa noite merece foto!',
  },
];

/** Quem conta não tem nome: é gente do público. */
export const AUDIENCE_NAME = 'Público';
