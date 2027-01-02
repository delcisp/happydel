# Bugs

BUG-01, BUG-02 e BUG-04: verificação da Etapa 2, em 23/12/2026. BUG-03, BUG-05 e BUG-06: Etapa 3, em 24/12/2026. BUG-07 a BUG-09: planta em blocos da Etapa 4, em 24/12/2026. BUG-10 a BUG-12: arte do mapa da Etapa 4, em 24/12/2026. Tudo na versão de produção (`npm run preview`), Chromium 159 sem janela, Linux.

Nenhum bug impede o uso. BUG-01, BUG-03 e BUG-04 foram corrigidos e têm teste automático; falta confirmar o BUG-01 em um monitor real e o BUG-04 em um Mac. Todos os outros também foram corrigidos; o BUG-12 e o BUG-02, na Etapa 8, em 27/12/2026.

## BUG-01: em tela cheia com escala de 175%, o jogo fica um tamanho menor do que caberia (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** janela de 1920 × 1080 pixels físicos com a tela do sistema em 175% (ou zoom do navegador em 110%); abrir o jogo.
- **Esperado:** canvas de 1920 × 1080 físicos (4x), como acontece em 100%, 125% e 150%.
- **Obtido:** 1440 × 810 (3x), com borda azul em volta.
- **Causa:** `BootScene` usa `clientWidth`, que o navegador arredonda (1097,14 vira 1097); a conta dá 3,9999 e é arredondada para 3.
- **Como foi visto:** janela simulada com um `iframe` de largura fracionária. Falta confirmar em um monitor real.
- **Relacionado:** com zoom de 110%, cerca de 1,7% dos pixels do jogo saem com um pixel físico a mais ou a menos. As cores continuam certas, sem borrão.

## BUG-02: sem WebGL, o texto das teclas fica ilegível (corrigido)
- **Gravidade:** baixa (só em computador ou navegador sem WebGL).
- **Passos:** abrir o jogo com o WebGL indisponível (simulado, fazendo `getContext('webgl')` devolver `null`).
- **Esperado:** "Enter" em vinho sobre a tecla creme.
- **Obtido:** "Enter" em branco sobre creme, quase invisível. O resto do título aparece, com todos os textos em branco puro.
- **Causa:** a cor da fonte vem de `setTint`, que não tem efeito no modo Canvas do Phaser.
- **Correção:** cada cor tem a própria fonte, já pintada. Atingia também a escolha marcada nas conversas e o rodapé do postal.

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

## BUG-07: atrás de objetos altos, a Del aparece pela metade na frente deles (corrigido)
- **Gravidade:** média (visual). Não trava nem atravessa a colisão.
- **Passos:** andar até logo atrás (acima, na tela) de uma das duas barracas (-66, 98,9) e (-60, 98,9), do quiosque a leste (28, 57,6), do quiosque menor (-38, 100,4), de um poste (3,5, 53,9) ou de um tronco (14,5, 53,9). Posições em metros da planta.
- **Esperado:** o objeto cobre a Del, que está atrás dele.
- **Obtido:** nas barracas, o toldo cobre o tronco e a cabeça, mas pernas e pés aparecem por cima do painel escuro; nos quiosques, os pés aparecem sobre o telhado. No poste, o cano passa na frente do rosto e por trás do corpo. No tronco, as pernas aparecem na frente.
- **Causa provável:** em `gerar_planta.py`, uma ou mais linhas desses objetos vão para `blocos_baixo` acima da base que tem colisão. A Del pisa nelas e é desenhada por cima; só o que está em `blocos_alto` a cobre.
- **Correção:** esses objetos saíram das camadas de tiles. Cada um é desenhado pela linha do chão em que se apoia, assim como a Del.
- **Reteste em 24/12/2026:** certo atrás e na frente de barracas, quiosques, poste, tronco, guarda-sol, monumento, palco e banco, em capturas ampliadas.

## BUG-08: terrenos azuis entre prédios parecem chão, mas são parede (corrigido)
- **Gravidade:** baixa (visual, só da planta).
- **Passos:** na Rua Barroso, ir a (-73, -3,5) e apertar para cima; ou ir a (-71,4, 63), abaixo do Tambaqui, e apertar para a esquerda.
- **Esperado:** algo visível que explique a parada.
- **Obtido:** ela para diante de um piso azul liso, com a mesma malha das calçadas. Acontece também em (51, 4 a 6), (-47 a -37, 114) e (29 a 35, 114).
- **Causa provável:** a cor `lote` do fundo tem colisão, mas nenhum muro ou objeto por cima.
- **Correção:** esses terrenos têm mureta na beirada e telhado atrás.

