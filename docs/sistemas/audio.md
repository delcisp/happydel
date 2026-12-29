# Sons do Largo

Estado: sons do Largo aprovados em 26/12/2026, com o merge do PR 15. Direção, carro e passos aprovados no mesmo dia, com o merge do PR 17. A Delciane escolheu em 24/12/2026 a gravação antiga do Corta-Jaca, a rua para o fundo da praça (o som mais baixo de todos) e a churrasqueira bem baixa. No violino ela escolheu o Minueto de Boccherini. O Corta-Jaca fica instrumental por enquanto, por decisão dela em 24/12/2026: a voz entra depois.

## O que se ouve
| Onde | O quê |
| --- | --- |
| Tela inicial | Nada |
| Na rua, na abertura | A praça e o show ao longe |
| Dentro do carro | Os mesmos sons, baixos e abafados pelos vidros |
| A Del olha pela janela | Os mesmos sons, mais abertos e um pouco mais altos, com a praça em destaque |
| No final | O mesmo da abertura: a rua e, dentro do carro, abafado. Na tela inicial, baixa até parar |
| No telescópio, com a vista aberta | O que se ouve em frente ao Teatro: o violino ao fundo e o show mais baixo |
| Ao abrir uma conversa | Duas notinhas |
| Ao tirar o postal | Um botão de câmera |
| No Largo | A praça por igual, bem baixinha; o palco, conforme a distância; o violino, ao fundo em todo o Teatro e mais forte perto do violinista; a churrasqueira, só de perto |

A tecla **M** desliga e liga tudo, em qualquer tela. Um alto-falante aparece no canto enquanto o som está desligado. A escolha não é guardada: o jogo não grava nada no aparelho.

