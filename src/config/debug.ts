const debugParam = new URLSearchParams(window.location.search).get('debug');

/** `?debug` na URL, com ou sem valor. */
export const DEBUG_ENABLED = debugParam !== null;

/** `?debug=asset-error` pede um arquivo inexistente para testar a tela de erro do carregamento. */
export const DEBUG_FORCE_ASSET_ERROR = debugParam === 'asset-error';

/** `?debug=nomes` escreve os nomes dos lugares no mapa. */
export const DEBUG_LABELS = debugParam === 'nomes';

/** `?debug=sem-abertura` vai do título direto para o Largo; com `nomes` também, para conferir o mapa. */
export const DEBUG_SKIP_OPENING = debugParam === 'sem-abertura' || DEBUG_LABELS;
