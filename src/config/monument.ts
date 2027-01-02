/** Distância entre os pés da Del e a frente de um barco para a tecla E aparecer, em pixels. */
export const BOAT_DISTANCE = 40;

/** A luz no chão do lado de trás é mais larga, para aparecer dos dois lados da estátua que a cobre. */
export const SPOT_WIDTH = 34;
export const HIDDEN_SPOT = { point: 'barco_norte', width: 88 } as const;

/** Do ponto no chão ao barco, no pedestal. O de trás não se vê: a luz dele passa por cima do pedestal. */
export const BOAT_OFFSETS: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {
  barco_sul: { x: 0, y: -98 },
  barco_norte: { x: 0, y: 36 },
  barco_oeste: { x: 46, y: -18 },
  barco_leste: { x: -46, y: -18 },
};
