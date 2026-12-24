"""A Del em primeiro plano, sentada no carro, com o rosto virado para a janela.

Cabelo liso, solto e comprido, pele, top preto e alças seguem a cena do carro.
"""
from PIL import Image

from traco import INK, canvas, clipped, curve, fill, halo, mix, outlined, strand

SKIN, SKIN_LIT, SKIN_DARK = "#b4633f", "#dc8f5f", "#7d3f35"
HAIR, HAIR_DARK, HAIR_MID, HAIR_LIT = "#241c26", "#161119", "#3b303c", "#7a6875"
WIDTH, HEIGHT = 210, 270

FACE = [
    (84, 76), (99, 80), (106, 90), (108, 99), (107.4, 105), (109.5, 110), (114.5, 117.5), (115.6, 120.5), (112.6, 123.4),
    (109.8, 124.8), (110.4, 127.4), (112.9, 130), (111.2, 132.8), (112.2, 135.6), (109.4, 138.4), (109.6, 141.6), (110, 146),
    (106, 150.6), (99, 151.6), (90, 148), (80, 141), (72, 128), (70, 100),
]
BODY = [
    (76, 136), (92, 148), (95, 162), (99, 173), (113, 181), (130, 188), (142, 201), (148, 222), (151, 246), (152, 272), (152, 330),
    (0, 330), (0, 200), (30, 186), (62, 174), (72, 160),
]
HAIR_BACK = [
    (97, 74), (90, 63), (76, 57), (59, 58), (43, 66), (32, 81), (26, 101), (23, 124), (17, 148), (12, 172), (4, 200), (-3, 232),
    (-6, 275), (100, 275), (104, 250), (103, 228), (97, 206), (91, 186), (87, 166), (86, 148), (83, 130), (83.6, 112), (86, 98), (91, 89), (98, 84), (103, 82),
]


