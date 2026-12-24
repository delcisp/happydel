# Sons do Largo

Estado: em construção na Etapa 7. As gravações em uso são provisórias até a Delciane escolher. O Corta-Jaca fica instrumental por enquanto, por decisão dela em 24/12/2026: a voz entra depois.

## O que se ouve
| Onde | O quê |
| --- | --- |
| Tela inicial | Nada |
| Na rua, na abertura | A praça e o show ao longe |
| Dentro do carro | Os mesmos sons, baixos e abafados pelos vidros |
| A Del olha pela janela | Os mesmos sons, mais abertos: música, risadas e conversas, de leve |
| No Largo | A praça por igual; o palco, conforme a distância; a churrasqueira, só de perto |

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
- Cada MP3 tem 0,2 s de sobra da própria volta em cada ponta, porque o formato acrescenta silêncio. O jogo toca só o miolo.
- Os sons carregam em segundo plano, depois do título. Se um arquivo faltar, o jogo segue sem ele.
- O filtro fica entre o volume do som e a saída do Phaser (`volumeNode`). Não usar o som espacial do Phaser nesses sons: ele refaz essa ligação.

## Origem e licença
| Arquivo | Origem | Licença |
| --- | --- | --- |
| `palco.mp3` | "Gaúcho" (Corta-Jaca), de Chiquinha Gonzaga (1847–1935). Arranjo nosso, a partir das notas da partitura digitada por Florian Moldaschl em 2025 (`percussionfloh/gonzaga-dances`). Tocado por FluidSynth com os instrumentos FluidR3 GM, de Frank Wen | Composição em domínio público; FluidR3 em licença MIT. O repositório da partitura não tem arquivo de licença, e por isso o arquivo dela não foi copiado para cá |
| `praca.mp3`, conversas | [SoundsExciting, Freesound 543913](https://freesound.org/people/SoundsExciting/sounds/543913/) | CC0 |
| `praca.mp3`, rua | [brenofurtado, Freesound 234228](https://freesound.org/people/brenofurtado/sounds/234228/), rua do Rio de Janeiro | CC0 |
| `churrasqueira.mp3` | [YleArkisto, Freesound 272360](https://freesound.org/people/YleArkisto/sounds/272360/), cortada e nivelada | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): **precisa de crédito** |

Os originais do Freesound são as prévias em MP3 do site.
