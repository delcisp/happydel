interface CallTalk {
  /** O convite da Del. */
  readonly invite: string;
  readonly story: string;
  /** O que a pessoa diz ao sair andando. */
  readonly leave: string;
}

/**
 * Falas da missão da cúpula, cópia letra por letra de GAME_DESIGN.md. Seguem a ordem das chamadas, seja
 * quem for a pessoa.
 */
export const CALL_TALKS: readonly CallTalk[] = [
  {
    invite: 'A cúpula acendeu! Bora pro show?',
    story: 'O Marcos te contou do Teatro? Pois em 2005 começou um projeto de música aqui fora, às quartas.',
    leave: 'Bora! Já tô indo!',
  },
  {
    invite: 'Olha a cúpula acesa! Hoje tem espetáculo!',
    story: 'Eram umas dez pessoas ouvindo bossa nova. Depois veio samba, choro, reggae... e mais gente!',
    leave: 'Esse eu não perco por nada!',
  },
  {
    invite: 'Tô chamando todo mundo pro show. Vem!',
    story: 'Aí até a ópera veio pra praça, de graça! Umas quatro mil pessoas assistiram.',
    leave: 'Guarda um lugar pra mim!',
  },
  {
    invite: 'Só falta tu! Bora?',
    story: 'E num Réveillon foram mais de 28 mil!',
    leave: 'Hoje a gente enche essa praça de novo!',
  },
];

/** Alguém do público, com a praça cheia. */
export const CROWD_TALK = [
  'Olha como encheu! Foi tu que chamou todo mundo, mana!',
  'Agora vai ver o monumento ali no meio. Ele também tem história pra contar!',
] as const;

/** Ninguém aqui tem nome: é gente que estava por perto. */
export const PASSERBY_NAME = 'Pessoa';
export const AUDIENCE_NAME = 'Público';
