import type { HeardLevel } from '../systems/soundMix';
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

/** Estado da abertura ou do final. */
export interface DebugCutscene {
  /** Chão no meio da frente do carro. */
  readonly car: DebugPoint;
  /** `null` enquanto ela está dentro do carro. */
  readonly del: DebugPlayer | null;
  readonly camera: DebugCamera;
  /** Fala na tela. */
  readonly line: string | null;
  /** Cena ilustrada na tela; `null` no mapa. */
  readonly view: OpeningViewName | null;
}

/** Um figurante, com os pés no ponto dado. */
export interface DebugExtra extends DebugPoint {
  /** Quadro mostrado, na folha. */
  readonly frame: number;
  /** Fora da câmera ele não é desenhado, e `frame` fica parado. */
  readonly isVisible: boolean;
  /** Cor da luz que recebe, em `0xrrggbb`. */
  readonly light: number;
}

/** Conversas: ids dos NPCs, como em `src/data/npcs.ts`. */
export interface DebugTalk {
  /** Com quem a Del conversa e a escolha marcada. */
  readonly conversation: { readonly id: string; readonly page: number; readonly selected: number } | null;
  /** Quem está com o indicador da tecla E. */
  readonly prompted: string | null;
  /** Quem está dizendo "Oi!". */
  readonly greeters: readonly string[];
}

/** O telescópio: indicador da tecla E e a vista. */
export interface DebugTelescope {
  readonly isPrompted: boolean;
  readonly isOpen: boolean;
  /** 0 é a vista fechada e 1, a tela toda. */
  readonly progress: number;
}

/** Quem a Del chama para o show. */
export interface DebugCall {
  /** Se a tecla E é de alguém desta missão. */
  readonly isPrompted: boolean;
  readonly called: number;
  readonly isDomeLit: boolean;
}

/** Os barcos do monumento. */
export interface DebugMonument {
  /** Se a tecla E é de um barco. */
  readonly isPrompted: boolean;
  /** Os já acesos, na ordem dos acertos. */
  readonly lit: readonly string[];
}

/** A foto com os amigos. */
export interface DebugPhoto {
  /** Se a tecla E é de quem tira a foto. */
  readonly isPrompted: boolean;
  readonly isBusy: boolean;
  /** 0 é a foto fora da tela e 1, no lugar. */
  readonly progress: number;
  /** Onde está cada amigo. */
  readonly friends: readonly DebugPoint[];
}

/** Os sons do Largo. */
export interface DebugSound {
  /** Se o navegador já deixou ligar o som; `null` sem Web Audio. */
  readonly contextState: AudioContextState | null;
  readonly isMuted: boolean;
  /** Um por arquivo que carregou, na ordem de chegada. */
  readonly channels: readonly (HeardLevel & {
    readonly key: string;
    readonly isPlaying: boolean;
  })[];
  /** Os sons de uma vez só: quantas vezes cada um já tocou. */
  readonly played: Readonly<Record<string, number>>;
}

/** Leitura do estado do jogo para testes. Só existe com `?debug` na URL. */
export interface HappyDelDebug {
  /** Chaves das cenas ativas, na ordem de desenho. A dos sons fica de fora: está sempre ativa. */
  readonly activeScenes: readonly string[];
  /** `null` fora da abertura. */
  readonly opening: DebugCutscene | null;
  /** `null` fora do final. */
  readonly ending: DebugCutscene | null;
  /** `null` fora da WorldScene. */
  readonly player: DebugPlayer | null;
  /** Cor da luz que a Del recebe, em `0xrrggbb`; `null` fora da WorldScene. */
  readonly playerLight: number | null;
  /** `null` fora da WorldScene. */
  readonly camera: DebugCamera | null;
  /** `null` fora da WorldScene. */
  readonly talk: DebugTalk | null;
  /** Figurantes, na ordem do mapa; `null` fora da WorldScene. */
  readonly extras: readonly DebugExtra[] | null;
  /** `null` fora da WorldScene. */
  readonly violinist: DebugExtra | null;
  /** `null` fora da WorldScene. */
  readonly telescope: DebugTelescope | null;
  /** `null` fora da WorldScene. */
  readonly call: DebugCall | null;
  /** `null` fora da WorldScene. */
  readonly monument: DebugMonument | null;
  /** `null` fora da WorldScene. */
  readonly photo: DebugPhoto | null;
  /** `null` antes da tela inicial. */
  readonly sound: DebugSound | null;
  /** Dica do passo atual e a missão que acabou de terminar; `null` fora da WorldScene. */
  readonly mission: { readonly hint: string | null; readonly completed: string | null } | null;
  /** Chamada de barraca na tela agora; `null` se todos estão calados. */
  readonly vendorCall: { readonly line: string; readonly isNear: boolean } | null;
}

declare global {
  interface Window {
    readonly __HAPPYDEL__?: HappyDelDebug;
  }
}
