"""Gera a vista da janela do carro: o Teatro e o Largo aceso, com gente.

Uso, na raiz do projeto: python3 assets-src/sprites/janela/build.py
janela-fundo.png: 512x216, céu, Teatro e praça. É mais larga que o vidro, para a vista deslizar.
janela-perto.png: 560x216, árvores, postes e bolas de pedra, na frente das pessoas.
janela-carro.png: 480x270, a porta e a moldura do vidro, com a Del de costas.
janela-pessoas.png: quadros de 28x44. Colunas 0 a 3: andando para a direita; 4 e 5: conversando de frente.
  Linhas 0 a 9: figurantes de perto; 10 a 19: os mesmos, menores, no meio da praça.
O Teatro, as árvores, os postes e o monumento são as peças do mapa. Os figurantes não têm nome nem história.
"""
import sys
from math import hypot, sin
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[3]
sys.path[:0] = [str(ROOT / "assets-src/tiled"), str(ROOT / "assets-src/tilesets/arte")]

import monumento  # noqa: E402
import praca  # noqa: E402
import teatro  # noqa: E402

OUTPUT_DIR = ROOT / "public/assets/sprites/abertura"
FAR_WIDTH, NEAR_WIDTH, VIEW_HEIGHT = 512, 560, 216
HORIZON = 134
INK = (24, 18, 34)


def rgb(color: str) -> tuple:
    return tuple(int(color[i : i + 2], 16) for i in (1, 3, 5))


def lit(piece, color: str, scale: float = 1) -> Image.Image:
    """A peça do mapa com a cor da luz do lugar e as lâmpadas acesas."""
    tint = Image.new("RGB", piece.im.size, color)
    image = piece.im.convert("RGB")
    pixels, other = image.load(), tint.load()
    for y in range(image.height):
        for x in range(image.width):
            pixels[x, y] = tuple(a * b // 255 for a, b in zip(pixels[x, y], other[x, y]))
    image.putalpha(piece.im.getchannel("A"))
    if piece.brilho:
        image.alpha_composite(piece.brilho)
    if scale != 1:
        image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.BOX)
        image.putalpha(image.getchannel("A").point(lambda a: 255 if a > 120 else 0))
    return image


