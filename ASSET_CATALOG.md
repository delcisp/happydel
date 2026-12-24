# Catálogo de assets

## Referências
As referências ficam em `references/`, fora do jogo publicado. A pasta corrige o ZIP original: sem a foto da Casa Luppi, e com a escadaria do Teatro na pasta certa. Fotos nunca entram como imagem no jogo.

| Pasta | Uso |
| --- | --- |
| `03_personagem_del` | Referência obrigatória da Del |
| `01_referencias_reais/aereas` | Planta |
| `01_referencias_reais/largo` | Piso, monumento, casarões, Teatro |
| `01_referencias_reais/igreja_sao_sebastiao` | Paróquia e abertura |
| `01_referencias_reais/area_lateral` | Manauara House e rua lateral |
| `01_referencias_reais/teatro_amazonas` | Escadaria e balaustrada do Teatro |
| `01_referencias_reais/tambaqui_de_boa` | Fachada, mesas e guarda-sóis do Tambaqui de Boa |
| `06_personagens` | Referências de NPCs; não vão para o GitHub |
| `02_referencias_noturnas` | Luz e cor da noite |

## Paleta aprovada como proposta
Del: pele `#c16d47`, cabelo e blusa `#221d22`, jeans `#5b7da0`, bolsa `#f9dec0`, tênis `#fdf2eb`. Interface: vinho `#6a1d3e`.
Noite: céu `#0f1833`, sombra `#1b2a4e`. Pedra: `#2e3348`, `#c9c3b4`. Teatro: `#c4717a`, `#ecdcb8`. Folhagem `#1f4a3d`.
Luzes: poste `#ffc766`, branca `#fff1d0`, palco `#d9547e`.

## Assets do jogo
Todos os quadros da Del ficam em uma folha só: `public/assets/sprites/del/del-sheet.png`. As fontes ficam em `assets-src/sprites/del/`.

| Asset | Lugar na folha | Fonte editável | Status |
| --- | --- | --- | --- |
| Del parada, de frente | Linha 0, coluna 0 | `del-front-idle.txt` | aprovado em 23/12/2026 |
| Del de frente: respiração e caminhada | Linha 0, colunas 1 a 5 | `del-front-idle.txt`, `del-front.txt` | aguardando aprovação |
| Del para a esquerda | Linha 1 | `del-left.txt`, `del-side.txt` | aguardando aprovação |
| Del para a direita | Linha 2 | `del-right.txt`, `del-side.txt` | aguardando aprovação |
| Del de costas | Linha 3 | `del-back.txt` | aguardando aprovação |

### Contrato da folha da Del
- 192 × 224 px: 6 colunas × 4 linhas, quadros de 32 × 56.
- Linhas: 0 baixo (frente), 1 esquerda, 2 direita, 3 cima (costas).
- Colunas: 0 e 1 repouso; 2 contato com a perna direita à frente, 3 passagem, 4 contato com a perna esquerda à frente, 5 passagem. O ritmo fica em `src/config/walk.ts`.
- Figura de 46 px (y=9 a y=54). O corpo desce 1 px na respiração e nos contatos. O pé de apoio encosta em y=54 em todos os quadros; eixo dos pés em x=16,5.
- 20 cores, transparência só total ou nenhuma, sem sombra (a sombra fica por conta do código).

Para gerar a folha de novo: `python3 assets-src/sprites/del/build.py` (precisa de Python 3 com Pillow). A frente aprovada não pode mudar: `del-front-idle.txt` só é editado com novo pedido da Delciane.
