# Conversas

Estado: Etapa 5. Oito NPCs parados no Largo; seis conversam. Luiz Felipe e a vendedora da Caipirinha da Boa ficam no mapa sem conversa, até a Delciane definir as falas.

## Regras
- A até 56 px (entre os pés) de um NPC com fala, a tecla E aparece sobre quem está para onde a Del olha; se não houver ninguém ali, sobre o mais próximo. **E** abre a conversa.
- Durante a conversa a Del fica parada, virada para o NPC. E, Enter, Espaço ou Esc fecham.
- Com escolhas, setas ou A/D trocam a marcada; clique ou toque também escolhe. Hoje só a Caipirinha da Momo tem escolhas, e as duas fecham.
- Segurar a tecla que fechou não reabre: repetições do teclado são ignoradas.
- **"Oi!":** a até 80 px de qualquer amigo da mesa, os quatro mostram o balão por 2 s, sem travar a Del. Só repete depois de ela passar de 128 px de todos.
- Em frente ao Teatro a câmera se aproxima na primeira fala do Marcos e mostra o Teatro inteiro nas seguintes (ver `camera.md`).

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/data/npcs.ts` | NPCs, nomes e falas, na ordem das linhas da folha |
| `src/config/talk.ts` | Distâncias, tempo do balão e defasagem da respiração |
| `src/systems/talk.ts` | Regras sem Phaser: mais próximo, abrir, escolher, fechar, "Oi!" |
| `src/entities/Npc.ts` | Respiração, corpo dos pés e altura da cabeça |
| `src/scenes/worldTalk.ts` | Cria os NPCs, ouve as teclas e guarda a conversa aberta |
| `src/ui/talkOverlay.ts` | Indicador e balões, projetados do mapa para a tela |
| `src/ui/dialogueBox.ts` | Caixa: retrato, nome, fala e escolhas |

## Mudar ou incluir uma fala
Edite `talk` em `src/data/npcs.ts`; com `talk: null` o NPC não conversa. O texto precisa estar em `GAME_DESIGN.md`, entre aspas: `tests/unit/npcs.test.ts` compara letra por letra e confere se cabe (duas linhas de fala; escolhas em uma fileira só).

## Folha e mapa
`public/assets/sprites/npcs/npcs-sheet.png`: 2 colunas (repouso) × 10 linhas de 32 × 56, pés como os da Del. As duas últimas são as vendedoras de lado, usadas no mapa (`mapRow`); o retrato delas continua de frente. O retrato é o recorte da cabeça do quadro em repouso, em 2x e sem a luz da noite; o alto da cabeça é medido no próprio desenho. A posição de cada um é o ponto `npc_id` da camada `pontos`.