O navegador só libera som depois do primeiro clique ou tecla. Quando a janela perde o foco, o Phaser pausa os sons.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/audio.ts` | A lista de sons: arquivo, lugar no mapa, volume e filtro de perto e de longe |
| `src/config/sound.ts` | O que muda no carro e na janela, e a suavização |
| `src/systems/soundMix.ts` | A conta do volume e do filtro, sem Phaser |
| `src/scenes/SoundScene.ts` | Toca os sons por cima de todas as cenas; a música não recomeça quando a abertura acaba |
| `src/data/stageBeats.ts` | O momento de cada batida do Corta-Jaca |
| `src/data/violinPulses.ts` | O momento de cada pulso do Minueto |
| `src/systems/danceClock.ts` | O relógio de quem dança e toca, sem Phaser |
| `src/ui/soundIcon.ts` | O alto-falante do canto |
| `assets-src/sons/preparar.py` | Corta, nivela e fecha a volta de cada gravação |

### Sons que tocam uma vez
Em mono, sem sobra nas pontas. Menos os passos, todos tocam com volume 1, o da amostra aprovada pela Delciane em 26/12/2026.

| Arquivo | Duração | O que é |
| --- | --- | --- |
| `carro-chega.mp3` | 3,90 s | O carro vem pela rua |
| `carro-dentro.mp3` | 4,40 s | Por dentro, freando até parar |
| `carro-porta-abre.mp3` | 1,15 s | A porta abre |
| `carro-porta-fecha.mp3` | 0,67 s | A porta fecha |
| `carro-sai.mp3` | 5,00 s | O carro vai embora |
| `conversa.mp3` | 0,23 s | Duas notas curtas, ao abrir uma conversa |
| `silencio.mp3` | Feito no `preparar.py`: um segundo sem som | Próprio do jogo |
| `postal.mp3` | 0,35 s | Botão de câmera, ao tirar o postal |
| `passos.mp3` | 3,30 s | Oito passos: 0,1 s de silêncio e uma fatia de 0,4 s para cada um. O ataque vem uns 10 ms depois do começo da fatia. Volume 0,64 para ficar em -37 LUFS |

O `preparar.py` espera os originais com os nomes `carro-rua.mp3` (628547), `carro-dentro.mp3` (327715), `passos.mp3` (170506) e `camera.mp3` (376205). `preparar.py <pasta> carro passos acao` prepara só estes.

## Regras
- O volume cresce com o quadrado da proximidade, e o filtro abre em proporção. Assim o show muda pouco de longe e bastante na chegada.
- Um som pode ter uma área em que se ouve ao fundo (`background`) e outra em que cede lugar (`hushed`). O violino usa a primeira no terreno do Teatro, e o palco usa a segunda ali, para as duas músicas não brigarem.
- Na última fala do Marcos ("Tá ouvindo? Vem da praça!") o show sobe e o violino abaixa (`featured` e `yielding`), até a Del sair de perto do Teatro. Escolha da Delciane em 29/12/2026.
- Cada MP3 tem 0,2 s de sobra da própria volta em cada ponta, porque o formato acrescenta silêncio. O jogo toca só o miolo.
- Os sons carregam em segundo plano, e cada um entra quando chega. Se um arquivo faltar, o jogo segue sem ele.
- O filtro fica entre o volume do som (`volumeNode`) e o lado de onde ele vem (`pannerNode`). Não usar o som espacial do Phaser nesses sons: ele refaz essa ligação.

- Palco, violino e churrasqueira vêm do lado em que estão: a 900 px para o lado, o desvio é o máximo (0,6). A praça não tem direção, e nada tem direção dentro do carro e na janela.
- O carro dispara os próprios sons (`src/entities/Car.ts`): motor na chegada, porta ao abrir e ao fechar, e partida, na abertura e no final. O do interior, 0,1 s antes da passagem, é da `OpeningScene.ts`.
- Passos: um som a cada dois passos desenhados (32 px), pela distância andada, para não soar corrido. Nunca o mesmo som duas vezes seguidas; o volume varia de -2 a +1 dB. Regras em `src/systems/footsteps.ts`.
- Sem foco, os sons de uma vez só param e não disparam. Os que ainda não carregaram só não tocam.
- A tecla M leva uns 30 ms para calar ou soltar o som, para não estalar.
- Quem dança e a banda seguem as batidas do Corta-Jaca (`stageBeats.ts`): cada batida é um quadro. Se `palco.mp3` mudar, medir as batidas de novo. Sem o som, eles seguem o relógio do jogo.
- Na janela do carro, `ambient` aumenta só a praça. Com o telescópio aberto, o som é o de `VIEW_LISTENER` (`src/config/telescope.ts`).
- O arco do violinista segue os pulsos do Minueto (`violinPulses.ts`), dois por tempo, e vira de direção a cada tempo. Na pausa (55 a 59 s da volta) ele para. Se `violino.mp3` mudar, medir de novo.

## Origem e licença
| Arquivo | Origem | Licença |
| --- | --- | --- |
| `palco.mp3` | "Gaúcho" (Corta-Jaca), de Chiquinha Gonzaga (1847–1935), disco gravado entre 1910 e 1912 pelo Grupo Chiquinha Gonzaga (flauta: Antonio Passos; violão: Tute; cavaquinho: Nelson Alves): [`Corta jaca 1912.ogg`, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Corta_jaca_1912.ogg), arquivo baixado e enviado pela Delciane. Limpeza leve do chiado | Composição em domínio público. Gravação também: a página do arquivo a marca como domínio público pela lei brasileira, em que o prazo dos fonogramas é de 70 anos (Lei 9.610, art. 96). Conferido em 24/12/2026. A página pede ainda uma indicação para os Estados Unidos, que não traz: ver na revisão jurídica da Etapa 9 |
| `violino.mp3` | Minueto de Luigi Boccherini (1743–1805), tocado por Howard Geisel, gravação de [FreqMan, Freesound 25481](https://freesound.org/people/FreqMan/sounds/25481/), cortada e nivelada | Composição em domínio público; gravação em [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): **precisa de crédito** |
| `praca.mp3` | [brenofurtado, Freesound 234228](https://freesound.org/people/brenofurtado/sounds/234228/), rua do Rio de Janeiro | CC0 |
| `churrasqueira.mp3` | [YleArkisto, Freesound 272360](https://freesound.org/people/YleArkisto/sounds/272360/), cortada e nivelada | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): **precisa de crédito** |
| `carro-chega.mp3`, `carro-porta-fecha.mp3`, `carro-sai.mp3` | [MixMessiah, Freesound 628547](https://freesound.org/people/MixMessiah/sounds/628547/), carro por fora, cortada | CC0, conferida na página em 26/12/2026 |
| `carro-dentro.mp3`, `carro-porta-abre.mp3` | [buddhafish, Freesound 327715](https://freesound.org/people/buddhafish/sounds/327715/), carro por dentro, cortada | CC0, conferida na página em 26/12/2026 |
| `passos.mp3` | [SpliceSound, Freesound 170506](https://freesound.org/people/SpliceSound/sounds/170506/), tênis em piso frio, oito passos escolhidos e nivelados. Escolhido pela Delciane em 26/12/2026 | CC0, conferida na página em 26/12/2026 |
| `conversa.mp3` | Feito no `preparar.py`: duas notas de onda triangular, 660 e 880 Hz | Próprio do jogo |
| `postal.mp3` | [jdaniel1999, Freesound 376205](https://freesound.org/people/jdaniel1999/sounds/376205/), botão de câmera, cortada | CC0, conferida na página em 26/12/2026 |

Os originais do Freesound são as prévias em MP3 do site.

## No celular
O navegador só liga o som depois de um toque. `keepSoundAwake.ts` tenta de novo a cada toque e, no iPhone, pede o modo de mídia, que toca mesmo no silencioso (iOS 17 em diante). Quando o jogo está dentro de outra página, como na prévia e na homologação, o Safari ignora esse pedido; aí `silencio.mp3` toca em repetição e dá o mesmo resultado. Ele para quando a página fica escondida.