## BUG-09: placas de nome cobrem a Del, e a da mesa fica longe da mesa (corrigido)
- **Gravidade:** baixa (as placas são só da planta).
- **Passos:** parar em (14, 68,7), sobre "Del começa aqui"; ir até a mesa dos amigos.
- **Esperado:** placa ao lado do lugar, fora de onde a Del anda.
- **Obtido:** a placa tapa as pernas dela (também em "Público" e "Caipirinha da Morena"); "Mesa dos amigos" está no meio da rua, uns 7 m abaixo da mesa.
- **Causa:** posições de `ROTULOS` em `largo_dados.py`; as placas são desenhadas por cima de tudo.
- **Correção:** as placas ficam no chão, embaixo da Del.
- **Reteste em 24/12/2026:** nenhuma placa cobre mais a Del. A da mesa continua 5,5 m abaixo da mesa, já no asfalto, e "Del começa aqui" fica 5 m à esquerda e 2 m abaixo de onde ela aparece. Cosmético, só da planta.

## BUG-10: bancos e lixeiras escondidos atrás de copas barram a Del sem motivo visível (corrigido)
- **Gravidade:** média (colisão invisível). Dá para contornar.
- **Passos:** ir a (18,5, 80,6) e apertar para a direita; ou ir a (22,5, 73,3) e apertar para cima; ou ir a (-1,5, 50) e apertar para baixo.
- **Esperado:** algo visível que explique a parada.
- **Obtido:** ela para em (21,6, 80,6), (22,5, 71,5) e (-1,5, 53) atrás da copa, sem nada à vista.
- **Onde:** totalmente tapados: bancos em (22,5, 69), (22,5, 79) e (23,5, 94); lixeiras em (-11,5, 52), (-8,5, 52), (-1,5, 54) e (-30,5, 100). Quase: lixeira em (2,5, 52), 6% visível, e banco em (22,5, 101), 20%.
- **Causa:** a copa tem uns 90 px de altura e a base do banco ou da lixeira fica de 2 a 5 m atrás do tronco.

## BUG-11: a coluna do monumento termina cortada reta (corrigido)
- **Gravidade:** média (visual, no centro da praça).
- **Passos:** ir a (-6,8, 67,5) e olhar para o topo da coluna, em (-2,5, 67).
- **Esperado:** um topo desenhado. O remate depende da Delciane, mas a coluna precisa de um fim.
- **Obtido:** o fuste acaba em linha reta, sem contorno nem capitel, na mesma altura da borda do piso redondo. Parece um caminho no chão ou uma imagem cortada.

## BUG-12: a Del some inteira atrás do palco (corrigido)
- **Gravidade:** baixa (visual).
- **Atualização em 24/12/2026:** o palco mudou de lugar. O problema continua logo ao norte dele, agora perto de (-52,5, -1).
- **Passos:** dar a volta por trás do palco e parar em (-52,5, -1).
- **Esperado:** dar para saber onde ela está.
- **Obtido:** ela some por completo em uma faixa de uns 8 por 3 m, a maior do mapa. Também some, em áreas menores, atrás das três árvores grandes, como em (-36,8, 83), e da estátua do monumento, em (-2,6, 72).
- **Correção:** a faixa atrás do palco ficou fechada, e a cabeça dela sempre aparece. Uma árvore que a esconde inteira fica meio transparente, e desde 02/01/2027 o monumento também.

## BUG-13: guarda-sóis dos bares sem mesa à vista, e a Del coberta entre eles (corrigido)
- **Gravidade:** média (visual).
- **Passos:** andar pela calçada da Rua Costa Azevedo em frente aos três bares.
- **Esperado:** ver as mesas e a Del.
- **Obtido:** o toldo tapa as mesas, e a Del fica entre o guarda-sol e o toldo.
- **Correção:** mesas 1 m mais perto da rua, toldo mais curto e a faixa embaixo dele fechada.

## BUG-14: em janela de 1440 × 810, a ponta da cúpula do Teatro sai da tela (corrigido)
- **Gravidade:** média (visual).
- **Passos:** na vista do Teatro, descer até y = 784 do mapa.
- **Correção:** zona da vista 2 m mais curta, para a câmera voltar antes disso.

