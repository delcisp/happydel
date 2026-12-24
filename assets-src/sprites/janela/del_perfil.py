"""A Del em primeiro plano, sentada no carro, com o rosto virado para a janela.

É a mesma Del da cena do carro (cabine-del.png), de perfil: olhos grandes, nariz pequeno, rosto redondo,
orelha entre as mechas, cordão, alça preta e as cores tiradas de lá.
"""
from PIL import Image

from traco import canvas, clipped, curve, fill, mix, outlined, strand

SKIN, SKIN_LIT, SKIN_DARK, SKIN_DEEP = "#c5754b", "#dc935f", "#a4553a", "#874231"
HAIR, HAIR_DARK, HAIR_MID, HAIR_LIT = "#2a252b", "#18151c", "#383139", "#6a5c66"
LINE = "#16121a"
TOP, CREAM, GOLD = "#231f26", "#ecc79c", "#e2b04e"
WIDTH, HEIGHT = 210, 270

FACE = [
    (80, 72), (96, 74), (105, 82), (109.4, 92), (110.2, 101), (109.2, 108), (109.8, 113), (112.4, 118.4), (114.6, 122),
    (113.2, 124.6), (110.6, 126), (110.6, 128.4), (111.8, 131), (110.4, 133), (110.8, 135.6), (108.8, 138), (108.4, 142),
    (105.4, 147.2), (99, 149.8), (91, 147.6), (82, 141), (75, 131), (72, 100),
]
BODY = [
    (74, 132), (93, 145), (95, 160), (98, 171), (110, 177), (126, 182), (138, 194), (144, 214), (147, 240), (148, 270), (148, 330),
    (0, 330), (0, 200), (30, 186), (60, 174), (70, 158),
]
#: Cabelo de trás e, por cima do rosto, a mecha da frente; a orelha aparece entre os dois.
HAIR_BACK = [
    (101, 74), (94, 63), (80, 56), (63, 56), (46, 63), (34, 77), (27, 96), (24, 120), (19, 146), (13, 174), (6, 204), (1, 236),
    (-4, 268), (-4, 330), (84, 330), (91, 292), (90, 262), (87, 232), (84, 204), (80, 176), (78, 150), (76, 120), (80, 96), (92, 82),
]
FRONT_LOCK = [
    (89, 58), (97, 63), (103, 71), (106.4, 80), (101, 78.6), (95, 82.4), (90.6, 91), (88.4, 104), (87.6, 120), (88, 138), (90, 154),
    (94.4, 172), (98, 192), (99.4, 214), (97, 236), (94, 218), (88.6, 230), (86, 206), (80, 186), (75, 160), (73, 134),
    (73.4, 108), (76, 84), (81, 64),
]


def eye(face: Image.Image, is_blinking: bool) -> None:
    if is_blinking:
        strand(face, [(94.4, 110), (98, 114.4), (103, 115.4), (108.6, 113)], 2.2, LINE)
        strand(face, [(96, 104.4), (100.6, 102.6), (106, 103.6)], 0.9, SKIN_DARK)
        return
    fill(face, curve([(95.6, 107), (99, 103.6), (104, 102.6), (107.4, 104), (107.8, 109.6), (106.4, 115.2), (102.4, 117), (98.2, 115)]), "#efe3da")
    fill(face, curve([(101, 104), (104, 102.8), (107, 104), (107.9, 109.6), (107, 114.2), (104.6, 116.4), (102, 114.6), (100.4, 110)]), "#1b1418")
    fill(face, curve([(102.4, 111.4), (105, 110.6), (107, 111.6), (106.2, 114.8), (104.4, 115.8), (102.8, 114.4)]), "#573128")
    fill(face, curve([(102.4, 105.6), (104.6, 105.4), (104.8, 108.4), (102.6, 108.8)]), "#fff6ec")
    # Cílios grossos em cima, puxados para trás, como na cena do carro.
    strand(face, [(91.4, 105.8), (94.6, 104.8), (99, 102), (104.6, 100.8), (110.2, 102.6)], 3.3, LINE)
    strand(face, [(92.4, 109.4), (95.2, 106.8), (98, 104)], 2, LINE)
    strand(face, [(98.4, 115.6), (102.4, 117.6), (106.6, 116)], 0.9, SKIN_DEEP)
    strand(face, [(95.6, 101), (100, 98.2), (105.6, 97.6)], 0.9, SKIN_DARK)


