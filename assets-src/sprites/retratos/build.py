"""Gera a folha de retratos da caixa de fala da abertura.

Uso, na raiz do projeto: python3 assets-src/sprites/retratos/build.py
Folha: quadros de 60x60. Linhas: motorista, Del. Colunas: boca fechada, boca aberta.

`del-animada.png` é a expressão "Animada" da ficha aprovada, reduzida à grade de pixels dela.
O motorista é um personagem fictício, sem foto de referência.
"""
from pathlib import Path

from PIL import Image, ImageDraw

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT = SOURCE_DIR.parents[2] / "public/assets/sprites/abertura/retratos.png"
SIZE = 60
SCALE = 4  # as formas são desenhadas maiores e reduzidas sem suavizar

INK = "#120d14"
SKIN, SKIN_DARK, SKIN_LIGHT = "#b9774f", "#8f5238", "#d1905f"
HAIR, HAIR_DARK, HAIR_LIGHT = "#85838f", "#55535f", "#b4b2bb"
POLO, POLO_DARK, POLO_LIGHT = "#256049", "#163f35", "#347a5b"
NIGHT, SEAT, SEAT_LIGHT = "#1b2a4e", "#141d38", "#26375f"


def background() -> Image.Image:
    """Dentro do carro: a janela com a noite e o encosto do banco."""
    image = Image.new("RGBA", (SIZE, SIZE), NIGHT)
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, SIZE, 5), SEAT)
    draw.line((0, 6, SIZE, 6), SEAT_LIGHT)
    # Luzes da praça ao longe.
    for x, y, color in ((5, 15, "#ffc766"), (53, 12, "#ffc766"), (55, 24, "#e0b38e"), (3, 27, "#e0b38e")):
        draw.rectangle((x - 1, y - 1, x + 2, y + 2), "#5a4a58")
        draw.rectangle((x, y, x + 1, y + 1), color)
    return image


def driver() -> Image.Image:
    big = Image.new("RGBA", (SIZE * SCALE, SIZE * SCALE))
    draw = ImageDraw.Draw(big)

    def shape(points, color, outline=0) -> None:
        points = [(x * SCALE, y * SCALE) for x, y in points]
        if outline:
            draw.line([*points, *points[:2]], INK, outline * 2 * SCALE, joint="curve")
        draw.polygon(points, color)

    def oval(x0, y0, x1, y1, color, outline=0) -> None:
        if outline:
            draw.ellipse([v * SCALE for v in (x0 - outline, y0 - outline, x1 + outline, y1 + outline)], INK)
        draw.ellipse([v * SCALE for v in (x0, y0, x1, y1)], color)

    # Ombros e gola da polo.
    shape([(4, 61), (6, 53), (13, 48.5), (22, 46), (40, 46), (49, 48.5), (55, 53), (57, 61)], POLO, 1)
    shape([(4, 61), (6, 53), (13, 48.5), (17, 47.5), (12, 54), (11, 61)], POLO_DARK)
    shape([(46, 49), (49, 48.5), (55, 53), (57, 61), (54, 61), (52, 54)], POLO_LIGHT)
    # Pescoço.
    shape([(22, 38), (41, 38), (41, 47), (33, 54), (22, 47)], SKIN_DARK, 1)
    shape([(33, 44), (40, 42), (40, 47), (33, 53)], SKIN)
    shape([(20, 45), (23, 44), (32, 54), (27, 58), (18, 49)], POLO_LIGHT, 1)
    shape([(43, 45), (40, 44), (33, 54), (38, 58), (45, 49)], POLO_LIGHT, 1)
    # Orelhas.
    oval(12, 24, 18, 33, SKIN_DARK, 1)
    oval(45.5, 24, 51, 33, SKIN, 1)
    oval(47, 26, 49.5, 31, SKIN_DARK)
    # Cabelo por trás e rosto redondo.
    shape([(15, 26), (14, 17), (17, 10), (24, 6), (33, 5), (42, 7), (48, 12), (50, 19), (48.5, 27)], HAIR, 1)
    shape([(16, 20), (19, 14), (45, 14), (48, 20), (48, 32), (45, 39), (39, 44.5), (32, 46), (25, 44.5), (19, 39), (16, 32)], SKIN, 1)
    shape([(16, 20), (19, 14), (22, 14), (20, 24), (20, 34), (24, 41), (30, 46), (25, 44.5), (19, 39), (16, 32)], SKIN_DARK)
    oval(39, 29, 45, 34, SKIN_LIGHT)
    oval(22, 30, 27, 34, SKIN_LIGHT)
    # Cabelo curto, com a franja penteada para o lado.
    shape([(15, 27), (14, 17), (17, 10), (24, 6), (33, 5), (42, 7), (48, 12), (50, 19), (49, 27), (46.5, 25), (46, 18), (42, 15), (35, 16), (28, 14.5), (21, 17), (18, 20), (17.5, 27)], HAIR)
    shape([(15, 27), (14, 17), (17, 11), (19, 14), (17.5, 20), (17.5, 27)], HAIR_DARK)
    shape([(27, 13), (35, 11), (44, 13), (47, 18), (42, 15), (35, 16)], HAIR_DARK)
    shape([(23, 9), (32, 7), (40, 9), (32, 9.6), (25, 12)], HAIR_LIGHT)
    return big.resize((SIZE, SIZE), Image.Resampling.NEAREST)