## BUG-15: de frente para a mesa dos amigos, a tecla E escolhia o Wesley (corrigido)
- **Gravidade:** média.
- **Passos:** parar embaixo da mesa, na frente de Beatriz Lorena ou de Isabele, e apertar E.
- **Correção:** a conversa vale para quem está para onde a Del olha, e o alcance passou de 48 para 56 px.

## BUG-16: o carro treme de leve na tela enquanto freia e a câmera se aproxima (corrigido)
- **Gravidade:** baixa (visual). Abertura da Etapa 6, em 24/12/2026.
- **Passos:** abrir em 1920 × 1080, apertar Enter e olhar o carro entre 3,3 e 4 s de cena.
- **Esperado:** o carro desce na tela sem voltar.
- **Obtido:** ele volta para cima 23 vezes em cerca de 0,8 s, no máximo 1,3 pixel da tela por vez (1,4 em 1440 × 810 e 0,6 em 960 × 540). Medido pela posição do carro e da câmera a cada quadro.
- **Causa provável:** `Car.driveTo` arredonda o carro para pixel inteiro do mapa, e a câmera anda em fração de pixel durante a aproximação. No fim da freada o carro fica parado por alguns quadros e a câmera não.
- **Correção:** o carro só é arredondado quando a câmera está no zoom normal. Medido de novo em 1920 × 1080: nenhum recuo em 333 quadros.

## BUG-17: emenda vertical nas árvores atrás do vidro traseiro (corrigido)
- **Gravidade:** baixa (visual). Abertura da Etapa 6, em 24/12/2026, como o BUG-18 e o BUG-19.
- **Passos:** abrir em 1920 × 1080, apertar Enter e olhar o vidro à direita da Del entre 3,3 e 3,9 s de cena.
- **Esperado:** a rua desfocada passa sem corte.
- **Obtido:** uma linha vertical reta corta copa e luzes e anda para a direita até sair da tela. Aos 3,53 s ela está em x = 447 (de 480).
- **Causa provável:** as bordas de `cabine-fora.png` não se encaixam quando a imagem se repete: diferença de 16,9 entre a última e a primeira coluna, contra 4,2 de média entre colunas vizinhas. É a maior da imagem.
- **Correção:** as folhas são sorteadas igual nas três cópias da imagem, e as bordas se encaixam.

## BUG-18: riscos na pálpebra quando a Del pisca de frente (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** olhar o rosto dela aos 14,8 s de cena, na piscada do silêncio, em 1920 × 1080.
- **Esperado:** olho fechado limpo.
- **Obtido:** dois ou três riscos horizontais sobre cada olho, mais fortes no da direita, como sobra do olho aberto. Dura 160 ms.
- **Correção:** a pele cobre o olho inteiro, até a dobra da pálpebra, sem passar do contorno do rosto.

## BUG-19: o clarão da lanterna de freio aparece por cima do cabelo da Del (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** olhar a cabeça dela entre 18,6 e 18,8 s de cena, quando se levanta do banco.
- **Esperado:** o clarão fica no chão, atrás dela.
- **Obtido:** meia-lua vermelha sobre o alto da cabeça.
- **Correção:** o carro apaga o freio antes de a porta abrir.

## BUG-20: a figurante de saia comprida desliza na Rua 10 de Julho (corrigido)
- **Gravidade:** baixa (visual). Figurantes novos, em 24/12/2026, como o BUG-21.
- **Passos:** ir a (1870, 1950) do mapa, na calçada da Rua 10 de Julho, e olhar a pessoa 18 (saia laranja) subir ou descer.
- **Esperado:** dá para ver os passos.
- **Obtido:** só o corpo balança 1 px; a saia e os pés não mudam. Na folha, as colunas 17 e 18 são iguais pixel a pixel, e as 19 e 20 também.
- **Causa provável:** `step_forward`, em `assets-src/sprites/figurantes/build.py`, não move nada da saia `longa` para baixo do joelho.
- **Correção:** outra pessoa anda ali. Quem usa saia `longa` não deve andar para cima ou para baixo.

## BUG-21: a mesma pessoa aparece duas vezes, lado a lado, na praça (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** ir a (1040, 1650) do mapa no começo do jogo.
- **Esperado:** pessoas diferentes na mesma tela, fora do público do show.
- **Obtido:** a pessoa 14 está na dupla de foto, em (976, 1616), e também passa andando a 64 px dela, entre (928, 1680) e (1248, 1680).
- **Correção:** outra pessoa anda ali.

