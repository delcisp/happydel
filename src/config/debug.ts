import type { MissionEvent } from '../data/missions';

const debugParam = new URLSearchParams(window.location.search).get('debug');

/** `?debug` na URL, com ou sem valor. */
export const DEBUG_ENABLED = debugParam !== null;

/** `?debug=asset-error` pede um arquivo inexistente para testar a tela de erro do carregamento. */
export const DEBUG_FORCE_ASSET_ERROR = debugParam === 'asset-error';

/** `?debug=nomes` escreve os nomes dos lugares no mapa. */
export const DEBUG_LABELS = debugParam === 'nomes';

const MISSION_STARTS: Readonly<Record<string, MissionEvent>> = {
  cupula: 'chamou o povo',
  monumento: 'acendeu os barcos',
  foto: 'aceitou o convite',
};
/** `?debug=cupula`, `?debug=monumento` e `?debug=foto` começam nessas missões, com as anteriores feitas. */
export const DEBUG_START_AT = MISSION_STARTS[debugParam ?? ''] ?? null;

/** `?debug=sem-abertura` vai do título direto para o Largo; com `nomes` e com o começo em uma missão também. */
export const DEBUG_SKIP_OPENING =
  debugParam === 'sem-abertura' || DEBUG_LABELS || DEBUG_START_AT !== null;
