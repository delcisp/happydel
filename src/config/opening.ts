/** Tempos e medidas da abertura. Distâncias em pixels do mapa, menos onde está dito outra coisa. */

// --- No mapa: o carro chega ---
/** Velocidade do carro na rua, em pixels por segundo. */
export const CAR_CRUISE_SPEED = 115;
/** De onde o carro vem: distância até a parada quando a cena abre. Fica acima da tela. */
export const CAR_ARRIVAL_DISTANCE = 420;
/** Quanto a cena fica no mapa antes de começar a dissolver para dentro do carro, ainda andando. */
export const CAR_ARRIVAL_MS = 3000;
/** Aceleração na partida, em pixels por segundo ao quadrado. */
export const CAR_DEPARTURE_ACCELERATION = 220;
/** O ponto `carro_parada` fica perto da guia; o eixo do carro fica esta distância para dentro da rua. */
export const CAR_CURB_OFFSET = 9;

/** Vista larga da chegada: Largo, rua e Paróquia. */
export const ARRIVAL_SUBJECT = { x: 1744, y: 1255, width: 720, height: 405 } as const;
/** Canto da câmera na descida, a partir do ponto `carro_parada`. */
export const TALK_CAMERA_OFFSET = { x: -181, y: -184 } as const;

export const FADE_IN_MS = 700;
/** Azul da noite de quando a tela clareia ou escurece: vermelho, verde e azul. */
export const FADE_COLOR = [15, 24, 51] as const;
/** Passagem do mapa para dentro do carro e de volta: uma cena aparece por cima da outra. */
export const DISSOLVE_MS = 500;

// --- Dentro do carro, em pixels da tela ---
/** Velocidade do que passa atrás dos vidros. */
export const RIDE_SPEED = 230;
export const RIDE_BRAKING_START_MS = 1500;
export const RIDE_STOP_MS = 2900;
/** Quanto o corpo do carro vai para a frente na freada. */
export const RIDE_LEAN = 3;
/** Até o balanço da parada acabar; só então o motorista pergunta. */
export const RIDE_MS = 3500;
/** Luzes de poste no rosto dela: começo e duração. Os intervalos são desiguais de propósito. */
export const RIDE_LIGHTS = [
  { startMs: 420, durationMs: 420 },
  { startMs: 1060, durationMs: 460 },
  { startMs: 2050, durationMs: 800 },
] as const;

/** Quanto ela olha pela janela: o Teatro, o olhar desliza e para no Largo pelo resto do tempo. */
export const WINDOW_LOOK_MS = 6000;
export const WINDOW_PAN = { startMs: 900, durationMs: 3600 } as const;
/** Silêncio antes da resposta: pisca e depois sorri. */
export const SILENCE_MS = 1000;
export const SILENCE_BLINK = { startMs: 260, endMs: 420 } as const;
export const SILENCE_SMILE_MS = 520;

export const LETTER_MS = 70;
export const MOUTH_FRAME_MS = 130;
/** A boca se mexe pelo menos este tempo, porque as falas são curtas. */
export const MIN_TALK_MS = 900;
export const LINE_MS = 2000;

// --- No mapa: ela desce e anda até o Largo ---
export const BEAT_MS = 200;
export const DOOR_FRAME_MS = 130;
/** Tempo que a Del leva para se levantar do banco. */
export const GET_OUT_MS = 500;
/** Quanto depois de o carro partir ela começa a andar. */
export const CAR_LEAVING_MS = 1350;
/** Já fora da câmera, o carro vai para esta distância, para não aparecer quando ela se afastar. */
export const CAR_GONE_DISTANCE = 600;

/** Distâncias do eixo do carro, para a direita: sentada, de pé atrás da porta e já na calçada. */
export const SEATED_X = 14;
export const DOOR_X = 34;
export const SIDEWALK_X = 58;
/** Onde ela pisa ao descer, a partir da frente do carro. */
export const DOOR_Y = -48;
/** Quanto a figura fica mais baixa sentada. */
export const SEATED_DROP = 14;
/** Coluna em que ela sai da linha reta para passar pela frente do poste. */
export const WALK_TURN_X = 1890;

export const CAMERA_FOLLOW_MS = 1200;
/** Câmera afastada no fim: passagem, para ir e para voltar, e o tempo parada no Largo. */
export const REVEAL_MOVE_MS = 800;
export const REVEAL_HOLD_MS = 1200;

export const LETTERBOX_HEIGHT = 20;
export const LETTERBOX_MS = 500;
