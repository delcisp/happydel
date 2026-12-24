import type { Direction } from '../systems/walk';
import type { OpeningViewName } from '../ui/openingView';

export interface DebugPoint {
  readonly x: number;
  readonly y: number;
}

/** Posição dos pés da Del no mundo, em pixels inteiros, e o que ela está fazendo. */
export interface DebugPlayer extends DebugPoint {
  readonly direction: Direction;
  readonly isWalking: boolean;
}

/** Trecho do mundo que a câmera mostra: canto superior esquerdo e tamanho, em pixels do mapa. */
export interface DebugCamera extends DebugPoint {
  readonly width: number;
  readonly height: number;
}

/** Estado da abertura. */
export interface DebugOpening {
  /** Chão no meio da frente do carro. */
  readonly car: DebugPoint;
  /** `null` enquanto ela está dentro do carro. */
  readonly del: DebugPlayer | null;
  /** Fala na tela. */
  readonly line: string | null;
  /** Cena ilustrada na tela; `null` no mapa. */
  readonly view: OpeningViewName | null;
  /** Volume do som de fundo, de 0 a 1. */
  readonly murmurVolume: number;
  readonly camera: DebugCamera;
}

/** Leitura do estado do jogo para testes. Só existe com `?debug` na URL. */
export interface HappyDelDebug {
  /** Chaves das cenas ativas, na ordem de desenho. */
  readonly activeScenes: readonly string[];
  /** `null` fora da abertura. */
  readonly opening: DebugOpening | null;
  /** `null` fora da WorldScene. */
  readonly player: DebugPlayer | null;
  /** Cor da luz que a Del recebe, em `0xrrggbb`; `null` fora da WorldScene. */
  readonly playerLight: number | null;
  /** `null` fora da WorldScene. */
  readonly camera: DebugCamera | null;
}

declare global {
  interface Window {
    readonly __HAPPYDEL__?: HappyDelDebug;
  }
}
