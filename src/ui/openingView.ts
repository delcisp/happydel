import type Phaser from 'phaser';

/** Cena ilustrada em tela cheia, por cima do mapa. */
export interface OpeningView {
  readonly container: Phaser.GameObjects.Container;
  step(elapsedMs: number, isDelTalking: boolean): void;
}

/**
 * `ride`: dentro do carro, chegando; `window`: o que ela vê pela janela; `answer`: ela responde;
 * `home`: a volta.
 */
export type OpeningViewName = 'ride' | 'window' | 'answer' | 'home';
