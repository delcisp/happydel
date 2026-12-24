/** Duração do afastamento e da volta da câmera nas vistas do mapa. */
export const VISTA_TRANSITION_MS = 800;

/** Quanto a Del precisa se afastar da zona para a câmera voltar; evita ir e vir na borda. */
export const VISTA_EXIT_MARGIN = 32;

/** Vistas em que a câmera se afasta menos: o Teatro precisa parecer enorme (Delciane, 24/12/2026). */
export const CLOSE_VISTAS: readonly string[] = ['teatro'];

/** Espaço mínimo entre a Del e a borda da tela na vista, em pixels do mapa. */
export const VISTA_FIGURE_MARGIN = 8;
