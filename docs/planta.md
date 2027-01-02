# Planta do Largo

Mapa da Etapa 4, já com a arte. 1 bloco (16 px) = 1 metro. Medidas: **© colaboradores do OpenStreetMap (ODbL)**. O crédito aparece na tela de título. O link <https://www.openstreetmap.org/copyright> está em `public/privacidade.html`.

Os dados derivados do OpenStreetMap neste repositório (`largo_dados.py` e `largo.tmj`) seguem a licença [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). O arquivo original baixado não entra no repositório.

## Orientação e recorte
Topo da tela = oeste real (Teatro) · direita = norte (Rua 10 de Julho) · esquerda = sul (Rua José Clemente) · embaixo = leste (Rua Costa Azevedo).

Recorte em metros: gx de -88 a 66, gy de -30 a 122, ou 154 × 152 blocos. Para achar um ponto no arquivo: `x = (gx + 88) × 16`, `y = (gy + 30) × 16`.

As ruas acabam em grades brancas de metal, como a da foto `area_lateral_fachadas_ref`.

## Lugares
| Lugar | Posição (gx, gy) | Fonte |
| --- | --- | --- |
| Teatro Amazonas | corpo -8 a 14, de -6 a 9; pórtico até 12 | foto da frente enviada pela Delciane; menor que o real (OSM 794449274) para caber inteiro na tela |
| Terraço, jardim, duas escadas e rampas | -30 a 33, até 44 | OSM 1361474875 (pista); fotos aéreas e da escadaria (resto) |
| Monumento | -7 a 2, 72 a 81 | OSM 1155910709; desenho pela foto da Delciane |
| Praça das ondas | oval com centro em (-4, 79) | árvores e bancos do OSM; `largo_imagem_aerea_01` |
| Paróquia de São Sebastião | 51 em diante, 55 a 77 | OSM 794449845 |
| Manauara House | -84 a -72, 85 a 98 | OSM 1517246632; `area_lateral_fachadas_ref` |
| Mesa dos amigos | -72 a -68, 89 a 91 | decisão da Delciane em 23/12/2026: na frente do Manauara House, que é o lado do Largo (Rua José Clemente) |
| Tambaqui de Boa | -88 a -72, 50 a 62 | OSM 1517246637; ver Dúvidas |
| Galeria do Largo | -6 a 5, a partir de 114 | OSM 1517249597 e ponto com o nome |
| Caipirinha da Boa e Caipirinha da Momo | -63 a -60; 94 a 97 e 102 a 105 | decisões da Delciane: lado a lado, na rua, quase em frente ao Manauara House; viradas para o Largo desde 24/12/2026 |
| Kikão e churrasquinho | -63 a -60; 68 a 71 e 76 a 79 | decisão da Delciane em 24/12/2026: barracas só nas laterais, viradas para o Largo; lugar exato escolhido pela equipe |
| Tacacá, pipoca e doce de cupuaçu | 31 a 34; 76 a 79, 86 a 89 e 96 a 99 | mesma decisão; na beira da calçada da Rua 10 de Julho |
| Palco e público | -39 a -30, -4 a 2; público até 13 | decisão da Delciane |
| Marcos | (6, 15) | decisão da Delciane |
| Carro da chegada | (43, 64 a 69) | decisão da Delciane; `igreja_sao_sebastiao_fachada_frontal` |
| Começo da Del | (19, 66) | na praça, em frente à Paróquia |

Os outros prédios são casarões sem nome. A fonte de cada objeto está em `assets-src/tiled/largo_dados.py`.

## Estimado a olho, a confirmar
O OpenStreetMap não traz estes itens. Na Etapa 4 foram estimados olhando as referências, na maioria capturas do Google, sem decalque. Em 28/12/2026 a Delciane mandou 22 fotos próprias, que passam a ser a fonte (só para observar: têm pessoas e placas, e não entram no repositório). Elas confirmam:
- As cinco fachadas que vinham das capturas: Tambaqui de Boa (branca e azul, dois andares) e os casarões `f` (verde), `g` (bege), `k` (azul) e `l` (claro, ao lado da Paróquia), na mesma ordem do mapa.
- Os quiosques verdes da praça, o da borda perto da Paróquia e o de telha na Rua José Clemente; as bolas de pedra; as balaustradas e o jardim do Teatro.
- As laterais do Teatro: quinas brancas com sulcos, barrado escuro, balcões de ferro e o pórtico baixo de cada lado, com a estátua do globo (`PORTICOS_LATERAIS`). A largura do pórtico é encurtada, como o resto do prédio.

A casa que inspirou o Manauara House é branca, com faixa laranja, soco cor de tijolo e portas azuis. A Delciane escolheu usar essas cores no jogo em 28/12/2026. O letreiro continua fora.