## BUG-22: a pessoa sentada no banco (-38, 83) fica escondida atrás da árvore (corrigido)
- **Gravidade:** baixa (visual). Gente sentada da Etapa 7, em 24/12/2026.
- **Passos:** ir a (810, 1792) do mapa, no lado esquerdo da praça, e olhar o banco logo abaixo, em (810, 1824).
- **Esperado:** dá para ver quem está sentado.
- **Obtido:** a copa cobre a cabeça e o tronco cobre as pernas; sobra um pedaço de roupa verde e do encosto. É a pessoa 13, a única das 42 assim.
- **Causa provável:** a árvore de (-37, 84) tem a base mais ao sul que o banco, então é desenhada por cima. O banco em si já ficava escondido antes.
- **Correção:** ninguém senta mais nesse banco.

## BUG-23: a Del some inteira atrás das cinco barracas novas (corrigido)
- **Gravidade:** média (visual). Novidades da Etapa 7, em 24/12/2026, como o BUG-24 e o BUG-25.
- **Passos:** parar encostada atrás do meio de uma barraca: tacacá (1104, 1567), churrasquinho (640, 1887), kikão (544, 1887), cupuaçu (1888, 1935) ou pipoca (1624, 1823), em pixels do mapa.
- **Esperado:** ver pelo menos a cabeça dela, como atrás da Caipirinha da Boa em (352, 2085).
- **Obtido:** não aparece nada da Del. Ela não fica presa: sai pelos lados.
- **Causa provável:** a parede da barraca acaba uns 48 px acima do ponto dela, e o desenho é mais alto que isso mais os 46 px da Del.
- **Correção:** as barracas novas fecham também os 2 m de trás. A cabeça da Del sempre aparece.

## BUG-24: o postal corta a ponta da cúpula do Teatro (corrigido)
- **Gravidade:** média (visual).
- **Passos:** em janela de 1366 × 768 ou 1920 × 1080, ir a (1440, 696), em frente ao Teatro, e apertar P.
- **Esperado:** o Teatro inteiro, como na tela.
- **Obtido:** a moldura corta o alto da cúpula e o remate verde. Em 1500 × 850 sai inteiro, mas bem menor.
- **Causa provável:** a vista nova tem 640 px de largura, então `postcardShot` usa zoom 3, e a janela da foto mostra só 304 px de altura do mapa, contra 360 da tela.
- **Correção:** o postal passou a 2400 × 1350, com 380 px de altura do mapa na frente do Teatro.

## BUG-25: a barraca chama, mas a fala não aparece se ela está no alto da tela (corrigido)
- **Gravidade:** baixa.
- **Passos:** ficar em (1104, 1705) por 10 s, com a barraca de tacacá cortada pelo alto da tela.
- **Esperado:** ler a fala, ou a barraca não chamar.
- **Obtido:** o jogo registra "Olha o tacacá quentinho!", mas nada aparece na tela. A chamada gasta a vez e mais 10 s de silêncio. O mesmo em (1300, 1700) e, com o cupuaçu, em (2085, 2070).
- **Causa provável:** `isOnScreen` confere os pés do dono; a fala sai 48 px acima, fora da tela.
- **Correção:** a fala de quem está no alto da tela desce para baixo do aviso de teste.

## BUG-26: no alto da tela, a chamada do kikão parece sair da churrasqueira (corrigido)
- **Gravidade:** baixa. Barracas nas laterais, em 24/12/2026, como o BUG-27 e o BUG-28.
- **Passos:** ficar em (478, 1746), na frente do churrasquinho, e esperar a segunda chamada.
- **Esperado:** a fala perto de quem fala, ou a barraca não chamar.
- **Obtido:** "Tá com fome? Vai de kikão!" aparece encostada no teto do churrasquinho, com o kikão quase todo fora da tela, sem o vendedor.
- **Causa provável:** a correção do BUG-25 desce a fala até 40 px do alto da tela, abaixo dos pés de quem fala, e agora há outra barraca logo embaixo. Entre tacacá e pipoca, em (1874, 1874), a fala também fica solta, mas longe da pipoca.
- **Correção:** só chama quem está com a cabeça dentro da tela.

