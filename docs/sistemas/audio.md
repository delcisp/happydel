# Sons do Largo

Estado: em revisão na Etapa 7. A Delciane escolheu em 24/12/2026 a gravação antiga do Corta-Jaca, a rua para o fundo da praça (o som mais baixo de todos) e a churrasqueira bem baixa. No violino ela escolheu o Minueto de Boccherini. O Corta-Jaca fica instrumental por enquanto, por decisão dela em 24/12/2026: a voz entra depois.

## O que se ouve
| Onde | O quê |
| --- | --- |
| Tela inicial | Nada |
| Na rua, na abertura | A praça e o show ao longe |
| Dentro do carro | Os mesmos sons, baixos e abafados pelos vidros |
| A Del olha pela janela | Os mesmos sons, mais abertos e um pouco mais altos |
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
| `src/ui/soundIcon.ts` | O alto-falante do canto |
| `assets-src/sons/preparar.py` | Corta, nivela e fecha a volta de cada gravação |

## Regras
- O volume cresce com o quadrado da proximidade, e o filtro abre em proporção. Assim o show muda pouco de longe e bastante na chegada.
- Um som pode ter uma área em que se ouve ao fundo (`background`) e outra em que cede lugar (`hushed`). O violino usa a primeira no terreno do Teatro, e o palco usa a segunda ali, para as duas músicas não brigarem.
- Cada MP3 tem 0,2 s de sobra da própria volta em cada ponta, porque o formato acrescenta silêncio. O jogo toca só o miolo.
- Os sons carregam em segundo plano, e cada um entra quando chega. Se um arquivo faltar, o jogo segue sem ele.
- O filtro fica entre o volume do som e a saída do Phaser (`volumeNode`). Não usar o som espacial do Phaser nesses sons: ele refaz essa ligação.

## Origem e licença
| Arquivo | Origem | Licença |
| --- | --- | --- |
| `palco.mp3` | "Gaúcho" (Corta-Jaca), de Chiquinha Gonzaga (1847–1935), disco gravado entre 1910 e 1912 pelo Grupo Chiquinha Gonzaga (flauta: Antonio Passos; violão: Tute; cavaquinho: Nelson Alves): [`Corta jaca 1912.ogg`, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Corta_jaca_1912.ogg), arquivo baixado e enviado pela Delciane. Limpeza leve do chiado | Composição em domínio público. Gravação também: a página do arquivo a marca como domínio público pela lei brasileira, em que o prazo dos fonogramas é de 70 anos (Lei 9.610, art. 96). Conferido em 24/12/2026. A página pede ainda uma indicação para os Estados Unidos, que não traz: ver na revisão jurídica da Etapa 9 |
| `violino.mp3` | Minueto de Luigi Boccherini (1743–1805), tocado por Howard Geisel, gravação de [FreqMan, Freesound 25481](https://freesound.org/people/FreqMan/sounds/25481/), cortada e nivelada | Composição em domínio público; gravação em [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): **precisa de crédito** |
| `praca.mp3` | [brenofurtado, Freesound 234228](https://freesound.org/people/brenofurtado/sounds/234228/), rua do Rio de Janeiro | CC0 |
| `churrasqueira.mp3` | [YleArkisto, Freesound 272360](https://freesound.org/people/YleArkisto/sounds/272360/), cortada e nivelada | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): **precisa de crédito** |

Os originais do Freesound são as prévias em MP3 do site.
