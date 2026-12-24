/** Tempos e medidas da abertura. Distâncias em pixels do mapa. */

/** Velocidade do carro na rua, em pixels por segundo. */
export const CAR_CRUISE_SPEED = 170;
/** De onde o carro vem: distância até a parada quando a cena abre. Fica acima da tela. */
export const CAR_ARRIVAL_DISTANCE = 500;
/** Trecho final em que ele freia por igual. */
export const CAR_BRAKING_DISTANCE = 210;
/** Aceleração na partida, em pixels por segundo ao quadrado. */
export const CAR_DEPARTURE_ACCELERATION = 110;
/** O ponto `carro_parada` fica perto da guia; o eixo do carro fica esta distância para dentro da rua. */
export const CAR_CURB_OFFSET = 9;

/** Vista larga da chegada: Largo, rua e Paróquia. */
export const ARRIVAL_SUBJECT = { x: 1744, y: 1255, width: 720, height: 405 } as const;
/** Canto da câmera na conversa, a partir do ponto `carro_parada`: deixa o carro acima da caixa de fala. */
export const TALK_CAMERA_OFFSET = { x: -181, y: -184 } as const;
export const CAMERA_CLOSE_IN_MS = 2400;
export const CAMERA_FOLLOW_MS = 1600;

export const FADE_IN_MS = 700;
export const BEAT_MS = 450;
export const DOOR_FRAME_MS = 130;
/** Tempo que a Del leva para se levantar do banco. */
export const GET_OUT_MS = 500;
/** Quanto depois de o carro partir ela começa a andar. */
export const CAR_LEAVING_MS = 2000;

/** Distâncias do eixo do carro, para a direita: sentada, de pé atrás da porta e já na calçada. */
export const SEATED_X = 14;
export const DOOR_X = 34;
export const SIDEWALK_X = 58;
/** Quanto a figura fica mais baixa sentada. */
export const SEATED_DROP = 14;

/** Escurecer e clarear na troca entre o mapa e a cena dentro do carro. */
export const CABIN_FADE_MS = 450;
/** Tempo em que a cena aparece antes da primeira fala. */
export const CABIN_LOOK_MS = 900;
/** Quanto tempo ela olha a praça pela janela. */
export const WINDOW_LOOK_MS = 5200;

/** Volume do som de fundo em cada momento, de 0 a 1: leve no carro e mais claro na rua. */
export const MURMUR_VOLUME = { cabin: 0.12, window: 0.34, answer: 0.16, street: 0.28, largo: 0.38 } as const;
/** Tempo da travessia até o Largo, em que o som vai crescendo. */
export const CROSSING_MS = 5000;
export const MURMUR_FADE_MS = 1200;

/** Quanto a Del continua sorrindo depois de responder. */
export const CABIN_SMILE_MS = 700;

export const LETTER_MS = 70;
export const MOUTH_FRAME_MS = 130;
/** A boca se mexe pelo menos este tempo, porque as falas são curtas. */
export const MIN_TALK_MS = 900;
export const LINE_MS = 2600;

export const LETTERBOX_HEIGHT = 20;
export const LETTERBOX_MS = 500;