## BUG-27: um figurante some na passagem da abertura para o jogo (corrigido)
- **Gravidade:** baixa (visual). Já acontece na `main`; não veio das barracas.
- **Passos:** ver a abertura até o fim e olhar o alto da tela, à esquerda, quando o controle é liberado.
- **Esperado:** ninguém salta.
- **Obtido:** o homem de camisa vinho (pessoa 11) está perto de (1632, 1514) no último quadro da abertura e some no primeiro do jogo. Igual em 960 × 540 e 1920 × 1080.
- **Causa provável:** o caminho dele, de (1632, 1408) a (1632, 1760), só começa fora da tela. No fim da abertura ele já entrou nela, e a WorldScene o devolve ao começo.
- **Correção:** ele agora anda mais embaixo, de (1632, 1792) a (1632, 2032), fora da tela do começo.

## BUG-28: na abertura, a barraca de tacacá aparece sem quem vende (corrigido)
- **Gravidade:** baixa (visual). A causa já existe na `main`, onde tacacá e pipoca aparecem vazias na vista do monumento.
- **Passos:** no fim da abertura, olhar a barraca de tacacá quando a câmera começa a se afastar e quando volta.
- **Esperado:** a vendedora atrás do balcão, como no jogo.
- **Obtido:** os clientes olham para uma barraca vazia. Na passagem para o jogo, o alto do cabelo dela surge no pé da tela.
- **Causa provável:** a `OpeningScene` cria os figurantes, mas não os donos das barracas.
- **Correção:** a abertura também cria os donos das barracas (`stallOwners.ts`).

## BUG-29: sem WebGL, a abertura parava para sempre com o carro na rua (corrigido)
- **Gravidade:** alta para quem cair nela; pouca gente. Etapa 8, em 27/12/2026, como o BUG-30 ao BUG-32. Reproduzido no Chromium e no Firefox.
- **Passos:** abrir em um navegador sem WebGL e apertar Enter.
- **Esperado:** a abertura segue.
- **Obtido:** erro em `OpeningUIScene.fade`, e a cena não anda mais.
- **Causa:** sem WebGL o Phaser não cria a câmera do filtro.
- **Correção:** nesse caso a dissolução usa o próprio desenho. Teste automático em `opening.spec.ts`.

## BUG-30: a Del pisava na caixa do violino (corrigido)
- **Gravidade:** baixa (visual).
- **Passos:** andar para cima a partir de (1717, 1270).
- **Correção:** a caixa tem colisão.

## BUG-31: um passo atrás da mesa dos amigos, a tecla E escolhia o Wesley (corrigido)
- **Gravidade:** baixa. Resto do BUG-15.
- **Passos:** parar em (296, 1970), olhando para cima, e apertar E.
- **Esperado:** Beatriz Lorena.
- **Correção:** quem está para onde a Del olha vale até 76 px; os outros, até 56.

## BUG-32: em computador lento, a abertura começava com o carro já andando na tela (corrigido)
- **Gravidade:** muito baixa. Deixava instável o teste "começa fora da tela".
- **Causa:** o primeiro quadro contava o tempo de montar a cena.
- **Correção:** a cena começa a contar no quadro seguinte.

## BUG-33: em celular 16:9, a conversa fechava ao soltar o botão E (corrigido)
- **Gravidade:** alta. Achado pelo teste independente antes de sair da branch.
- **Passos:** em 667 x 375, tocar no E em frente ao Marcos e soltar.
- **Causa:** o navegador manda um clique de mouse depois do toque; o botão já sumiu, e o clique caía na caixa.
- **Correção:** os botões cancelam esse clique. Teste automático em `touch.spec.ts`.

## BUG-34: no celular, o jogo ficava sem som (correção nova à espera do iPhone)
- **Gravidade:** alta. Relatado pela Delciane em 27/12/2026, ao jogar a prévia no celular.
- **Causa:** o iPhone no modo silencioso cala o Web Audio (WebKit, bug 237322), como a Delciane confirmou. Outras duas falhas possíveis foram tratadas junto: o Phaser desistia de ligar o som na primeira recusa, e um toque nem sempre devolvia o foco.
- **Correção:** `src/scenes/keepSoundAwake.ts` confere o som a cada toque e pede ao iPhone o modo de mídia (iOS 17 em diante). Testes automáticos em `touch.spec.ts`, com um iPhone imitado.
- **Voltou em 29/12/2026:** no iPhone da Delciane, em modo silencioso, a página de homologação continuava muda. Causa provável: dentro de outra página o Safari ignora o pedido do modo de mídia, sem erro (código do WebKit). Correção: um silêncio em repetição quando o pedido não vale. Falta ela confirmar no aparelho.

