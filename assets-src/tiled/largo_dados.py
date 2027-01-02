"""Posições da planta do Largo. 1 tile = 1 metro.

Coordenadas (gx, gy) em metros a partir do ponto de origem do levantamento:
gx cresce para a direita da tela (norte real), gy cresce para baixo (leste real).
Retângulos são (gx0, gy0, gx1, gy1), com o fim fora do retângulo.

Fontes: "OSM <número>" = objeto do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL);
nome de foto = arquivo em references/; "decisão" = pedido da Delciane em GAME_DESIGN.md.
"""

RECORTE = (-88, -30, 66, 122)

# --- Chão, na ordem de pintura -------------------------------------------------
# (tipo, retângulo, fonte)
CHAO = [
    ("calcada", (-72, -30, -68, 98), "OSM postes em gx -69; largo_entorno_rua_fachadas_02"),
    ("rua", (-68, -30, -58, 122), "OSM Rua José Clemente; largo_entorno_rua_fachadas_01"),
    ("pedra", (-58, -30, -30, 107), "largo_entorno_rua_fachadas_01; largo_imagem_aerea_01"),
    ("rua", (-88, -4, -72, 7), "OSM Rua Barroso"),
    ("calcada", (-68, 43, -66, 98), "OSM postes em gx -66 e -65"),
    ("calcada", (-88, 98, -68, 102), "OSM Rua Costa Azevedo; area_lateral_fachadas_ref"),
    ("rua", (-88, 102, 34, 112), "OSM Rua Costa Azevedo"),
    ("pedra", (-58, 98, -34, 107), "area_lateral_fachadas_ref"),
    ("calcada", (-59, 112, 34, 114), "largo_praca_vista_arvores_02"),
    ("calcada", (-88, 112, -67, 116), "OSM 1517249740"),
    ("rua", (-67, 112, -59, 122), "OSM Rua Marçal"),
    ("rua", (-34, 44, 35, 51), "OSM 830762686; largo_rua_lateral_casa_luppi"),
    ("calcada", (-34, 51, 35, 107), "largo_arvores_bancos_area_sombra"),
    ("calcada", (26, 51, 35, 114), "igreja_sao_sebastiao_rua_aproximacao"),
    ("calcada", (33, -30, 35, 45), "largo_imagem_aerea_02"),
    ("rua", (35, -30, 44, 122), "OSM Rua Dez de Julho, eixo em gx 40, e poste em gx 44"),
    ("calcada", (44, -30, 51, 122), "igreja_sao_sebastiao_fachada_frontal"),
    ("rua", (44, 44, 66, 53), "OSM Rua Tapajós"),
    ("calcada", (51, 41, 66, 44), "OSM 1517252470"),
    ("calcada", (51, 53, 66, 55), "OSM 794449845"),
    ("terraco", (-29, -30, 33, 44), "OSM 1361474875; largo_imagem_aerea_01"),
    ("faixa", (35, 50, 44, 54), "OSM travessia em (40, 52)"),
    ("faixa", (35, 35, 44, 39), "OSM travessia em (40, 37)"),
]
# Calçada do lado do Teatro: a borda acompanha a linha de postes do OSM.
BORDA_CALCADA_TEATRO = [(-31, -30), (-36, -11), (-40, 4), (-38, 44)]

# Praça das ondas: oval ajustado às árvores e aos bancos do OSM que a contornam.
PRACA = dict(centro=(-4, 79), raio=(31, 28), expoente=4, borda=1.5,
             fonte="OSM árvores e bancos; largo_imagem_aerea_01")
PISO_MONUMENTO = dict(centro=(-2.5, 76.5), raio=5.4, fonte="largo_monumento_calcamento_frontal_01")

