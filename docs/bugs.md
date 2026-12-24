# Bugs

BUG-01, BUG-02 e BUG-04: verificação da Etapa 2, em 23/12/2026. BUG-03, BUG-05 e BUG-06: Etapa 3, em 24/12/2026. Tudo na versão de produção (`npm run preview`), Chromium 159 sem janela, Linux.

Nenhum bug impede o uso. BUG-01, BUG-03 e BUG-04 foram corrigidos e têm teste automático; falta confirmar o BUG-01 em um monitor real e o BUG-04 em um Mac. O BUG-02 continua aberto e só afeta computador sem WebGL. BUG-05 e BUG-06 foram corrigidos.

## BUG-01: em tela cheia com escala de 175%, o jogo fica um tamanho menor do que caberia (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** janela de 1920 × 1080 pixels físicos com a tela do sistema em 175% (ou zoom do navegador em 110%); abrir o jogo.
- **Esperado:** canvas de 1920 × 1080 físicos (4x), como acontece em 100%, 125% e 150%.
- **Obtido:** 1440 × 810 (3x), com borda azul em volta.
- **Causa:** `BootScene` usa `clientWidth`, que o navegador arredonda (1097,14 vira 1097); a conta dá 3,9999 e é arredondada para 3.
- **Como foi visto:** janela simulada com um `iframe` de largura fracionária. Falta confirmar em um monitor real.
- **Relacionado:** com zoom de 110%, cerca de 1,7% dos pixels do jogo saem com um pixel físico a mais ou a menos. As cores continuam certas, sem borrão.

## BUG-02: sem WebGL, o texto das teclas fica ilegível
- **Gravidade:** baixa (só em computador ou navegador sem WebGL).
- **Passos:** abrir o jogo com o WebGL indisponível (simulado, fazendo `getContext('webgl')` devolver `null`).
- **Esperado:** "Enter" em vinho sobre a tecla creme.
- **Obtido:** "Enter" em branco sobre creme, quase invisível. O resto do título aparece, com todos os textos em branco puro.
- **Causa:** a cor da fonte vem de `setTint`, que não tem efeito no modo Canvas do Phaser.

## BUG-03: abaixo de uns 15 quadros por segundo, o movimento ficava mais lento (corrigido na Etapa 3)
- **Gravidade:** baixa.
- **Passos:** ocupar o processador a cada quadro e segurar uma seta.
- **Causa:** a suavização do tempo entre quadros do Phaser (`TimeStep.smoothDelta`), que troca intervalos longos por um valor menor.
- **Correção:** o movimento usa o tempo real entre quadros (`rawDelta`), com teto de 250 ms por quadro. Depois de um travamento a Del avança no máximo 20 px.
- **Limite que fica:** abaixo de 4 quadros por segundo ela ainda anda mais devagar, por causa do teto.
- **Teste automático:** velocidade a ~8 quadros por segundo e travamento de 1,5 s, em `tests/e2e/movement.spec.ts`.

| Quadros por segundo | Antes (esperado 96 px/s) | Agora (esperado 80 px/s) |
| --- | --- | --- |
| 27 a 29 | 96 | 80 |
| 14 a 16 | 82 | 80 |
| 10 a 11 | 33 | 80 |
| 6 | 10 | 80 |
| 5 | não medido | 80 |

## BUG-04: no macOS, Command + letra pode deixar o marcador andando sozinho (corrigido, a confirmar em um Mac)
- **Gravidade:** média, se confirmado.
- **Passos:** na tela de teste, em um Mac, apertar Command + A (ou W, S, D) e soltar as duas teclas.
- **Esperado:** o marcador para ao soltar.
- **Obtido na simulação:** o marcador continua andando até a tecla ser apertada de novo ou a janela perder o foco.
- **Como foi visto:** eventos enviados por script, imitando o macOS, que não avisa quando a letra é solta com Command apertado. **Não foi testado em um Mac.**
- **Relacionado:** Ctrl + S no Windows e no Linux também move o marcador enquanto a tecla está apertada, mas ele para ao soltar.

## BUG-05: nas bordas esquerda e direita, a Del fica com até 4 px cortados (corrigido)
- **Gravidade:** baixa (visual; a área de teste sai na Etapa 4).
- **Passos:** na tela de teste, andar até a borda esquerda e apertar para baixo; repetir na borda direita.
- **Esperado:** figura inteira na tela, como diz o comentário de `TEST_BOUNDS`.
- **Obtido:** na borda esquerda, virada para baixo, somem 3 px da bolsa e do cabelo; na direita, 2 px do cabelo. Virada para a esquerda junto à borda direita, somem de 3 a 4 px do cabelo.
- **Causa:** a folga de `TEST_BOUNDS` (`WorldScene.ts`) é de 10 px, mas a figura chega a 14 px para cada lado do eixo dos pés.
- **Correção:** folga de 14 px.

## BUG-06: o título ainda diz "Etapa 2 · tela de teste" (corrigido)
- **Gravidade:** baixa (texto).
- **Passos:** abrir o jogo e olhar o canto superior esquerdo do título.
- **Esperado:** "Etapa 3".
- **Causa:** texto fixo em `src/ui/titleScreen.ts`, linha 21.