def paste(scene: Image.Image, piece: Image.Image, center: int, ground: int) -> None:
    scene.paste(piece, (center - piece.width // 2, ground - piece.height), piece)


def glow(scene: Image.Image, cx: int, cy: int, rx: int, ry: int, color: str, strength: float) -> None:
    """Luz em três degraus com a borda pontilhada, como as poças do mapa."""
    pixels = scene.load()
    light = rgb(color)
    for y in range(max(0, cy - ry), min(scene.height, cy + ry)):
        for x in range(max(0, cx - rx), min(scene.width, cx + rx)):
            distance = hypot((x - cx) / rx, (y - cy) / ry) + (0.03 if (x + y) % 2 else -0.03)
            share = strength * (1 if distance < 0.4 else 0.62 if distance < 0.7 else 0.3 if distance < 1 else 0)
            if share and (scene.mode == "RGB" or pixels[x, y][3]):
                old = pixels[x, y]
                pixels[x, y] = tuple(round(a + (b - a) * share) for a, b in zip(old, light)) + tuple(old[3:])


def far_layer() -> Image.Image:
    scene = Image.new("RGB", (FAR_WIDTH, VIEW_HEIGHT), "#0f1833")
    draw = ImageDraw.Draw(scene)
    for y, color in ((0, "#0f1833"), (34, "#131f42"), (62, "#182750"), (92, "#20315f")):
        draw.rectangle((0, y, FAR_WIDTH, HORIZON), color)
    for i in range(46):
        x, y = (i * 97 + 31) % FAR_WIDTH, (i * 53 + 7) % 74
        draw.point((x, y), "#8fa3d6" if i % 3 else "#e9ecff")
    # Copas e telhados ao longe.
    for i in range(0, FAR_WIDTH, 9):
        height = 14 + round(6 * sin(i * 0.11) + 4 * sin(i * 0.31))
        draw.ellipse((i - 9, HORIZON - height, i + 11, HORIZON + 6), "#16303a" if i % 2 else "#1a3841")
    # Chão com as ondas do calçamento, mais apertadas ao longe.
    for y in range(HORIZON, VIEW_HEIGHT):
        depth = (y - HORIZON + 7) / (VIEW_HEIGHT - HORIZON + 7)
        for x in range(FAR_WIDTH):
            across = (x - FAR_WIDTH / 2) / depth
            wave = across + 26 * sin(3.6 / depth)
            scene.putpixel((x, y), rgb("#77799a" if int(wave // 40) % 2 else "#4a5280"))
    draw.rectangle((0, HORIZON, FAR_WIDTH, HORIZON + 4), "#39426b")
    draw.line((0, HORIZON + 4, FAR_WIDTH, HORIZON + 4), "#8f95ad")
    building = lit(teatro.teatro(), "#d8c4d0", 0.385)
    glow(scene, 300, HORIZON - 40, 120, 84, "#8a5a6a", 0.4)
    paste(scene, building, 300, HORIZON + 5)
    for center in (170, 204, 398, 432, 470):
        paste(scene, lit(praca.arvore(center), "#8a9cd2", 0.55), center, HORIZON + 8)
    paste(scene, lit(monumento.monumento(), "#d6bfae", 0.5), 104, HORIZON + 34)
    for center, ground in ((56, 150), (160, 150), (222, 145), (378, 145), (430, 156)):
        glow(scene, center, ground, 48, 13, "#ffc766", 0.6)
        paste(scene, lit(praca.poste(), "#c9b7b0", 0.55), center, ground)
        glow(scene, center, ground - 46, 13, 13, "#ffe2a0", 0.55)
    for center, ground in ((40, 194), (210, 186), (350, 196), (480, 188)):
        glow(scene, center, ground, 84, 22, "#ffc766", 0.5)
    return scene


def near_layer() -> Image.Image:
    scene = Image.new("RGBA", (NEAR_WIDTH, VIEW_HEIGHT))
    for center, seed in ((44, 3), (540, 7)):
        tree = lit(praca.arvore(seed), "#a99fae", 1)
        tree = tree.resize((tree.width * 3 // 2, tree.height * 3 // 2), Image.Resampling.NEAREST)
        paste(scene, tree, center, 206)
    for center in (236, 392):
        lamp = lit(praca.poste(), "#c9b7b0")
        halo = Image.new("RGBA", scene.size)
        head = 208 - lamp.height + 14
        for radius, alpha in ((26, 34), (17, 46), (10, 60)):
            ImageDraw.Draw(halo).ellipse((center - radius, head - radius, center + radius, head + radius), (255, 208, 130, alpha))
            scene.alpha_composite(halo)
            halo = Image.new("RGBA", scene.size)
        paste(scene, lamp, center, 208)
    return scene


# --- Figurantes ----------------------------------------------------------------------
# pele, cabelo, corte, blusa, calça ou saia, tipo de roupa
PEOPLE = [
    ("#8a5238", "#1d181f", "curto", "#d8574e", "#38476e", "calca"),
    ("#c98a62", "#5a3626", "longo", "#e8c65a", "#5b7da0", "saia"),
    ("#6d3f2c", "#17131a", "black", "#4fa08a", "#3a3346", "calca"),
    ("#dba97f", "#8d5a34", "coque", "#c86f9a", "#e6dcc8", "saia"),
    ("#a5673f", "#1d181f", "longo", "#f0ead8", "#a8483f", "saia"),
    ("#c08058", "#77747f", "curto", "#5f86c4", "#51453f", "calca"),
    ("#7b4831", "#17131a", "coque", "#e58b45", "#2f4f5e", "calca"),
    ("#e0b08a", "#2b2026", "curto", "#6f5aa8", "#39415c", "calca"),
    ("#9a5e3e", "#3a2320", "black", "#e9e2d2", "#5b7da0", "calca"),
    ("#b87750", "#1d181f", "longo", "#3f8fa8", "#dcd3c0", "calca"),
]
PERSON_WIDTH, PERSON_HEIGHT = 28, 44
WARM = "#f3dcc8"


def shade(color: str, share: float) -> tuple:
    return tuple(round(v * share) for v in rgb(color))


def person(look: tuple, column: int) -> Image.Image:
    """Colunas 0 a 3 de lado, andando; 4 e 5 de frente, conversando e rindo."""
    skin, hair, cut, shirt, lower, kind = look
    image = Image.new("RGBA", (PERSON_WIDTH, PERSON_HEIGHT))
    draw = ImageDraw.Draw(image)
    cx, is_side = 14, column < 4
    dy = 1 if column in (0, 2, 5) else 0
    skin_dark, shirt_dark, lower_dark = shade(skin, 0.75), shade(shirt, 0.72), shade(lower, 0.72)

    def box(x0, y0, x1, y1, color) -> None:
        draw.rectangle((cx + x0, y0, cx + x1, y1), color)

    # Pernas: contato, passagem, contato, passagem.
    leg = skin if kind == "saia" else lower
    leg_dark = skin_dark if kind == "saia" else lower_dark
    if is_side:
        reach = (5, 0, -5, 0)[column]
        for foot, color in ((-reach, leg_dark), (reach, leg)):
            draw.line((cx, 27, cx + foot, 40), color, 4)
            box(foot - 2, 40, foot + 3, 42, "#f1ece4" if color == leg else "#a9a4ae")
        if column in (1, 3):
            box(-5, 37, -2, 40, "#a9a4ae")
    else:
        for x in (-4, 1):
            box(x, 27, x + 2, 40, leg)
            box(x, 40, x + 3, 42, "#f1ece4")
        box(-1, 29, 0, 39, leg_dark)
    # Tronco.
    half = 4 if is_side else 5
    if kind == "saia":
        draw.polygon([(cx - half, 24 + dy), (cx + half, 24 + dy), (cx + half + 3, 33), (cx - half - 3, 33)], lower)
        draw.line((cx - half - 2, 33, cx + half + 2, 33), lower_dark)
    box(-half, 16 + dy, half, 26 + dy, shirt)
    box(-half, 16 + dy, -half + 1, 26 + dy, shirt_dark)
    # Braços.
    if is_side:
        swing = (-4, 0, 4, 0)[column]
        draw.line((cx, 18 + dy, cx + swing, 27 + dy), skin_dark, 2)
        draw.line((cx, 18 + dy, cx + swing // 2, 22 + dy), shirt_dark, 3)
    elif column == 4:
        draw.line((cx - 6, 18, cx - 7, 27), skin, 2)
        draw.line((cx + 6, 18, cx + 8, 23), skin, 2)
        draw.line((cx + 8, 23, cx + 10, 19), skin, 2)
    else:
        draw.line((cx - 6, 19, cx - 8, 24), skin, 2)
        draw.line((cx - 8, 24, cx - 4, 25), skin, 2)
        draw.line((cx + 6, 19, cx + 7, 28), skin, 2)
    # Cabeça, com o cabelo por trás.
    top = 3 + dy
    if cut == "longo":
        box(-6, top + 2, 4 if is_side else 6, top + 18, hair)
    elif cut == "black":
        draw.ellipse((cx - 8, top - 3, cx + 8, top + 12), hair)
    elif cut == "coque":
        draw.ellipse((cx - (9 if is_side else 3), top - 3, cx + (-3 if is_side else 3), top + 3), hair)
    box(-1, top + 11, 1, top + 14, skin_dark)
    draw.rounded_rectangle((cx - 5, top, cx + 5, top + 11), 3, skin)
    draw.rounded_rectangle((cx - 6, top - 1, cx + 6, top + 4), 3, hair)
    if is_side:
        box(-6, top + 2, -2, top + 8, hair)
        box(3, top + 6, 3, top + 7, INK)
    else:
        for x in (-3, 3):
            box(x, top + 6, x, top + (6 if column == 5 else 7), INK)
        box(-1, top + 9, 1, top + (10 if column == 5 else 9), "#8c3038")
    return outlined(image)


def outlined(image: Image.Image) -> Image.Image:
    alpha = image.getchannel("A")
    result = Image.new("RGBA", image.size)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        result.paste((*INK, 255), (dx, dy), alpha)
    result.alpha_composite(image)
    return result


def people_sheet() -> Image.Image:
    sheet = Image.new("RGBA", (PERSON_WIDTH * 6, PERSON_HEIGHT * len(PEOPLE) * 2))
    for row, look in enumerate(PEOPLE):
        for column in range(6):
            near = person(look, column)
            pixels = near.load()
            for y in range(PERSON_HEIGHT):
                for x in range(PERSON_WIDTH):
                    *color, alpha = pixels[x, y]
                    if alpha:
                        pixels[x, y] = (*(a * b // 255 for a, b in zip(color, rgb(WARM))), 255)
            sheet.paste(near, (column * PERSON_WIDTH, row * PERSON_HEIGHT))
            small = near.resize((17, 26), Image.Resampling.BOX)
            small.putalpha(small.getchannel("A").point(lambda a: 255 if a > 110 else 0))
            corner = (column * PERSON_WIDTH + 6, (row + len(PEOPLE) + 1) * PERSON_HEIGHT - 27)
            sheet.paste(small, corner)
    return sheet


# --- Porta do carro e a Del de costas -------------------------------------------------
def car_layer() -> Image.Image:
    big = 3
    image = Image.new("RGBA", (480 * big, 270 * big), "#1d2334")
    draw = ImageDraw.Draw(image)

    def shape(points, color) -> None:
        draw.polygon([(x * big, y * big) for x, y in points], color)

    def window(grow, color) -> None:
        x0, y0, x1, y1 = 30 - grow, 25 - grow, 456 + grow, 200 + grow
        slant = 46
        shape([(x0 + slant + 14, y0), (x1 - 20, y0), (x1 - 6, y0 + 5), (x1, y0 + 18), (x1, y1), (x0, y1), (x0 + slant, y0 + 8)], color)

    shape([(0, 0), (480, 0), (480, 20), (0, 20)], "#272d3e")
    window(9, "#3a4052")
    window(8, "#2a3042")
    window(5, "#0d1120")
    window(1, "#4d5468")
    window(0, (0, 0, 0, 0))
    # Painel da porta, com o friso iluminado pela rua.
    shape([(0, 209), (480, 209), (480, 212), (0, 212)], "#7a6a62")
    shape([(0, 212), (480, 212), (480, 222), (0, 222)], "#2f3548")
    shape([(0, 222), (480, 222), (480, 270), (0, 270)], "#171c2c")
    shape([(150, 231), (330, 228), (344, 242), (140, 246)], "#262c3e")
    return image.resize((480, 270), Image.Resampling.NEAREST)


def del_from_behind(car: Image.Image) -> None:
    """Cabelo liso, volumoso e muito longo, com o brilho da ficha aprovada; o ombro aparece embaixo."""
    big = 4
    layer = Image.new("RGBA", (480 * big, 270 * big))
    draw = ImageDraw.Draw(layer)

    def shape(points, color) -> None:
        draw.polygon([(x * big, y * big) for x, y in points], color)

    skin, skin_light = "#a85c3e", "#cf8055"
    hair_edge = [
        (372, 270), (368, 232), (369, 196), (373, 160), (379, 134), (390, 114), (406, 102), (424, 98),
        (443, 101), (459, 111), (470, 128), (477, 152), (480, 178), (480, 270),
    ]
    shape([(348, 270), (351, 247), (360, 236), (376, 230), (390, 270)], skin)
    shape([(348, 270), (351, 247), (360, 236), (366, 234), (358, 250), (356, 270)], skin_light)
    shape([(366, 233), (374, 230), (378, 270), (370, 270)], "#1b171e")
    shape(hair_edge, "#221d22")
    # Mechas e brilho do lado da janela.
    for x, sway in ((382, -5), (393, -6), (407, -4), (424, 0), (441, 3), (458, 5)):
        shape([(x, 142), (x + 2, 142), (x + sway + 3, 270), (x + sway, 270)], "#16121a")
    for x, sway in ((377, -4), (399, -5), (416, -2), (433, 2), (450, 4)):
        shape([(x, 150), (x + 2, 150), (x + sway + 2, 262), (x + sway, 262)], "#322b34")
    # Faixa de brilho curva, partida em mechas.
    for i in range(24):
        x = 383 + i * 3.4
        y = 131 - 9 * sin(i / 23 * 3.14159)
        length = (6, 8, 5, 9, 6, 7)[i % 6]
        if i % 6 != 4:
            shape([(x, y), (x + 3.6, y), (x + 3, y + length - 2), (x + 1, y + length)], "#453c47" if i % 3 else "#5d535f")
    # A luz da praça no contorno do cabelo.
    shape([(377, 146), (382, 132), (392, 116), (406, 105), (407, 106), (394, 118), (384, 134), (379, 148)], "#6b5a62")
    figure = outlined(layer.resize((480, 270), Image.Resampling.NEAREST))
    car.alpha_composite(figure)


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    far_layer().save(OUTPUT_DIR / "janela-fundo.png")
    near_layer().save(OUTPUT_DIR / "janela-perto.png")
    people_sheet().save(OUTPUT_DIR / "janela-pessoas.png")
    car = car_layer()
    del_from_behind(car)
    car.save(OUTPUT_DIR / "janela-carro.png")


if __name__ == "__main__":
    main()
