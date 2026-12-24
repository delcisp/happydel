export interface ImageAsset {
  readonly key: string;
  /** Caminho a partir de `public/`, sem barra inicial. */
  readonly path: string;
}

/** Imagens carregadas pela PreloadScene. Vazia na Etapa 2: ainda não há arte. */
export const IMAGE_ASSETS: readonly ImageAsset[] = [];
