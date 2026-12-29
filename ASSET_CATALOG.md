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
Luzes: poste `#ffc766`, branca `#fff1d0`, palco `#d9547e`. Rosa do letreiro e do botão Jogar: `#f2a08f`.

### Tons da amostra do mapa (aprovados em 24/12/2026)
Os objetos são desenhados com a cor que têm sob a luz; a noite é uma camada que multiplica tudo, inclusive a Del.
- Noite: `#8a9cd2`. Poça de luz, da borda ao centro: `#aea4b0`, `#e0b38e`, `#ffd08c`.
- Pisos: rua `#787280`, calçada `#a39d99`, granito `#8c9199`, ondas `#beb6a8` e `#77808f`, borda `#b0a698`.
- Manauara House (foto da Delciane, 28/12/2026): branco `#efe4d0`, faixa laranja `#e27a3e`, soco tijolo `#a04538`, portas azuis `#2c44a0`, telha `#a65043`.
- Demais: madeira `#95603f`, ferro `#2f3558`, folhagem `#1f5049` a `#8cc168`, pedra do monumento `#a8a5a6`.

## Assets do jogo
Todos os quadros da Del ficam em uma folha só: `public/assets/sprites/del/del-sheet.png`. As fontes ficam em `assets-src/sprites/del/`.

| Asset | Lugar na folha | Fonte editável | Status |
| --- | --- | --- | --- |
| Del parada, de frente | Linha 0, coluna 0 | `del-front-idle.txt` | aprovado em 23/12/2026 |
| Del de frente: respiração e caminhada | Linha 0, colunas 1 a 5 | `del-front-idle.txt`, `del-front.txt` | aprovado |
| Del para a esquerda | Linha 1 | `del-left.txt`, `del-side.txt` | aprovado |
| Del para a direita | Linha 2 | `del-right.txt`, `del-side.txt` | aprovado |
| Del de costas | Linha 3 | `del-back.txt` | aprovado |
| Personagens que conversam, de frente (linhas 0 a 7), e as vendedoras da Boa e da Momo de perfil para a direita (linhas 8 e 9) (64 × 560, 2 colunas × 10 linhas) | `public/assets/sprites/npcs/npcs-sheet.png` | `assets-src/sprites/npcs/` (`build.py` gera a folha; `perfil.py` faz o perfil) | aprovado; perfis aguardam aprovação |
| Figurantes: 20 pessoas de frente, costas e lado direito, dançando, caminhando, tirando foto e sentadas (864 × 1120, 27 colunas × 20 linhas; colunas em `build.py`) | `public/assets/sprites/figurantes/figurantes-sheet.png` | `assets-src/sprites/figurantes/` (`build.py` gera a folha) | aprovado; poses sentadas aguardam aprovação |
| Banda Casa de Abelha: vocalista, baterista, guitarra e baixo (256 × 224, 4 colunas × 4 linhas) | `public/assets/sprites/banda/banda-sheet.png` | `assets-src/sprites/banda/build.py` | aprovado em 24/12/2026 |
| Fundo da tela inicial (480 × 270) | `public/assets/ui/titulo-fundo.png` | `assets-src/telas/titulo.py` | aprovado em 24/12/2026 |
| Foto de exemplo com os amigos (288 × 192) | `public/assets/ui/foto-amigos.png` | `assets-src/telas/foto_exemplo.py` | provisória, até a Delciane mandar a real |
| Vista do telescópio (480 × 270) e, em arquivo à parte com fundo transparente, estrelas, janelas e lâmpadas que cintilam | `public/assets/ui/vista-teatro.png`, `vista-teatro-brilho.png` | `assets-src/telas/vista_teatro.py` | aguarda aprovação |
| Violinista da rua em frente ao Teatro, de frente, com o arco indo e voltando (128 × 56, 4 quadros de 32 × 56). Pessoa inventada | `public/assets/sprites/violinista/violinista-sheet.png` | `assets-src/sprites/violinista/build.py` | aguarda aprovação |
| Donos das cinco barracas de comida, de perfil, virados para o Largo (churrasquinho e kikão para a direita; os outros para a esquerda): parado e respiração (64 × 280, 2 colunas × 5 linhas de 32 × 56: tacacá, churrasquinho, kikão, doce de cupuaçu, pipoca). Pessoas inventadas | `public/assets/sprites/donos/donos-sheet.png` | `assets-src/sprites/donos/build.py` | aguarda aprovação |

### Contrato da folha da Del
- 192 × 224 px: 6 colunas × 4 linhas, quadros de 32 × 56.
- Linhas: 0 baixo (frente), 1 esquerda, 2 direita, 3 cima (costas).
- Colunas: 0 e 1 repouso; 2 contato com a perna direita à frente, 3 passagem, 4 contato com a perna esquerda à frente, 5 passagem. O ritmo fica em `src/config/walk.ts`.
- Figura de 46 px (y=9 a y=54). O corpo desce 1 px na respiração e nos contatos. O pé de apoio encosta em y=54 em todos os quadros; eixo dos pés em x=16,5.
- 20 cores, transparência só total ou nenhuma, sem sombra (a sombra fica por conta do código).

