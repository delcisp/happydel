export const BOATS = ['europa', 'africa', 'asia', 'america'] as const;
export type Boat = (typeof BOATS)[number];

interface BoatTalk {
  /** O que se vê no barco. */
  readonly clue: string;
  /** Respostas lado a lado; a certa é `answer`. */
  readonly choices: readonly string[];
  readonly answer: string;
  readonly right: string;
  /** A lembrança da Del. */
  readonly memory: string;
}

/** Falas da missão do monumento, cópia letra por letra de GAME_DESIGN.md. */
export const BOAT_TALKS: Readonly<Record<Boat, BoatTalk>> = {
  europa: {
    clue: 'Uma águia de asas abertas na proa, e um menino com o globo na mão.',
    choices: ['Ásia', 'Europa'],
    answer: 'Europa',
    right: 'Europa! O artista que criou este monumento também decorou o Salão Nobre do Teatro.',
    memory: 'O Teatro! Foi a primeira lembrança da noite.',
  },
  africa: {
    clue: 'Uma cabeça que lembra o Egito, e um menino com duas presas de elefante.',
    choices: ['África', 'América'],
    answer: 'África',
    right: 'África! É lá que o samba tem raiz. E samba também toca nesta praça!',
    memory: 'O show! A música ainda tá na minha cabeça.',
  },
  asia: {
    clue: 'Um menino e a cabeça de um leão persa.',
    choices: ['África', 'Ásia'],
    answer: 'Ásia',
    right: 'Ásia! E leão vive em bando, um perto do outro.',
    memory: 'Que nem eu e meus amigos!',
  },
  america: {
    clue: 'Um menino na proa, e uma serpente enrolada embaixo.',
    choices: ['América', 'Europa'],
    answer: 'América',
    right: 'América! Este é o barco de casa.',
    memory: 'E a lembrança dele é esta noite.',
  },
};

export const MONUMENT_LINES = {
  intro: [
    'Em 1867, o Amazonas se abriu aos navios do mundo inteiro. Este monumento celebra isso.',
    'São quatro barcos, um para cada continente. Descubra de onde vem cada um!',
  ],
  wrong: 'Ainda não. Olhe a pista de novo!',
  done: ['Quatro barcos, quatro lembranças.', 'Cadê teus amigos, mana? Essa noite merece foto!'],
} as const;

export const MONUMENT_NAME = 'Monumento';

/**
 * Em que lado do monumento fica cada barco; cada lado tem um ponto no mapa. As fontes não dizem qual é
 * qual: a ordem é provisória até a Delciane confirmar.
 */
export const BOAT_POINTS: Readonly<Record<Boat, string>> = {
  europa: 'barco_sul',
  africa: 'barco_oeste',
  asia: 'barco_leste',
  america: 'barco_norte',
};