# --- Prédios -------------------------------------------------------------------
# nome: (retângulo, altura da fachada, cor, moldura, cor do telhado, fonte)
PREDIOS = {
    # Rua José Clemente, do Teatro para baixo
    "casarao_a": ((-88, -30, -72, -20), 5, "#5d6076", "#8b8c98", "#4a4a5c", "OSM 1517246661; decisão da Delciane em 23/12/2026: casas viradas para o Largo, sem verde"),
    "casarao_b": ((-88, -20, -72, -4), 5, "#7c7a86", "#a5a2a4", "#4c4553",
                  "OSM 1517246660; decisão da Delciane em 23/12/2026: casas viradas para o Largo, sem verde"),
    "bar_d": ((-88, 7, -72, 20), 5, "#97745f", "#c0ab98", "#6b3f3f",
              "OSM 1517246658; decisão da Delciane em 23/12/2026: bares virados para o Largo, sem verde"),
    "casarao_d": ((-88, 20, -72, 31), 5, "#6b6f88", "#a5a2a4", "#4c4553",
                  "OSM 1517246656; decisão da Delciane em 23/12/2026: casas viradas para o Largo, sem verde"),
    "casarao_e": ((-88, 31, -72, 43), 7, "#8f8b90", "#b9b3ae", "#54505f",
                  "OSM 1517246655; largo_entorno_rua_fachadas_02; decisão da Delciane em 23/12/2026: casas viradas para o Largo, sem verde"),
    "casarao_f": ((-88, 43, -72, 50), 5, "#6f8a78", "#c9c3b4", "#45584f",
                  "largo_entorno_rua_fachadas_02 (verde, dois andares); sem lote no OSM"),
    "tambaqui_de_boa": ((-88, 50, -72, 62), 8, "#d5d3cf", "#2f55a8", "#6d4a44",
                        "OSM 1517246637; largo_entorno_rua_fachadas_02 (casa branca e azul)"),
    "casarao_g": ((-88, 62, -72, 72), 5, "#ab8769", "#d3c6b2", "#6b3f3f",
                  "OSM 1517246636; largo_entorno_rua_fachadas_02 (bege)"),
    "bar_e": ((-88, 72, -72, 79), 5, "#5b8f77", "#d3cfc0", "#45584f",
                  "OSM 1517246635; area_lateral_fachadas_ref (verde); decisão da Delciane em 23/12/2026: bares virados para o Largo"),
    "casarao_i": ((-88, 79, -72, 85), 4, "#5f7fae", "#c8b06f", "#40506e",
                  "OSM 1517246633; area_lateral_fachadas_ref (azul)"),
    "manauara_house": ((-88, 85, -72, 98), 6, "#dddcdf", "#e27a3e", "#7a3a36",
                       "OSM 1517246632; fotos da Delciane de 28/12/2026 (branca, faixa laranja, portas azuis)"),
    # Rua 10 de Julho
    "casarao_j": ((51, -30, 66, 4), 6, "#8a8290", "#b3adaf", "#5a4350", "OSM 1517252479"),
    "casarao_k": ((51, 4, 66, 41), 7, "#6d8db0", "#c9ced4", "#5a4350",
                  "OSM 1517252470; igreja_sao_sebastiao_rua_aproximacao (azul)"),
    "casarao_l": ((51, 77, 66, 84), 5, "#83858f", "#a9aab0", "#50525f",
                  "igreja_sao_sebastiao_fachada_frontal (cinza); sem lote no OSM"),
    "casarao_m": ((51, 84, 66, 92), 5, "#8b6a68", "#c0b4a6", "#5f3a3c", "OSM 1517252460"),
    "casarao_n": ((51, 92, 66, 106), 5, "#94716a", "#c0b4a6", "#6b3f3f",
                  "OSM pontos de comércio em gy 97; sem lote no OSM"),
    "casarao_o": ((51, 106, 66, 115), 5, "#8c5f62", "#c0b4a6", "#6b3f3f", "OSM 1390129673"),
    # Rua Costa Azevedo: fileira fechada de casas e bares, de frente para o Largo e vista por trás
    "casarao_t": ((-88, 116, -83, 122), 5, "#6f8a78", "#c9c3b4", "#5b4a45", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "casarao_s": ((-83, 116, -67, 122), 5, "#8c7f70", "#c9c3b4", "#5b4a45", "OSM 1517249740"),
    "casarao_r": ((-59, 114, -47, 122), 5, "#9b7f8c", "#c9c3b4", "#54505f", "OSM 1517249600"),
    "casarao_u": ((-47, 114, -42, 122), 5, "#5f7fae", "#c8b06f", "#40506e", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "bar_a": ((-42, 114, -33, 122), 5, "#b08a4e", "#d8d2c0", "#6b3f3f", "OSM 1517249598; decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "casarao_v": ((-33, 114, -24, 122), 5, "#8f8b90", "#b9b3ae", "#54505f", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "bar_b": ((-24, 114, -15, 122), 5, "#5b8f77", "#d3cfc0", "#6b3f3f", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "casarao_w": ((-15, 114, -6, 122), 5, "#97745f", "#c0ab98", "#5b4a45", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "galeria_do_largo": ((-6, 114, 5, 122), 5, "#4f8f72", "#d8d2c0", "#6d3b38",
                         "OSM 1517249597 e ponto Galeria do Largo; largo_praca_vista_arvores_02"),
    "casarao_p": ((5, 114, 18, 122), 5, "#a56f7c", "#d8d2c0", "#5b3038", "OSM 1517249596"),
    "bar_c": ((18, 114, 27, 122), 5, "#9a6a78", "#d8d2c0", "#5b3038", "OSM 1517249596; decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "casarao_x": ((27, 114, 35, 122), 5, "#7c7a86", "#a5a2a4", "#4c4553", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
    "casarao_y": ((51, 115, 66, 122), 5, "#6d8db0", "#c9ced4", "#5a4350", "decisão da Delciane em 23/12/2026: casas e bares, sem verde"),
}

PAROQUIA = dict(lote=(51, 55, 66, 77), fachada=10, porta_rua=(51, 64, 52, 68),
                fonte="OSM 794449845; igreja_sao_sebastiao_fachada_frontal")

# Menor que o real (OSM 794449274) para caber inteiro na tela: pedido da Delciane em 23/12/2026.
# `altura` vai do pé do pórtico ao alto da cúpula.
TEATRO = dict(corpo=(-8, -6, 14, 9), portico=(-3, 9, 9, 12), altura=18,
              fonte="foto da frente enviada pela Delciane em 23/12/2026")
# Pórtico baixo de cada lado do prédio, recuado: fotos da Delciane de 28/12/2026. A largura é encurtada, como o resto.
PORTICOS_LATERAIS = [(-12, 2, -8, 6), (14, 2, 18, 6)]
# A câmera se afasta quando a Del pisa na zona, para mostrar o quadro inteiro.
VISTAS = {
    "zona_teatro": (-15, 12, 21, 16), "quadro_teatro": (-9, -7, 15, 14),
    "zona_monumento": (-9, 81, 4, 88), "quadro_monumento": (-9, 67, 4, 82),
}

# --- Terraço do Teatro (largo_imagem_aerea_01, teatro_amazonas_escadaria_01/02,
# largo_praca_vista_ampla_01; eixo em gx 3, dado pelo poste central do OSM) ------
MUROS = [
    ((-30, -30, -29, 44), "balaustrada da Rua José Clemente"),
    ((32, -30, 33, 44), "balaustrada da Rua 10 de Julho"),
    ((-16, 19, -15, 44), "balaustrada do jardim"),
    ((21, 19, 22, 44), "balaustrada do jardim"),
    ((-16, 42, -9, 44), "muro de pedra na frente do jardim"),
    ((15, 42, 22, 44), "muro de pedra na frente do jardim"),
]
# Blocos fechados pelos gramados, pelas guardas curvas e pelo muro redondo, em metros inteiros.
# O desenho, com as curvas, está em teatro.py; esta lista sai de teatro.celulas_fechadas().
JARDINS = [
    (-15, 19, 0, 20), (6, 19, 21, 20), (-15, 20, 1, 27), (5, 20, 21, 27), (-15, 27, 0, 29), (6, 27, 21, 29),
    (-15, 29, -1, 31), (7, 29, 21, 31), (-15, 31, -3, 32), (9, 31, 21, 32), (-15, 32, -4, 33), (10, 32, 21, 33),
    (-15, 33, -5, 35), (11, 33, 21, 35), (-15, 35, -6, 39), (1, 35, 5, 36), (12, 35, 21, 39), (0, 36, 6, 37),
    (-1, 37, 7, 38), (-2, 38, 8, 40), (-15, 39, -7, 41), (13, 39, 21, 41), (-2, 40, 1, 41), (5, 40, 8, 41),
    (-15, 41, -8, 42), (-3, 41, 0, 42), (6, 41, 9, 42), (14, 41, 21, 42), (-15, 42, -14, 43), (-11, 42, -9, 43),
    (-3, 42, -1, 44), (7, 42, 9, 44), (15, 42, 17, 43), (20, 42, 21, 43),
]

# --- Objetos -------------------------------------------------------------------
# (gx, gy, tamanho)
# Saíram (-13, 54), (-8, 53), (-5, 54) e (0, 54): decisão da Delciane em 23/12/2026, menos árvores na parte de cima.
ARVORES_OSM = [
    (-27, 55, 1), (-40, 16, 1), (-42, 46, 1), (-43, 55, 1),
    (-19, 54, 1), (-11, 54, 1), (-2, 54, 1),
    (6, 54, 1), (14, 54, 1), (22, 61, 1), (22, 71, 1), (22, 81, 1),
    (24, 97, 1), (20, 103, 1), (5, 104, 1), (-8, 104, 1), (-13, 104, 1), (-20, 103, 1),
    (-30, 103, 1), (-42, 103, 2), (-56, 100, 1), (-69, 22, 1), (-37, 84, 2), (-33, 88, 2),
]
# Luzinhas no tronco e nos galhos baixos, aprovadas pela Delciane em 24/12/2026. `False` apaga todas, com a luz no chão.
LUZINHAS = True
ARVORES_COM_LUZINHAS = {
    (-27, 55), (-19, 54), (-11, 54), (-2, 54), (6, 54), (14, 54), (22, 61), (22, 71), (22, 81), (24, 97),
    (5, 104), (-8, 104), (-20, 103), (-56, 100),
}
# (-30, 100) do OSM fica de fora: está colada na de (-30, 103) e fecharia a passagem.
# Sem modelo, o poste é o de lanterna. "curvo": lanterna pendurada, com o braço para a rua; "branco": alto, de luz
# branca. Modelos da Etapa 7 (docs/etapa-7.md); os lugares não mudaram.
POSTES_OSM = [
    (-35, -11), (-39, 4), (-15, 54), (3, 54), (44, 57, "branco"), (27, 67, "branco"), (-4, 104), (-46, 103),
    (-69, 29, "curvo"), (-69, -8, "curvo"), (-69, 16, "curvo"), (-66, 49, "curvo"), (-66, 66, "curvo"),
    (-65, 84, "curvo"), (23, 88, "branco"),
]
# Decisão da Delciane em 23/12/2026: mais luzes. Pontos estimados nas zonas escuras.
POSTES_EXTRAS = [
    (-14, 67), (9, 67), (-14, 84), (9, 84),  # praça das ondas, em volta do monumento
    (-72, 86, "curvo"), (-52, 34), (-50, 72),  # mesa dos amigos e Rua José Clemente
    (45, 0, "branco"), (45, 26, "branco"), (45, 86, "branco"),  # Rua 10 de Julho
    (-27, 105), (14, 105),  # Rua Costa Azevedo
    (-22, 13), (27, 13), (-22, 34), (27, 34),  # terraço do Teatro
]
# Ajustes de 1 m para não sobrar vão estreito: bancos (-38, 104) e (-56, 98), lixeiras
# (-2, 52) e (22, 83).
# Saíram de trás de copas em 24/12/2026, porque a Del batia neles sem ver (BUG-10). Bancos: (-56, 99),
# (22, 68), (22, 78), (23, 93) e (22, 100). Lixeiras: (22, 82), (-12, 51), (-9, 51), (-2, 53), (2, 51) e (-31, 99).
# O terceiro item é para onde olha quem senta: decisão da Delciane em 23/12/2026, bancos virados para dentro do Largo.
BANCOS_OSM = [
    (-38, 27, "baixo"), (-36, 47, "baixo"), (-32, 55, "baixo"), (-23, 54, "baixo"), (10, 54, "baixo"),
    (-34, 63, "direita"), (-38, 83, "direita"), (-34, 89, "direita"), (-57, 95, "direita"),
    (-32, 97, "direita"), (-54, 99, "direita"),
    (19, 64, "esquerda"), (23, 73, "esquerda"), (20, 83, "esquerda"), (24, 86, "esquerda"),
    (21, 90, "esquerda"), (24, 101, "esquerda"),
    (-53, 102, "cima"), (-38, 103, "cima"), (-34, 103, "cima"), (-17, 104, "cima"), (10, 104, "cima"),
    (15, 103, "cima"),
]
LIXEIRAS_OSM = [(-12, 57), (-9, 57), (-2, 57), (2, 57), (22, 64), (24, 82), (-1, 103),
                (-50, 103), (-36, 97), (-34, 90)]

# Onde a Del e os amigos tiram a foto: no lugar de uma lixeira, pedido da Delciane em 02/01/2027. É o bloco do meio.
BANCO_DA_FOTO = (-24, 103)

# Plantas baixas entre troncos a menos de 2 m um do outro: sem elas sobraria um vão
# por onde a Del mal passa. Estimadas (há canteiros nas fotos, não nestes pontos).
PLANTAS = [(-12, 54), (-1, 54)]

# Telescópio de moeda apontado para o Teatro: pedido da Delciane em 24/12/2026, posição escolhida.
# Meio metro à esquerda do eixo do poste (3, 54), para a linha até o Teatro passar entre ele e a copa.
TELESCOPIO = (1, 60)

# Quiosques verdes fechados, só cenário: (retângulo, fonte)
QUIOSQUES = [
    ((-72, 25, -69, 33), "OSM 1517246654; largo_casa_luppi_entorno_01"),
    ((-72, 10, -69, 14), "largo_casa_luppi_entorno_01 (segundo quiosque, ao fundo)"),
    ((-41, 94, -36, 98), "largo_arvores_bancos_area_sombra"),
    ((-40, 101, -37, 103), "largo_arvores_bancos_area_sombra (menor, ao lado)"),
    ((27, 58, 29, 60), "igreja_sao_sebastiao_rua_aproximacao"),
]
# Bolas de pedra: (início, passo, quantidade, fonte)
BOLAS = [
    ((-58, -17), (0, 3), 13, "largo_imagem_aerea_01 (linha pontilhada)"),
    ((34, 57), (0, 3), 17, "igreja_sao_sebastiao_rua_aproximacao"),
    ((-56, 106), (3, 0), 7, "area_lateral_fachadas_ref"),
    ((-38, 50), (0, 3), 3, "largo_casa_luppi_entorno_02"),
]
# Grades de metal que fecham as ruas (area_lateral_fachadas_ref mostra a grade branca)
GRADES = [
    ((-72, -20, -30, -19), "fim da Rua José Clemente"),
    ((33, -20, 51, -19), "fim da Rua 10 de Julho, lado do Teatro"),
    ((35, 116, 51, 117), "fim da Rua 10 de Julho, lado da Galeria"),
    ((-75, -4, -74, 7), "Rua Barroso"),
    ((-83, 98, -82, 116), "Rua Costa Azevedo"),
    ((-67, 116, -59, 117), "Rua Marçal"),
    ((56, 41, 57, 55), "Rua Tapajós"),
    ((-29, 5, -12, 6), "lateral do Teatro"),
    ((18, 5, 32, 6), "lateral do Teatro"),
]
# Mesas com guarda-sol branco do Tambaqui (tambaqui_de_boa_fachada_ref)
MESAS_TAMBAQUI = [(-64, 52), (-60, 52), (-64, 56), (-60, 56), (-64, 60), (-60, 60)]

# Mesas na calçada dos bares da Rua Costa Azevedo (decisão da Delciane em 23/12/2026)
MESAS_BARES = [(-41, 112), (-36, 112), (-23, 112), (-18, 112), (19, 112), (24, 112)]

# Mesas de madeira na calçada da Rua José Clemente, perto dos bares: pedido da Delciane em 24/12/2026.
# Posições estimadas: Tambaqui de Boa, bar verde e Manauara House. As do Tambaqui ficam longe o bastante de
# Luiz Felipe e da dupla que conversa para ninguém tapar as cadeiras.
MESAS_MADEIRA = [(-70, 50), (-70, 56), (-70, 73), (-70, 76), (-70, 94), (-70, 97)]

# --- Decisões da Delciane --------------------------------------------------------
# Decisão da Delciane em 24/12/2026: no começo da calçada, com a banda de frente e o público de costas para o Largo
PALCO = (-57, 0, -48, 6)
# Atrás do palco, onde o desenho dele esconderia a Del inteira
PALCO_FUNDOS = (-57, -4, -48, 0)
AREA_PUBLICO = (-57, 7, -45, 17)
# Nas laterais, com a frente virada para o Largo, nenhuma dentro dele: decisão da Delciane em 24/12/2026.
# Lugares escolhidos pela equipe: quatro na Rua José Clemente e três na beira da calçada da Rua 10 de Julho.
BARRACAS = {
    "barraca_kikao": (-63, 68, -60, 71), "barraca_churrasquinho": (-63, 76, -60, 79),
    "barraca_boa": (-63, 94, -60, 97), "barraca_momo": (-63, 102, -60, 105),
    "barraca_tacaca": (31, 76, 34, 79), "barraca_pipoca": (31, 86, 34, 89), "barraca_cupuacu": (31, 96, 34, 99),
}
MESA_AMIGOS = (-72, 89, -68, 91)  # calçada da frente, na Rua José Clemente
MONUMENTO = (-7, 72, 2, 81)  # OSM 1155910709
# Colisão redonda, em retângulos: os cantos ficam livres. FRENTE_BACIA é onde a Del passa de trás para a frente.
MONUMENTO_BLOCOS = [(-5, 72, 0, 81), (-6, 73, 1, 80), (-7, 74, 2, 79)]
FRENTE_BACIA = 78.25
# Luz suave no violinista e em quem assiste (24/12/2026)
LUZ_VIOLINISTA = (18, 46, 3.6, 2.6)
ESTOJO = (19.25, 46.125)  # aberto no chão
ESTOJO_CORPO = (19, 44, 20, 46)  # a Del não pisa nele nem passa entre ele e o muro
# Refletores no chão, sem colisão (decisão da Delciane em 23/12/2026: mais luzes)
REFLETORES = [(-6, 80), (0, 80), (-6, 10), (11, 10)]
REFLETORES_JARDIM = [(-8, 27), (13, 27), (-10.5, 38), (15.5, 38), (2.5, 42)]  # vasos, jardins baixos e nicho
# só na peça: bacia, pedestal, corpo com colunas e estátua do alto
LUZ_MONUMENTO = [(-2.5, 77.5, 5, 2.6), (-2.5, 74, 2.6, 2.6), (-2.5, 69.8, 2.8, 3)]

# Pontos onde ficam personagens e lugares: pés, em metros
PONTOS = {
    "del_inicio": (25.875, 68.75), "carro_parada": (42.7, 69),
    "manauara_mesa": (-70, 91.3), "luiz_felipe": (-70, 60),
    "marcos": (6, 15.5),
    "palco": (-52.5, 6.75), "publico": (-52.5, 11.5), "monumento": (-2.5, 81.5),
    "teatro_porta": (3, 12), "paroquia_porta": (50.5, 66),
    # Quem conversa. A posição em volta da mesa é estimada: três atrás dela e um na ponta.
    "npc_maria_gabriela": (-71.25, 89), "npc_beatriz_lorena": (-69.5, 89),
    "npc_isabele": (-67.75, 89), "npc_wesley": (-66.75, 91.75),
    "npc_luiz_felipe": (-70, 60), "npc_marcos": (6, 14.5),
    # As barracas: a frente do balcão, onde a Del para, e os pés de quem vende, 10 px acima do pé da barraca
    "barraca_kikao": (-59.25, 70.375), "barraca_churrasquinho": (-59.25, 78.375),
    "barraca_boa": (-59.25, 96.375), "barraca_momo": (-59.25, 104.375),
    "barraca_tacaca": (30.25, 78.375), "barraca_pipoca": (30.25, 88.375), "barraca_cupuacu": (30.25, 98.375),
    "dono_kikao": (-61.875, 70.375), "dono_churrasquinho": (-61.875, 78.375),
    "npc_vendedora_boa": (-61.875, 96.375), "npc_vendedora_momo": (-61.875, 104.375),
    "dono_tacaca": (32.875, 78.375), "dono_pipoca": (32.875, 88.375), "dono_cupuacu": (32.875, 98.375),
    # A banda, em cima do palco; "palco_ordem" é a linha que decide quem fica atrás dele
    "palco_ordem": (-52.5, .0625), "banda_vocalista": (-52.5, 3.875), "banda_baterista": (-52.5, 1.75),
    "banda_guitarra": (-54.25, 3.125), "banda_baixo": (-50.75, 3.125),
    # Pedidos da Delciane em 24/12/2026. O telescópio é o pé do pedestal
    "telescopio": (1.5, 60.75), "violinista": (18, 45.5),
    # Um ponto por lado do monumento, onde a Del olha cada barco
    "barco_sul": (-2.5, 82), "barco_norte": (-2.5, 70.625), "barco_oeste": (-8, 76.5), "barco_leste": (3, 76.5),
    # A foto com os amigos: na frente do banco, onde a Del se senta, e quem fotografa
    "foto": (-23.5, 104.625), "foto_camera": (-23.5, 107.5),
}
# Figurantes: (gx, gy, pessoa, pose, dança, até gx, até gy, foto). Pessoa é a linha da folha, de 0 a 19.
# Lugares escolhidos para dar vida às cenas, sem fonte: não são pessoas reais.
FIGURANTES = [
    # público do show, de frente para o palco, com um corredor no meio
    *((gx, gy, p, "costas", True, None) for gx, gy, p in (
        (-56.25, 8.75, 4), (-54.25, 9.25, 9), (-50.75, 8.75, 6), (-48.75, 9.25, 12),
        (-55.5, 11.25, 11), (-53.75, 11.75, 5), (-51, 11.25, 8), (-49, 11.75, 13),
        (-56.25, 13.75, 7), (-54.25, 14, 10), (-50.5, 13.75, 4), (-48.5, 14.25, 9))),
    # parados nas bordas
    (-46.5, 11, 13, "costas", False, None), (-46.25, 14.5, 6, "costas", False, None),
    (-55.5, 16.25, 8, "costas", False, None), (-53.75, 16.75, 12, "costas", False, None),
    (-50, 16.75, 10, "costas", False, None),
    # clientes das barracas, no lado de cima do balcão ou um passo atrás; a frente de quem vende fica livre
    *((gx, gy, p, "esquerda", False, None) for gx, gy, p in (
        (-59, 68.5, 17), (-59, 76.5, 14), (-57.5, 77.5, 3), (-59, 94.5, 11), (-59, 102.5, 7))),
    *((gx, gy, p, "direita", False, None) for gx, gy, p in (
        (30, 76.5, 16), (28.5, 77.5, 19), (30, 86.5, 10), (28.5, 87.5, 5), (30, 96.5, 4), (28.5, 97.5, 9))),
    # conversando na praça, nas ruas e no Tambaqui
    (-17, 62, 5, "direita", False, None), (-15.5, 62, 8, "esquerda", False, None),
    (5, 91, 12, "direita", False, None), (6.5, 91, 4, "esquerda", False, None),
    (-28.5, 112.75, 9, "direita", False, None), (-27, 112.75, 13, "esquerda", False, None),
    (-71, 54.5, 10, "direita", False, None), (-69.5, 54.5, 6, "esquerda", False, None),
    # perto da Paróquia
    (47, 74, 11, "direita", False, None), (49.5, 74, 7, "esquerda", False, None), (48.25, 73, 5, "frente", False, None),
    # em volta do violinista, com o meio livre para quem joga ver
    (15.75, 46.25, 8, "direita", False, None), (16.5, 48.25, 13, "costas", False, None),
    (20.75, 47.5, 14, "esquerda", False, None),
    # andando
    (-24, 108.5, 0, "direita", False, 16), (-24, 48, 1, "direita", False, 11),
    (-22, 95.5, 2, "direita", False, 12), (-54, 20, 3, "direita", False, -44),
    # Mais gente na rua e no Largo, a pedido da Delciane em 24/12/2026.
    # Duplas tirando foto uma da outra: monumento, Teatro, escadaria, praça e Paróquia
    *(f for x, y, a, b in (
        (-10.5, 83, 0, 7), (4, 82.5, 6, 1), (-6.5, 16.75, 12, 19), (1.75, 45.5, 16, 17),
        (-27, 71, 14, 15), (46.5, 61.5, 4, 3), (-52, 80, 18, 9))
      for f in ((x, y, a, "direita", False, None, None, "primeiro"),
                (x + 2.5, y, b, "esquerda", False, None, None, "segundo"))),
    # conversando
    *(f for x, y, a, b in (
        (-9, 90.5, 15, 16), (17, 78, 17, 14), (-28, 84, 18, 5), (-50, 50, 8, 17), (47, -2, 19, 10), (-36, 33, 13, 2))
      for f in ((x, y, a, "direita", False, None), (x + 1.5, y, b, "esquerda", False, None))),
    # andando para o lado
    (-30, 75, 10, "direita", False, -10), (-6, 92.5, 19, "direita", False, 9), (7, 64, 16, "esquerda", False, -11),
    (-56, 109.5, 15, "direita", False, -44), (14, 111.75, 10, "esquerda", False, -12),
    # andando para cima e para baixo: praça, calçadas da Rua 10 de Julho, Rua José Clemente e lados do Teatro
    # Quem anda fica fora da tela de `del_inicio`: na passagem da abertura para o jogo, todos voltam ao começo.
    *((x, y, p, "frente" if ate > y else "costas", False, None, ate) for x, y, p, ate in (
        (14, 82, 11, 97), (-21, 93, 8, 77), (47.5, 88, 6, 108), (48.5, 34, 17, 8), (31, 111, 2, 103), (31.5, 46, 9, 57),
        (-62, 20, 7, 44), (-55.5, 86, 12, 66), (-53, 40, 13, 62), (-46, 82, 0, 60), (-25, 10, 5, 40), (24, 40, 15, 16))),
]
ROTULOS = {
    "Teatro Amazonas": (2, -12), "Paróquia de São Sebastião": (56, 58),
    "Manauara House": (-78, 86.5), "Mesa dos amigos": (-66, 92.3), "Tambaqui de Boa": (-79, 52),
    "Caipirinha da Boa": (-61.5, 98.3), "Caipirinha da Momo": (-61.5, 106.3),
    "Kikão": (-61.5, 72.3), "Churrasquinho": (-61.5, 80.3), "Tacacá": (32.5, 80.3), "Pipoca": (32.5, 90.3),
    "Doce de cupuaçu": (32.5, 100.3),
    "Palco": (-52.5, -6), "Público": (-52.5, 12), "Marcos": (6, 17.5),
    "Monumento": (-2.5, 84), "Galeria do Largo": (0, 118),
    "Rua José Clemente": (-62, 36), "Rua 10 de Julho": (41, 26), "Rua Costa Azevedo": (-14, 109),
    "Largo de São Sebastião": (-4, 92), "Carro da chegada": (39, 72), "Del começa aqui": (25.875, 70.5),
}
# Gente sentada, a pedido da Delciane em 24/12/2026. Lugares escolhidos, sem fonte: não são pessoas reais.
# Nas mesas: (canto da mesa, pessoa na cadeira da esquerda, pessoa na da direita). `None` é cadeira vazia.
SENTADOS_MESAS = [
    ((-64, 52), 1, 2), ((-60, 52), 3, None), ((-64, 56), 4, 5),
    ((-60, 56), 9, 11), ((-60, 60), 7, 14), ((-64, 60), None, 15),
    ((-41, 112), 6, 8), ((-36, 112), 10, 12), ((-18, 112), 16, 17),
    ((-23, 112), None, 18), ((19, 112), 13, 19), ((24, 112), 1, None),
    ((-70, 50), 0, 12), ((-70, 73), 0, 2), ((-70, 76), 3, None),
    ((-70, 94), 4, 5), ((-70, 97), None, 6),
]
# Nos bancos da praça, um por banco: (posição em BANCOS_OSM, pessoa)
SENTADOS_BANCOS = [
    ((-38, 27), 11), ((-36, 47), 7), ((-32, 55), 9), ((10, 54), 8), ((-34, 63), 18),
    ((-32, 97), 14), ((19, 64), 15), ((23, 73), 19),
    ((20, 83), 16), ((24, 101), 17), ((-38, 103), 1), ((-17, 104), 3), ((10, 104), 5),
]