Para gerar a folha de novo: `python3 assets-src/sprites/del/build.py` (precisa de Python 3 com Pillow). A frente aprovada não pode mudar: `del-front-idle.txt` só é editado com novo pedido da Delciane.

### Abertura (aprovada em 24/12/2026)
| Arquivo em `public/assets/sprites/abertura/` | Conteúdo | Fonte |
| --- | --- | --- |
| `carro.png` | Carro prata sem marca: três quadros da porta, faróis e luz de freio, 88 × 104 px cada | `assets-src/sprites/carro/build.py` |
| `farol.png` | Luz dos faróis no chão | `assets-src/sprites/carro/build.py` |
| `cabine-del.png` | Del no banco de trás, em tela cheia: parada e respirando, 480 × 270 px cada; vidros transparentes | `assets-src/sprites/cabine/build.py` |
| `cabine-rosto.png` | Rosto dela nessa cena: quatro bocas, olhos abertos e fechados, 46 × 40 px cada | `assets-src/sprites/cabine/build.py` |
| `cabine-fora.png`, `cabine-luzes.png`, `cabine-clarao.png` | Rua desfocada atrás dos vidros, em duas camadas, e a luz de poste no rosto dela | `assets-src/sprites/cabine/build.py` |
| `janela-camadas.png`, `janela-chao.png`, `janela-carro.png` | Vista da janela, aprovada em 24/12/2026: o Largo de lado, em camadas, e a porta. A Del de costas saiu em 26/12/2026, a pedido da Delciane | `assets-src/sprites/janela/build.py` |
| `janela-pessoas.png` | 26 figurantes sem nome, a partir de dez aparências: andando e conversando | `assets-src/sprites/janela/build.py` |
| `retratos.png` | Motorista, com a boca fechada e aberta, 60 × 60 px cada | `assets-src/sprites/retratos/build.py` |

A cena da cabine é a imagem que a Delciane gerou no Gemini e escolheu em 24/12/2026, reduzida a 480 × 270 (`cabine-del.png`). O jogo redesenha a boca e as pálpebras, e o que aparecia nos vidros saiu. Imagem gerada por IA: conferir os termos do Gemini na Etapa 9. O motorista é inventado, sem foto de referência.

### Mapa do Largo
Desenhado por código em `assets-src/tilesets/arte/` e montado por `assets-src/tiled/montar_arte.py`. Estilo aprovado em 23/12/2026; o mapa inteiro aguarda aprovação. Desenho feito sem decalque de foto; as cores de algumas fachadas vieram de referências, listadas em `docs/planta.md`.

| Módulo | Conteúdo |
| --- | --- |
| `pisos.py` | Rua, calçada, granito, ondas, borda, terraço e faixa de pedestre, em tiles de 16 px |
| `casario.py` | Telha de barro, cores comuns e a frente do Manauara House (sem letreiro) |
| `costas.py` | Casas e bares da Rua Costa Azevedo vistos por trás: telhado e, em objeto à parte, a beira com platibanda, toldo, degraus e arandelas |
| `predios.py` | Partes comuns de fachada e telhado, frente do Tambaqui de Boa (sem letreiro) e a pedra da Paróquia |
| `teatro.py` | Teatro Amazonas de frente, em salmão claro com refletores no pé das colunas (Etapa 7), calçada em volta dele, jardins com duas estátuas de bronze de pose própria e plantas pontudas, escadaria dupla e muro redondo com nicho. Referência: foto da frente enviada pela Delciane em 23/12/2026 |
| `lado.py` | Prédios de frente para o Largo, com a fachada inclinada na borda do lote: Rua 10 de Julho (casarões e Paróquia) e Rua José Clemente (casarões, dois bares, Tambaqui de Boa e Manauara House). Etapa 7: relógio azul e luz branca no alto da Paróquia |
| `barracas.py` | As duas barracas de caipirinha de frente, só para a tela inicial; cores e produtos comuns |
| `barracas_lado.py` | As sete barracas do mapa, vistas de lado e com a frente para o Largo (pedido da Delciane em 24/12/2026): kikão, churrasquinho e as duas caipirinhas olham para a direita; tacacá, pipoca e doce de cupuaçu, para a esquerda. Mesmas cores, lonas e enfeites já aprovados, sem texto nem marca. O ângulo novo aguarda aprovação |
| `praca.py` | Árvore, com ou sem luzinhas (Etapa 7), banco, lixeira, telescópio de moeda sem marca, estojo de violino aberto (Etapa 7), mesa dos amigos, três postes (lanterna, curvo e alto de luz branca) e mesa dobrável de madeira com duas cadeiras vazias (Etapa 7) |
| `monumento.py` | Monumento do Largo pela foto da Delciane: degraus no chão e, em objeto à parte, bacia, pedestal e esculturas de bronze, com a do alto acesa (Etapa 7) |
| `obras.py` | Palco, quiosques, muros, grades, folhagem, bolas de pedra, guarda-sóis e refletores |
| `luz.py` | Cores da noite e das poças de luz, quente e branca |

Para gerar de novo: `python3 assets-src/tiled/gerar_planta.py` (Python 3 com Pillow e numpy). O resultado vai para `public/assets/maps/`; o contrato está em `ARCHITECTURE.md`.
