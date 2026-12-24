export interface DebugPoint {
  readonly x: number;
  readonly y: number;
}

/** Leitura do estado do jogo para testes. Só existe com `?debug` na URL. */
export interface HappyDelDebug {
  /** Chaves das cenas ativas, na ordem de desenho. */
  readonly activeScenes: readonly string[];
  /** Centro do marcador de teste no mundo; `null` fora da WorldScene. */
  readonly marker: DebugPoint | null;
  /** Canto superior esquerdo da câmera no mundo; `null` fora da WorldScene. */
  readonly camera: DebugPoint | null;
}

declare global {
  interface Window {
    readonly __HAPPYDEL__?: HappyDelDebug;
  }
}
