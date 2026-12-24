const debugParam = new URLSearchParams(window.location.search).get('debug');

/** `?debug` na URL, com ou sem valor. */
export const DEBUG_ENABLED = debugParam !== null;

/** `?debug=asset-error` pede um arquivo inexistente para testar a tela de erro do carregamento. */
export const DEBUG_FORCE_ASSET_ERROR = debugParam === 'asset-error';

/** `?debug=luz` liga o protótipo de luz noturna. */
export const DEBUG_LIGHT = debugParam === 'luz';