def driver_face(image: Image.Image, is_talking: bool) -> None:
    """Traços pequenos, ponto a ponto."""
    draw = ImageDraw.Draw(image)

    def row(x, y, length, color) -> None:
        draw.line((x, y, x + length - 1, y), color)

    # Sobrancelhas erguidas, de quem pergunta.
    for x, y, length in ((23, 21, 5), (22, 22, 7), (37, 21, 5), (36, 22, 7)):
        row(x, y, length, HAIR_DARK)
    # Olhos.
    for x in (23, 37):
        row(x, 25, 6, INK)
        draw.rectangle((x, 26, x + 5, 28), "#f4ebe0")
        draw.rectangle((x + 2, 26, x + 4, 29), "#2b1c1a")
        draw.point((x + 3, 26), "#ffffff")
        row(x + 1, 30, 4, SKIN_DARK)
    # Nariz.
    draw.line((34, 27, 34, 31), SKIN_LIGHT)
    row(31, 33, 5, SKIN_DARK)
    draw.point([(30, 32), (36, 32)], SKIN_DARK)
    # Boca, por baixo do bigode.
    if is_talking:
        draw.rectangle((28, 38, 37, 41), INK)
        draw.rectangle((29, 38, 36, 40), "#7a2530")
        row(29, 38, 8, "#f4ebe0")
        row(31, 40, 4, "#c65a5a")
    else:
        row(28, 39, 10, "#6e3029")
        draw.point([(27, 38), (38, 38)], "#6e3029")
    # Bigode.
    row(29, 34, 9, HAIR_LIGHT)
    row(27, 35, 13, HAIR)
    row(26, 36, 15, HAIR)
    row(25, 37, 5, HAIR_DARK)
    row(37, 37, 5, HAIR_DARK)
    row(30, 37, 7, HAIR_DARK)


def close_mouth(portrait: Image.Image) -> Image.Image:
    """Troca a boca aberta da Del pelo sorriso fechado da expressão "Neutra" da ficha."""
    image = portrait.copy()
    draw = ImageDraw.Draw(image)
    skin = image.getpixel((27, 37))
    draw.rectangle((21, 39, 32, 47), skin)
    lip, corner = "#b23a45", "#7d2b30"
    draw.line((24, 44, 27, 44), lip)
    draw.line((28, 43, 29, 43), lip)
    draw.point([(23, 43), (30, 42), (31, 41)], corner)
    draw.line((25, 45, 28, 45), "#cf6a55")
    return image


def main() -> None:
    sheet = Image.new("RGBA", (SIZE * 2, SIZE * 2))
    del_open = Image.open(SOURCE_DIR / "del-animada.png").convert("RGBA")
    for column, is_talking in enumerate((False, True)):
        man = driver()
        driver_face(man, is_talking)
        for row, portrait in enumerate((man, del_open if is_talking else close_mouth(del_open))):
            cell = background()
            cell.alpha_composite(portrait)
            sheet.paste(cell, (column * SIZE, row * SIZE))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