def head(is_blinking: bool) -> Image.Image:
    face = canvas(WIDTH, HEIGHT)
    fill(face, curve(FACE), SKIN)
    mask = face.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    # Sombra chapada junto do cabelo e embaixo do queixo; luz da praça na testa e na bochecha.
    fill(paint, curve([(74, 74), (98, 72), (106.6, 81), (99, 83), (93.6, 91), (91.4, 104), (90.8, 118), (91, 132), (94, 143), (106, 148), (98, 156), (72, 146)]), SKIN_DARK)
    fill(paint, curve([(95, 118), (94, 130), (96, 141), (104.6, 146.4), (100, 149), (106, 146), (107.4, 139), (108, 124)]), SKIN)
    strand(paint, [(104, 82), (108.4, 92), (109.4, 102)], 2.6, SKIN_LIT)
    fill(paint, curve([(110.4, 116.4), (113.4, 120), (113, 122.8), (110.6, 121.6)]), SKIN_LIT)
    fill(paint, curve([(98, 122.4), (104, 121.6), (106.4, 124.4), (103, 126.8), (98.4, 125.8)]), mix(SKIN, "#d2603f", 0.35))
    clipped(face, paint, mask)
    face = outlined(face, 1.1)
    eye(face, is_blinking)
    strand(face, [(93.6, 94), (97.6, 90.8), (102.6, 90.4), (108, 93)], 2.7, LINE)
    strand(face, [(108.6, 124.8), (110.4, 123.2), (111.8, 124.2)], 1.2, SKIN_DEEP)
    # Sorriso de boca fechada, igual ao de dentro do carro.
    strand(face, [(99.6, 129.4), (102.4, 132.4), (106.4, 133.6), (111.4, 132.8)], 1.4, "#702c28")
    strand(face, [(105, 136.6), (107.6, 137.2), (110, 136.2)], 1.3, "#b05442")
    return face


def shoulders() -> Image.Image:
    body = canvas(WIDTH, HEIGHT)
    fill(body, curve(BODY), SKIN)
    mask = body.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    fill(paint, curve([(72, 134), (94, 148), (93.6, 156), (90, 164), (84, 176), (66, 172)]), SKIN_DARK)
    strand(paint, [(104, 175.6), (126, 184), (138, 197), (143, 216), (146, 244), (147, 300)], 5, SKIN_LIT)
    fill(paint, curve([(104, 206), (112, 222), (116, 246), (118, 300), (90, 300), (90, 200)]), SKIN_DARK)
    # Top preto e alças: a dele e a clara da bolsa.
    fill(paint, [(-5, 216), (60, 206), (94, 214), (104, 232), (109, 262), (110, 300), (-5, 300)], TOP)
    strand(paint, [(98, 168), (105, 186), (108, 210), (108, 236)], 8.4, LINE)
    strand(paint, [(98, 168), (105, 186), (108, 210), (108, 236)], 6.4, TOP)
    strand(paint, [(88, 168), (96, 190), (101, 214), (106, 250), (108, 300)], 6.4, LINE)
    strand(paint, [(88, 168), (96, 190), (101, 214), (106, 250), (108, 300)], 4.6, CREAM)
    strand(paint, [(82, 158), (90, 162.6), (97.4, 164.4)], 1.5, GOLD)
    clipped(body, paint, mask)
    return outlined(body, 1.1)


def locks(shape: list, tips: list, lines: list, shine: list) -> Image.Image:
    """Massa lisa de cabelo, com pontas finas, poucas divisões escuras e o brilho em manchas."""
    hair = canvas(WIDTH, HEIGHT)
    fill(hair, curve(shape), HAIR)
    for points, width in tips:
        strand(hair, points, width, HAIR)
    mask = hair.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    for points, width, color in lines:
        strand(paint, points, width, color)
    for points in shine:
        fill(paint, points, HAIR_LIT)
    clipped(hair, paint, mask)
    return outlined(hair, 1.1)


