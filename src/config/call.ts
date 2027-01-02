import type { Point } from '../systems/collision';

interface Guest {
  /** Onde a pessoa está no mapa. */
  readonly from: Point;
  /** Caminho até o lugar dela no público, um eixo por vez. */
  readonly path: readonly Point[];
}

/** Quem a Del chama: figurantes do mapa, espalhados pelo Largo. */
export const GUESTS: readonly Guest[] = [
  {
    from: { x: 1672, y: 1252 },
    path: [{ x: 1672, y: 1248 }, { x: 856, y: 1248 }, { x: 856, y: 772 }, { x: 624, y: 772 }],
  },
  {
    from: { x: 1680, y: 1728 },
    path: [{ x: 1680, y: 1192 }, { x: 600, y: 1192 }, { x: 600, y: 772 }],
  },
  {
    from: { x: 1136, y: 1472 },
    path: [{ x: 888, y: 1472 }, { x: 888, y: 772 }, { x: 536, y: 772 }],
  },
  {
    from: { x: 832, y: 1008 },
    path: [{ x: 832, y: 772 }, { x: 512, y: 772 }],
  },
];

/** Quem chega quando a praça enche. `person` é a linha da folha dos figurantes. */
export const LATECOMERS: readonly (Point & { readonly person: number })[] = [
  { x: 488, y: 732, person: 15 },
  { x: 488, y: 772, person: 1 },
  { x: 522, y: 800, person: 16 },
  { x: 656, y: 620, person: 18 },
  { x: 658, y: 684, person: 2 },
  { x: 660, y: 748, person: 14 },
  { x: 682, y: 644, person: 17 },
  { x: 684, y: 708, person: 3 },
  { x: 686, y: 772, person: 19 },
];

/** Distância entre os pés para chamar alguém. */
export const GUEST_DISTANCE = 44;
/** Quem está ao lado de uma pessoa chamada conversava com ela. */
export const GUEST_PARTNER_DISTANCE = 30;
/** Até esta distância do ponto `publico`, a tecla E é do público. */
export const CROWD_DISTANCE = 30;
/** Quem chegou só passa a barrar a Del com ela a esta distância. */
export const SETTLE_DISTANCE = 32;
/** Quanto a plateia animada pula, em pixels. */
export const CHEER_HOP_PX = 2;

/** Onde a luz da cúpula é somada: no mapa e na vista do telescópio. */
export const DOME_LIGHT = { x: 1328, y: 342 } as const;
export const DOME_VIEW_LIGHT = { x: 124, y: -4 } as const;
export const DOME_FADE_MS = 1200;
