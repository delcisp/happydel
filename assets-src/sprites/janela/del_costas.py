"""A Del em primeiro plano, sentada no carro, de costas, olhando pela janela.

O rosto não aparece: o foco é a praça. É a vista de costas da ficha aprovada, com o cabelo liso e comprido,
nas cores da cena do carro (cabine-del.png).
"""
from PIL import Image

from traco import canvas, clipped, curve, fill, outlined, strand

SKIN, SKIN_LIT, SKIN_DARK = "#c5754b", "#dc935f", "#a4553a"
HAIR, HAIR_DARK, HAIR_MID, HAIR_LIT = "#2a252b", "#18151c", "#383139", "#6a5c66"
LINE, TOP, CREAM = "#16121a", "#231f26", "#ecc79c"
WIDTH, HEIGHT = 210, 270

BODY = [
    (54, 160), (90, 160), (106, 171), (126, 176), (142, 184), (150, 200), (154, 224), (156, 250), (157, 330),
    (-11, 330), (-10, 250), (-8, 224), (-4, 200), (4, 184), (20, 176), (38, 171),
]
BACK_HAIR = [
    (70, 74), (87, 76), (101, 84), (109, 98), (112, 116), (112, 138), (113, 160), (114, 184), (113, 210), (110, 238),
    (106, 330), (22, 330), (21, 240), (20, 212), (23, 186), (27, 162), (30, 140), (32, 118), (36, 99), (45, 84), (56, 77),
]


def shoulders() -> Image.Image:
    body = canvas(WIDTH, HEIGHT)
    fill(body, curve(BODY), SKIN)
    mask = body.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    # Sombra do cabelo nas costas e luz da praça no ombro da direita.
    strand(paint, [(104, 150), (115, 184), (117, 220), (113, 256), (112, 330)], 14, SKIN_DARK)
    strand(paint, [(32, 150), (20, 186), (17, 220), (20, 256), (20, 330)], 12, SKIN_DARK)
    strand(paint, [(112, 173.6), (129, 178.4), (142, 187), (149.4, 203), (153, 226), (155, 300)], 5, SKIN_LIT)
    # O top preto, com as costas cavadas, e a alça clara da bolsa no outro ombro.
    fill(paint, curve([(60, 226), (110, 224), (124, 219), (132, 228), (136, 246), (138, 330), (2, 330), (6, 246), (12, 228)]), LINE)
    fill(paint, curve([(60, 228), (110, 226), (124, 221), (130.6, 229), (134.4, 247), (136.4, 330), (4, 330), (8, 247), (14, 230)]), TOP)
    for strap, width, color in [
        ([(110, 160), (121, 178), (126, 200), (127, 236), (127, 250)], 7.6, TOP),
        ([(34, 160), (22, 178), (16, 200), (15, 236), (15, 250)], 7.6, TOP),
        ([(28, 160), (15, 180), (13, 200), (24, 222), (50, 240)], 5, CREAM),
    ]:
        strand(paint, strap, width + 2, LINE)
        strand(paint, strap, width, color)
    clipped(body, paint, mask)
    return outlined(body, 1.1)


def back_hair() -> Image.Image:
    """Massa lisa de cabelo, com pontas finas, poucas divisões escuras e o brilho em manchas."""
    hair = canvas(WIDTH, HEIGHT)
    fill(hair, curve(BACK_HAIR), HAIR)
    for points, width in [
        ([(110, 118), (114, 150), (118, 182), (121, 208)], 5),
        ([(108, 170), (114, 204), (116, 236), (111, 266)], 8),
        ([(33, 118), (25, 152), (18, 186), (11, 210)], 6),
        ([(30, 170), (19, 206), (15, 238), (18, 268)], 8),
    ]:
        strand(hair, points, width, HAIR)
    mask = hair.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    for points, width, color in [
        ([(84, 74), (98, 96), (101, 128), (100, 166), (102, 214), (98, 300)], 9, HAIR_MID),
        ([(58, 75), (46, 100), (43, 132), (42, 170), (37, 216), (38, 300)], 11, HAIR_MID),
        ([(74, 74), (78, 104), (76, 140), (77, 184), (74, 300)], 8, HAIR_MID),
        ([(80, 72), (88, 98), (89, 130), (88, 168), (90, 216), (87, 300)], 2.2, HAIR_DARK),
        ([(68, 72), (63, 100), (62, 134), (61, 172), (57, 222), (58, 300)], 2.2, HAIR_DARK),
        ([(50, 74), (38, 100), (36, 130), (33, 166), (28, 212), (29, 300)], 1.8, HAIR_DARK),
        ([(94, 76), (106, 100), (107, 130), (107, 168), (109, 206), (105, 300)], 1.8, HAIR_DARK),
        ([(69, 168), (67, 206), (69, 244), (66, 310)], 4.6, HAIR_DARK),
        ([(95, 186), (96, 220), (94, 252), (93, 310)], 4, HAIR_DARK),
        ([(48, 190), (46, 222), (49, 256), (47, 310)], 4, HAIR_DARK),
    ]:
        strand(paint, points, width, color)
    # O brilho acompanha a volta da cabeça, em faixa quebrada, como na ficha.
    for points in [
        [(39, 114), (42, 102), (48, 97), (47, 105), (52, 100), (49, 113), (45, 108), (41, 120)],
        [(53, 105), (55, 95), (62, 92), (62, 100), (66, 96), (65, 107), (61, 102), (58, 111), (56, 103)],
        [(71, 103), (73, 93), (79, 90), (81, 98), (85, 96), (85, 107), (81, 101), (78, 110), (75, 101)],
        [(91, 105), (90, 94), (96, 97), (98, 105), (101, 102), (104, 115), (99, 110), (96, 114)],
        [(100, 172), (102, 160), (105, 172), (106, 186), (104, 182), (103, 192)],
        [(50, 196), (52, 184), (55, 196), (56, 210), (53, 205), (51, 216)],
        [(79, 184), (82, 174), (84, 186), (85, 198), (82, 194), (81, 202)],
    ]:
        fill(paint, points, HAIR_LIT)
    clipped(hair, paint, mask)
    return outlined(hair, 1.1)


def del_from_behind() -> Image.Image:
    figure = shoulders()
    figure.alpha_composite(back_hair())
    return figure