def del_looking_out(is_blinking: bool = False) -> Image.Image:
    body = canvas(WIDTH, HEIGHT)
    fill(body, curve(BODY), SKIN)
    mask = body.getchannel("A")
    light = canvas(WIDTH, HEIGHT)
    # A luz do Largo entra pela direita: ombro e braço.
    fill(light, curve([(98, 171), (114, 180), (132, 187), (146, 202), (154, 224), (158, 272), (158, 330), (146, 330), (145, 270), (142, 236), (134, 208), (120, 194), (104, 184)]), SKIN_LIT)
    fill(light, curve([(74, 138), (92, 150), (91, 160), (94, 172), (88, 178), (70, 172)]), SKIN_DARK)
    fill(light, [(-5, 212), (60, 200), (92, 212), (112, 230), (122, 275), (-5, 275)], "#17141c")
    strand(light, [(99, 168), (108, 190), (114, 212), (118, 236)], 7, "#17141c")
    strand(light, [(101, 172), (110, 190), (116, 210)], 1.4, "#4b424c")
    # Alça clara da bolsa.
    strand(light, [(86, 172), (97, 196), (106, 226), (113, 262), (116, 300)], 4.6, "#d9b48c")
    clipped(body, light, mask)
    body = outlined(body, 1.1)

    face = canvas(WIDTH, HEIGHT)
    fill(face, curve(FACE), SKIN)
    mask = face.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    halo(paint, 114, 116, 30, "#f0a56c", 200)
    fill(paint, curve([(74, 128), (84, 141), (95, 147), (104, 149), (98, 155), (70, 150)]), mix(SKIN, SKIN_DARK, 0.65))
    fill(paint, curve([(70, 80), (100, 80), (104, 92), (94, 98), (88, 120), (86, 146), (70, 146)]), mix(SKIN, SKIN_DARK, 0.55))
    halo(paint, 97, 127, 9, "#e06a50", 120, 0.6)
    clipped(face, paint, mask)
    face = outlined(face, 1.1)
    # Olho de perfil, com os cílios, a sobrancelha e a boca sorrindo de leve.
    if is_blinking:
        strand(face, [(97, 110), (100, 112.4), (104, 112.6), (108.4, 111)], 1.9, INK)
        strand(face, [(98.6, 107), (102, 105.6), (105, 106)], 0.8, SKIN_DARK)
    else:
        fill(face, curve([(98.6, 109.6), (101, 106.4), (104.4, 105.6), (105.4, 109), (104.6, 113), (101.4, 113.4)]), "#f6ece6")
        fill(face, curve([(101.8, 106.4), (104.6, 105.8), (105.6, 109.4), (104.6, 113), (102.2, 112.6), (101.2, 109.6)]), "#1d1118")
        fill(face, curve([(103.2, 107), (104.4, 107), (104.4, 108.8), (103.2, 108.8)]), "#ffe9c0")
        strand(face, [(96.4, 110.8), (99, 106.4), (103, 104.2), (108.4, 104.2)], 2, INK)
        strand(face, [(103, 104.6), (107, 103.6), (110, 101.4)], 1.4, INK)
        strand(face, [(99.4, 113.4), (102, 114.4), (105, 113.6)], 0.9, SKIN_DARK)
    strand(face, [(94.6, 100.8), (98.6, 96.6), (103, 95.8), (107, 97.4)], 2.1, "#1f1519")
    strand(face, [(108.6, 121.4), (110.4, 120), (112, 121.4)], 1, SKIN_DARK)
    fill(face, curve([(103.4, 131), (108, 128.6), (112.4, 129.6), (110.6, 132.6)]), "#a83f3c")
    fill(face, curve([(104, 132), (110.6, 132.8), (111.6, 135.4), (107.6, 136.4)]), "#cc5a50")
    strand(face, [(100.4, 129.4), (103.4, 132), (107.4, 132.8), (111.6, 132.4)], 1.1, "#4b1a24")
    body.alpha_composite(face)

    hair = canvas(WIDTH, HEIGHT)
    fill(hair, curve(HAIR_BACK), HAIR)
    # Pontas soltas, para o contorno não ficar reto.
    for points, width in (
        ([(28, 100), (16, 138), (4, 172), (-6, 200)], 7),
        ([(22, 150), (8, 190), (2, 230), (4, 262)], 9),
        ([(88, 160), (99, 186), (110, 214), (107, 246)], 7),
        ([(92, 190), (106, 218), (116, 240), (114, 262)], 5),
        ([(100, 214), (110, 240), (108, 270), (102, 290)], 8),
        ([(86, 142), (92, 166), (103, 190), (108, 206)], 3.4),
    ):
        strand(hair, points, width, HAIR)
    mask = hair.getchannel("A")
    paint = canvas(WIDTH, HEIGHT)
    locks = [
        ([(88, 66), (74, 84), (66, 116), (66, 150), (74, 190), (82, 230), (80, 280)], 5, HAIR_DARK),
        ([(84, 63), (58, 84), (47, 120), (44, 160), (50, 205), (52, 280)], 5, HAIR_DARK),
        ([(76, 59), (46, 78), (34, 116), (28, 160), (24, 210), (22, 280)], 4, HAIR_DARK),
        ([(94, 72), (82, 92), (78, 122), (79, 156), (88, 196), (94, 240), (92, 280)], 3, HAIR_DARK),
        ([(90, 66), (76, 88), (71, 120), (72, 158), (81, 200), (88, 250)], 2.4, HAIR_MID),
        ([(80, 62), (62, 84), (55, 118), (54, 160), (61, 205), (66, 262)], 3, HAIR_MID),
        ([(70, 60), (50, 82), (40, 118), (36, 160), (36, 210), (36, 270)], 2.6, HAIR_MID),
        ([(56, 62), (38, 86), (30, 120), (20, 166), (10, 216), (8, 270)], 2.2, HAIR_MID),
        ([(97, 76), (87, 94), (82, 118), (83, 148), (90, 182), (100, 216), (101, 250)], 2.4, HAIR_LIT),
        ([(88, 160), (99, 188), (108, 216), (106, 244)], 1.4, "#8d7480"),
    ]
    for points, width, color in locks:
        strand(paint, points, width, color)
    # Brilho em mechas que acompanham a curva da cabeça, como na cena do carro.
    for i, (x, y, length) in enumerate(((39, 98, 12), (45, 91, 17), (51, 87, 12), (57, 83, 19), (63, 81, 13), (69, 79, 18), (75, 79, 12), (81, 80, 15))):
        lean = (x - 78) * 0.07
        strand(paint, [(x, y), (x + lean, y + length / 2), (x + lean * 1.6, y + length)], 2.8 - i % 3 * 0.6, "#65545f" if i % 2 else HAIR_LIT)
    for x, y, length in ((60, 172, 22), (72, 184, 26), (30, 176, 18), (46, 190, 20), (86, 204, 22)):
        strand(paint, [(x, y), (x + 2, y + length / 2), (x + 5, y + length)], 2, "#55464f")
    clipped(hair, paint, mask)
    hair = outlined(hair, 1.1)
    # Um fio solto na frente do ombro e outro perto do rosto.
    strand(hair, [(92, 88), (88, 104), (90, 126), (88, 150)], 1.8, HAIR)
    strand(hair, [(90, 176), (108, 204), (121, 228), (122, 250)], 1.5, HAIR)
    body.alpha_composite(hair)
    return body


if __name__ == "__main__":
    from traco import finish

    small = finish(del_looking_out())
    back = Image.new("RGBA", small.size, "#4a5280")
    back.alpha_composite(small)
    back.resize((small.width * 5, small.height * 5), 0).save("/tmp/w/d.png")