Ainda sem foto própria ou medida:
- Largura de ruas e calçadas (o OSM só dá o eixo) e as escadas.
- O quiosque do fundo da Rua José Clemente, em (-72, 10), e as grades.
- Alturas das fachadas.
- Três casarões sem lote no OSM: (-88, 43), (51, 77) e (51, 92).
- Três plantas baixas entre árvores muito juntas na borda da praça, para não sobrar vão estreito.

Banco da foto: a pedido da Delciane em 02/01/2027, a lixeira de (-24, 103) deu lugar a um banco comprido de pedra, e o poste ao lado andou 1 m para a esquerda.

Ajustes em dados do OSM: alguns bancos e lixeiras andaram de 1 a 5 m para não ficar vão estreito nem objeto escondido atrás de árvore, e uma árvore dupla em (-30, 100) saiu.

## Luz
Decisão da Delciane em 23/12/2026: mais luzes. Posições estimadas nas zonas escuras, sem foto que as confirme:
- Ruas José Clemente e 10 de Julho: casas, bares e Paróquia com a fachada virada para o Largo, e não para o jogador, em fileiras sem área verde (decisão da Delciane em 23/12/2026). Alguns lotes cresceram até encostar no vizinho.
- Quatro árvores a menos na parte de cima da praça (decisão da Delciane em 23/12/2026).
- Rua Costa Azevedo: fileira fechada de casas e três bares, sem área verde (decisão da Delciane em 23/12/2026). A largura e a cor de cada casa são inventadas onde o OpenStreetMap não tem lote.
- Bancos virados para dentro do Largo (decisão da Delciane em 23/12/2026).
- 16 postes extras (`POSTES_EXTRAS`): praça, ruas laterais, Costa Azevedo, terraço do Teatro e mesa dos amigos. Ocupam 1 bloco cada. Dos 31 postes, 7 são curvos e 6 altos de luz branca (`POSTES`, Etapa 7).
- Seis mesas de madeira (`MESAS_MADEIRA`) na calçada da Rua José Clemente, perto dos bares: pedido da Delciane em 24/12/2026, posições estimadas.
- Luzinhas em 14 árvores (`ARVORES_COM_LUZINHAS`), aprovadas pela Delciane em 24/12/2026, com uma luz fraca no chão. `LUZINHAS = False` apaga todas ao gerar de novo.
- Refletores no chão, sem colisão: monumento, Teatro, vasos, jardins baixos e nicho entre as escadas.
- Poças de luz nas portas e janelas acesas, nos quiosques, nos guarda-sóis do Tambaqui e no palco (rosa e âmbar).

A noite e as poças já saem pintadas. `largo-luz.png` diz a cor que a Del recebe em cada ponto.

## Personagens e figurantes
Os lugares estão em `PONTOS` (`npc_`) e `FIGURANTES`, em `largo_dados.py`. O lugar de cada amigo em volta da mesa e o dos figurantes são escolha da equipe, sem fonte. O corredor no meio do público fica livre para a Del.

## Dúvidas
- **Quiosque de açaí:** o OSM marca um em (-41, 38). Não foi desenhado, porque nenhuma foto o confirma.
1. **Tambaqui de Boa:** a casa branca e azul é a quinta a partir da esquina nas fotos, o que leva ao lote de 50 a 62. O lote tem 12 m, mais largo do que a casa parece. O ponto do restaurante real no OSM cai no mesmo lote, mas nas fotos ele fica duas casas adiante.
2. **Rua Costa Azevedo:** de frente para a praça, como na real (decisão da Delciane em 24/12/2026). A câmera vê as casas por trás; telhados, claraboias e caixas d'água são inventados.
3. **Paróquia:** a porta dá para a Rua 10 de Julho, virada para o Largo, como na real.
4. **Árvores:** as fotos aéreas mostram mais copas embaixo e à esquerda da praça do que o OSM marca.
5. **Sentido do carro** na Rua 10 de Julho: resolvido. O OSM (43027748) marca mão única de oeste para leste, ou seja, de cima para baixo no mapa. É como a Delciane pediu em 24/12/2026: em linha reta até a Paróquia.

## Refazer e conferir
Precisa de Python 3 com Pillow e numpy.
- `python3 assets-src/tiled/gerar_planta.py` recria, em cerca de 10 s, os arquivos de `public/assets/maps/`: `largo-fundo.png`, `largo-objetos.png`, `largo-objetos.json`, `largo-luz.png` e `largo.tmj`. As posições estão em `largo_dados.py`, a pintura em `montar_arte.py` e as peças em `assets-src/tilesets/arte/`.
- `python3 assets-src/tiled/verificar_planta.py [imagem.png]` confere alcance, passagens, tempos a pé e se as imagens batem com o mapa. Com um caminho, salva o mapa inteiro com a Del.
