// Aviso de carga, fora do jogo: precisa funcionar quando o arquivo do jogo não chega ou vem cortado.
// Os textos e os estados ficam em index.html; o jogo muda o estado em src/ui/pageNotice.ts.
(() => {
  const DEMORA_MS = 30000;
  const aviso = document.getElementById('aviso');
  if (!aviso) {
    return;
  }
  const estaCarregando = () => !aviso.hidden && aviso.dataset.estado !== 'falha';
  // Na captura: o erro de um <script> que não chegou não sobe até a janela.
  window.addEventListener(
    'error',
    ({ target }) => {
      if (estaCarregando() && (target === window || target instanceof HTMLScriptElement)) {
        aviso.dataset.estado = 'falha';
      }
    },
    true,
  );
  window.setTimeout(() => {
    if (estaCarregando()) {
      aviso.dataset.estado = 'demora';
    }
  }, DEMORA_MS);
})();
