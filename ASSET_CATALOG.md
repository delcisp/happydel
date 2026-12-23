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
Nenhum asset final ainda. A tela de teste da Etapa 2 usa formas desenhadas por código.

| Asset | Arquivo | Fonte editável | Medidas | Status |
| --- | --- | --- | --- | --- |
| Del parada, de frente | `public/assets/sprites/del/del-front-idle.png` | `assets-src/sprites/del/del-front-idle.txt` | Quadro 32 × 56, figura de 46 px, pés em y=54, 20 cores, sem sombra | aguardando aprovação |

Para gerar os sprites da Del de novo: `python3 assets-src/sprites/del/build.py` (precisa de Python 3 com Pillow). A sombra fica por conta do código.
