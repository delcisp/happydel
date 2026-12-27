/** Distância entre os pés da Del e o telescópio para a tecla E aparecer, em pixels. */
export const TELESCOPE_DISTANCE = 48;

/** Altura do telescópio no mapa, da linha do chão à ponta; o indicador fica em cima. */
export const TELESCOPE_HEIGHT = 54;

/** Com a vista aberta, o som é o de quem está aqui, em frente ao Teatro. */
export const VIEW_LISTENER = { x: 1504, y: 1000 } as const;

/** Tempo para a luneta se abrir até a tela toda, e para se fechar. */
export const VIEW_TRANSITION_MS = 550;

/** Brilho das luzes da vista: vai e volta entre os dois valores. */
export const VIEW_GLOW = { min: 0.35, max: 1, periodMs: 4200 } as const;