## Limites conhecidos
- Guarda-sóis e o monumento ainda podem cobrir boa parte da Del. Só as árvores ficam transparentes.
- O painel "Controles" mostra só as teclas do teclado, também no celular.
- No WebKitGTK, motor parecido com o do Safari, os pixels saem borrados: ele ignora `image-rendering: pixelated` em canvas WebGL. Falta ver em um Mac e em um iPhone de verdade.
- Quem aperta Enter no instante em que o título aparece pode não ouvir o carro chegando: o som ainda está carregando.

## BUG-35: no iPhone, a Del parou de andar e os outros botões funcionavam (correção à espera do iPhone)
- **Gravidade:** alta. Só recarregar a página devolvia o controle.
- **Relato:** Delciane, em 29/12/2026, logo depois da conversa com o Marcos. Na captura, a Del está encostada na mureta da escadaria e o botão ▼ está aceso.
- **Causa provável:** o celular tirou o dedo sem avisar o jogo. O direcional só aceitava um dedo novo depois do aviso, então ficava preso para baixo. No iPhone ainda não se viu o aviso faltar; sem ele, o Chromium com toque simulado repete o mesmo quadro. A colisão da mureta foi conferida no mesmo ponto e deixa sair.
- **Correção:** um toque novo no direcional sempre vale, e qualquer toque na tela confere se o dedo antigo ainda está lá. Perder o foco ou trocar de aba também solta.
- **Teste:** `tests/e2e/touch.spec.ts`, com o fim do toque engolido.

## BUG-36: no celular, a conversa podia parar de aceitar toques (corrigido)
- **Gravidade:** alta. A caixa de conversa não tem botão E no toque, então só recarregar resolvia.
- **Passos:** com uma conversa aberta e um dedo na tela do jogo, o celular tira o dedo sem avisar; ou um polegar fica parado na tela. Nenhum outro toque passa a fala. Achado da homologação em 30/12/2026, com toque simulado.
- **Causa:** o Phaser acompanhava um dedo só, e o perdido ocupava o lugar para sempre.
- **Correção:** `src/scenes/freeLostTouches.ts` solta a cada toque quem não está mais na tela, e o jogo acompanha três dedos.

## BUG-37: no celular, uma pinça ao lado do jogo ampliava a página e escondia os botões (corrigido)
- **Gravidade:** média. Às vezes só recarregar resolvia. Achado da homologação em 30/12/2026.
- **Causa:** só os botões e o canvas recusavam os gestos do navegador, e a faixa escura em volta não.
- **Correção:** `touch-action: none` na página inteira.

## BUG-38 a BUG-42: achados dos dez agentes que tentaram quebrar o jogo (corrigidos em 30/12/2026)
| Bug | Gravidade | O que acontecia | Correção |
| --- | --- | --- | --- |
| BUG-38 | Alta, só em rede ruim | Arquivo que não chega ou vem cortado deixava a tela azul, sem aviso | A página mostra "Carregando...", avisa se demorar mais de 30 s ou falhar, e oferece "Tentar de novo" (`index.html`, `public/aviso.js`) |
| BUG-39 | Média | Se o aparelho toma a placa de vídeo, a tela ficava azul e o jogo seguia atrás | O jogo espera parado, com um aviso, até ela voltar (`src/ui/pageNotice.ts`) |
| BUG-40 | Média | iPad em tela dividida preso no "Vire o celular" | O aviso só vale até 500 × 1000 px |
| BUG-41 | Leve | Um segundo dedo no direcional, ao sair, parava a Del | Vale o dedo mais novo e, quando ele sai, o anterior continua |
| BUG-42 | Leve | Botão direito escolhia a resposta da Momo; escolhas baixas para o dedo; postal em rajada podia falhar; dois "E" no telescópio por toque | Só o botão esquerdo escolhe, área de toque maior, o postal espera o anterior, e o "E" da tela some no toque |

Ficou como está: o "Oi!" dos amigos pode sair pelo alto da tela para quem sobe a rua. O postal não sai com a foto dos amigos aberta, de propósito.
