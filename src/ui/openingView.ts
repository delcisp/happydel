/** Cena ilustrada em tela cheia, por cima do mapa. */
export interface OpeningView {
  step(elapsedMs: number, isDelTalking: boolean): void;
  destroy(): void;
}

/** `cabin` é a Del dentro do carro e `window`, o que ela vê pela janela. */
export type OpeningViewName = 'cabin' | 'window';
