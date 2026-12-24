# Bugs

Estado: Etapa 2, verificação de 23/12/2026, na versão de produção (`npm run preview`), Chromium 159 sem janela, Linux.

Nenhum bug impede o uso da Etapa 2. BUG-01 e BUG-04 foram corrigidos e têm teste automático, mas faltam confirmar em monitor e Mac reais. BUG-02 e BUG-03 continuam abertos: o primeiro só afeta computador sem WebGL; o segundo será decidido na Etapa 3, com o movimento da Del.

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

## BUG-03: abaixo de uns 15 quadros por segundo, o marcador anda mais devagar
- **Gravidade:** baixa hoje; vale decidir na Etapa 3, porque a Del pode herdar o cálculo.
- **Passos:** ocupar o processador a cada quadro e segurar uma seta.
- **Esperado:** 96 px/s em qualquer taxa de quadros.
- **Obtido:**

| Quadros por segundo | Velocidade (px/s) |
| --- | --- |
| 60 | 96 |
| 27 | 96 |
| 19 | 96 |
| 14 | 82 |
| 10 | 33 |
| 6 | 10 |

- **Causa provável:** a suavização do tempo entre quadros do Phaser (`TimeStep.smoothDelta`). Ela também evita saltos depois de um travamento: com 1,5 s de travamento o marcador andou só 10 px.

## BUG-04: no macOS, Command + letra pode deixar o marcador andando sozinho (corrigido, a confirmar em um Mac)
- **Gravidade:** média, se confirmado.
- **Passos:** na tela de teste, em um Mac, apertar Command + A (ou W, S, D) e soltar as duas teclas.
- **Esperado:** o marcador para ao soltar.
- **Obtido na simulação:** o marcador continua andando até a tecla ser apertada de novo ou a janela perder o foco.
- **Como foi visto:** eventos enviados por script, imitando o macOS, que não avisa quando a letra é solta com Command apertado. **Não foi testado em um Mac.**
- **Relacionado:** Ctrl + S no Windows e no Linux também move o marcador enquanto a tecla está apertada, mas ele para ao soltar.