def back_hair() -> Image.Image:
    tips = [
        ([(26, 104), (15, 142), (4, 176), (-8, 204)], 7),
        ([(22, 150), (10, 190), (3, 230), (2, 268)], 9),
        ([(82, 190), (90, 222), (95, 250), (91, 280)], 8),
    ]
    lines = [
        ([(82, 58), (58, 78), (49, 112), (47, 154), (51, 204), (52, 290)], 13, HAIR_MID),
        ([(70, 57), (44, 82), (34, 122), (26, 172), (18, 226), (16, 290)], 7, HAIR_MID),
        ([(88, 60), (70, 82), (64, 116), (64, 156), (70, 204), (74, 290)], 2.2, HAIR_DARK),
        ([(76, 57), (52, 80), (41, 118), (36, 162), (34, 216), (35, 290)], 2.2, HAIR_DARK),
        ([(66, 176), (62, 214), (62, 250), (60, 300)], 5, HAIR_DARK),
        ([(30, 190), (24, 222), (25, 260), (26, 300)], 4, HAIR_DARK),
        ([(76, 128), (75, 160), (80, 200), (84, 240), (84, 300)], 5, HAIR_DARK),
    ]
    shine = [
        [(33, 96), (37, 86), (42, 82), (41, 90), (45, 86), (43, 98), (39, 93), (36, 104)],
        [(46, 90), (49, 78), (57, 74), (56, 82), (61, 78), (59, 90), (55, 85), (52, 95), (50, 86)],
        [(65, 86), (67, 75), (75, 72), (74, 80), (78, 77), (75, 89), (72, 82), (69, 92)],
        [(24, 164), (27, 150), (29, 158), (27, 172), (24, 182)],
        [(56, 186), (59, 176), (61, 188), (63, 200), (60, 196), (58, 206)],
    ]
    return locks(HAIR_BACK, tips, lines, shine)


def front_hair() -> Image.Image:
    tips = [
        ([(96, 168), (102, 192), (105, 214), (102, 238)], 5),
        ([(84, 180), (91, 206), (94, 230), (91, 252)], 6),
    ]
    lines = [
        ([(93, 61), (83, 82), (80.6, 112), (81, 144), (86, 176), (92, 204), (94, 236)], 5, HAIR_MID),
        ([(99, 68), (87, 87), (84.6, 114), (85, 142), (90, 172), (96, 202)], 1.6, HAIR_DARK),
        ([(86, 62), (77.4, 88), (76, 120), (78, 152), (84, 186)], 1.8, HAIR_DARK),
    ]
    shine = [
        [(79, 86), (81, 77), (86, 72), (86, 79), (91, 75), (88, 85), (85, 81), (82.6, 90)],
        [(88, 168), (90.6, 160), (93.4, 172), (97, 186), (94, 184), (95, 194), (91, 182)],
    ]
    return locks(FRONT_LOCK, tips, lines, shine)


def ear() -> Image.Image:
    image = canvas(WIDTH, HEIGHT)
    fill(image, curve([(76, 109), (71.4, 108), (69, 111), (68.6, 116), (70, 122), (73, 126), (77, 125)]), SKIN)
    fill(image, curve([(76, 112), (72.6, 111.4), (71.4, 115), (73, 120), (76, 122)]), SKIN_DARK)
    return outlined(image, 1)


def del_looking_out(is_blinking: bool = False) -> Image.Image:
    figure = shoulders()
    for part in (head(is_blinking), back_hair(), ear(), front_hair()):
        figure.alpha_composite(part)
    return figure


if __name__ == "__main__":
    import sys
    from pathlib import Path

    from traco import finish

    # Comparação com a cena do carro, no mesmo tamanho de cabeça.
    cabin = Image.open(Path(__file__).parents[1] / "cabine/cabine-del.png").convert("RGB").crop((245, 35, 375, 200))
    board = Image.new("RGB", (2 * 780 + 500, 1080), "#2a3b6e")
    board.paste(cabin.resize((780, 990), Image.Resampling.NEAREST), (0, 0))
    small = finish(del_looking_out())
    board.paste(small.resize((840, 1080), 0), (790, 0), small.resize((840, 1080), 0))
    blink = finish(del_looking_out(True)).crop((60, 60, 130, 160)).resize((350, 500), 0)
    board.paste(blink, (1640, 100), blink)
    board.save(sys.argv[1])
