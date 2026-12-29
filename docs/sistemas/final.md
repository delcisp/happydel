# Final

Estado: aprovado em 29/12/2026 (etapa 2 da sprint das missões). Dura cerca de 23 s e não aceita comandos.

## Quando começa
O último passo de `MISSION_STEPS` é sempre "Volte para a Rua 10 de Julho". Com ele na tela, e o aviso da missão anterior já fora dela, pisar na rua (`STREET_X`) escurece a tela e abre a cena. Antes disso, a rua é só um lugar do passeio.

## Roteiro
| O que acontece |
| --- |
| A Del atravessa a rua até a calçada da igreja e olha para o lado de onde o carro vem. |
| O carro chega, freia na frente dela e a porta abre. |
| Ela entra, a porta fecha e o carro vai embora. |
| Dissolve para dentro do carro, andando. Motorista: "Se divertiu?" Ela responde: "Sim! Mais uma noite para ficar marcada." e sorri. |
| Dissolve para o Largo aceso, com o monumento, e a tela escurece junto com o som. |
| Volta a tela inicial. Jogar de novo recomeça tudo. |

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/scenes/EndingScene.ts` | O roteiro, em `play()` |
| `src/scenes/StreetCutscene.ts` | O que a abertura e o final têm em comum: rua, carro, Del, câmera e passos do roteiro |
| `src/data/ending.ts` | As falas |
| `src/config/ending.ts` | Tempos e distâncias |
| `src/ui/cabin.ts` | A mesma cena ilustrada da abertura, no modo `indo` |
| `src/systems/carRide.ts` | `pickupDistance`: a chegada com freada |

Os sons são os da abertura: chegada, porta e partida. Na tela inicial a SoundScene baixa tudo até parar.
