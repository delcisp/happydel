# Novidades da Etapa 7

Estado: aprovadas em 24/12/2026, com as barracas de lado. Telescópio, violinista, postal da noite e chamadas das barracas (pedidos da Delciane em 24/12/2026). Os sons estão em `audio.md`.

## Telescópio
- A até 48 px dele a tecla E aparece por cima, como nos NPCs. Um NPC com fala mais perto da Del que o telescópio fica com a tecla.
- **E** abre a frente do Teatro em tela cheia: um círculo de luneta cresce em 0,55 s até cobrir a tela. E, Enter, Espaço ou Esc fecham do mesmo jeito. A Del vira para o telescópio e não sai do lugar até a vista fechar; o resto do Largo continua andando.
- `vista-teatro.png` é a pintura e `vista-teatro-brilho.png`, as luzes: a opacidade delas vai de 35% a 100% e volta, a cada 4,2 s.

## Violinista
Quatro quadros, no ritmo do Minueto (ver `audio.md`), no ponto `violinista`. Recebe a luz do mapa uma vez e barra a Del com a área dos pés, como os figurantes. Sem tecla E e sem fala.

## Postal da noite
- **P** salva `happydel-postal.png`, de 2400 × 1350, no aparelho de quem joga. Vale no mapa e na vista do telescópio; não vale durante uma conversa, enquanto a vista fecha, na abertura nem na tela inicial (lá, P é "Privacidade"). Segurar P não repete, e a próxima foto só sai depois do clarão de 0,35 s.
- A cena é desenhada de novo em uma textura fora da tela, sem a interface, e baixada por um link com `download`. Nada vai para servidor.
- Moldura creme, com o letreiro e "Uma noite no centro de Manaus", textos da tela inicial.
- **Zoom sempre inteiro:** de perto, 5 pixels por pixel do jogo; na frente do Teatro, 3; no monumento, 2 ou 3. A moldura tapa as bordas da cena, e a Del sai sempre inteira. Com a câmera afastada, em alguns tamanhos de janela o postal mostra um pouco mais do mapa que a tela: a alternativa seria pixel de tamanhos diferentes.

## Chamadas das barracas
Falas em `VENDOR_CALLS`, em `src/data/calls.ts`, aprovadas pela Delciane em 24/12/2026. Os cinco donos novos (`StallOwner`) ficam nos pontos `dono_*`, atrás do balcão, sem conversa e sem tecla E.

- A até 96 px a chamada sai no balão creme do "Oi!"; mais longe, em texto pequeno com contorno escuro. Isso é decidido quando ela começa.
- Uma por vez no mapa inteiro, por 2,6 s, com 10 s de silêncio depois. Só chama quem está na tela: o mais perto da Del, menos o último que chamou, se houver outro.
- Cada barraca diz as próprias falas em roda. Com uma fala só, ela se repete.
- Calam durante conversa e vista, e nunca param o jogo.

Para acrescentar, inclua o ponto do mapa com os pés do dono e as falas:
```ts
{ point: 'npc_vendedora_momo', lines: ['…', '…'] }
```
Cada fala precisa estar em `GAME_DESIGN.md`, entre aspas; `tests/unit/calls.test.ts` confere. Um ponto que não exista no mapa para o jogo com erro.

## Arquivos
| Arquivo | O que faz |
| --- | --- |
| `src/config/telescope.ts`, `postcard.ts`, `calls.ts`, `extras.ts` | Distâncias, tempos e medidas |
| `src/systems/telescope.ts`, `postcard.ts`, `calls.ts` | Regras sem Phaser |
| `src/scenes/worldTelescope.ts` | Estado do telescópio e da vista |
| `src/ui/telescopeView.ts` | Vista, brilho e círculo da luneta |
| `src/ui/postcard.ts` | Tecla P, pintura do postal e `saveImage` |
| `src/ui/callOverlay.ts`, `balloon.ts` | Chamadas; balão, também usado no "Oi!" |
| `src/entities/Violinist.ts` | Violinista |
