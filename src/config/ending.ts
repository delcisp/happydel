/** Tempos e medidas do final. Distâncias em pixels do mapa. */

/** A partir desta coluna a Del já está na Rua 10 de Julho, depois das bolas de pedra da calçada. */
export const STREET_X = 1976;
/** A tela escurece no Largo e clareia na cena do final. */
export const LEAVE_FADE_MS = 400;

/** De onde a Del atravessa a rua, à esquerda do eixo do carro. */
export const CROSSING_X = -97;
/** Quanto ela espera na calçada antes de o carro aparecer. */
export const WAIT_MS = 300;

/** De onde o carro vem; fica acima da tela. */
export const PICKUP_DISTANCE = 360;
/** A freada, até parar na frente dela. */
export const PICKUP_BRAKING_MS = 1400;

/** Com ela dentro e a porta fechada, até o carro sair. */
export const BOARDED_MS = 500;
/** Depois da partida, quanto a cena fica na rua antes de passar para dentro do carro. */
export const DEPARTURE_MS = 900;
/** Dentro do carro: antes da pergunta, entre as falas e o sorriso depois da resposta. */
export const RIDE_HOME_PAUSE_MS = 900;
export const RIDE_HOME_BEAT_MS = 500;
export const RIDE_HOME_SMILE_MS = 1500;
/** A resposta é longa: o tempo de ler depois da última letra. */
export const FAREWELL_READ_MS = 1300;
/** O Largo aceso, no fim. */
export const FAREWELL_HOLD_MS = 2400;
export const FAREWELL_FADE_MS = 1200;
