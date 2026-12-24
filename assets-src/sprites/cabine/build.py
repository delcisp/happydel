"""Prepara a cena da Del dentro do carro para ser animada pelo jogo.

Uso, na raiz do projeto: python3 assets-src/sprites/cabine/build.py
`cabine-del.png` é a imagem que a Delciane gerou no Gemini e enviou em 24/12/2026, reduzida para 480x270.
cabine-del.png: 2 quadros de 480x270, em pé um sobre o outro: parada e respirando (cabeça e tronco 1 px abaixo).
  Os vidros são transparentes: o casarão da imagem saiu, porque esse é o lado do Largo.
cabine-rosto.png: quadros de 46x40. Colunas: boca fechada, entreaberta, aberta, sorriso. Linhas: olhos abertos, fechados.
cabine-fora.png: 640x130, árvores do Largo desfocadas. cabine-luzes.png: 800x130, postes e copas perto da rua.
  As duas emendam nos lados, para correr atrás dos vidros. O Teatro não aparece, para guardar a surpresa.
cabine-clarao.png: 8 quadros de 270x186, a luz de um poste cruzando o rosto dela. É somada à cena.
"""
import sys
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "janela"))

from traco import mix, rgb  # noqa: E402

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = SOURCE_DIR.parents[2] / "public/assets/sprites/abertura"
WIDTH, HEIGHT = 480, 270
FACE = (275, 78, 321, 118)

# Contorno da Del, do alto do cabelo até a cintura.
FIGURE = [
    (298, 43), (284, 50), (274, 64), (270, 84), (268, 108), (263, 126), (267, 136), (270, 142), (266, 156), (267, 170),
    (358, 170), (361, 164), (355, 146), (347, 124), (343, 98), (341, 74), (334, 58), (320, 46), (308, 43),
]
LASH, LIP, LIP_SOFT = (38, 24, 26), (112, 44, 40), (176, 84, 66)


# Vidros, pelo lado de dentro da borracha: porta da frente, porta da Del (e a fresta embaixo do encosto), vidro fixo e traseiro.
WINDOWS = [
    [(0, 17), (49, 17), (55, 19.5), (58, 25), (58, 33), (53.5, 48), (48.5, 63), (43.5, 79), (39, 98), (33.5, 120), (27.5, 143), (0, 143.5)],
    [
        (103, 27), (106, 25), (112, 24.6), (135, 27), (150, 29.4), (170, 32.4), (190, 36), (205, 39.5), (225, 43.5), (239.5, 47),
        (238, 53), (232.5, 75), (228, 95), (224, 112), (222, 125), (212, 125.6), (192, 128), (170, 130), (154, 131.4), (153, 118),
        (151, 105), (149, 92), (146, 82), (140, 74.5), (131, 70.5), (118, 69), (105, 69), (96, 71), (90.6, 74), (91, 65), (95, 50), (99.5, 37),
    ],
    [(78, 130.5), (85, 137), (77.6, 138)],
    [(245, 50), (249, 51), (254, 58.5), (258, 67), (261.4, 77), (263.4, 88), (263.4, 98), (261, 109), (258, 121), (232, 122.6), (236.4, 100), (238.6, 86), (241.4, 68)],
    [
        (301, 40), (310, 38.4), (330, 34.6), (350, 31.4), (370, 28.6), (390, 26.4), (410, 24.4), (430, 22.6), (450, 21.4), (481, 21),
        (481, 89.4), (467, 91), (462, 95), (458.4, 102), (456, 110), (441, 110), (439.6, 107), (436, 103.6), (431, 101.6), (424, 100.6),
        (396, 100.6), (390, 103), (385.6, 108.6), (373, 108.6), (370, 98), (366, 92), (360, 88.8), (341, 88.8), (340, 72), (338, 65),
        (336, 60), (331, 52), (324, 47), (316, 44.4), (305, 43.4),
    ],
]
CLEAR = 4
WARM = "#ffb457"
LIGHT_FRAMES, LIGHT_BOX = 8, (150, 30, 420, 216)


def without_windows(image: Image.Image) -> Image.Image:
    glass = Image.new("L", (WIDTH * CLEAR, HEIGHT * CLEAR))
    for points in WINDOWS:
        ImageDraw.Draw(glass).polygon([(x * CLEAR, y * CLEAR) for x, y in points], 255)
    result = image.convert("RGBA")
    result.putalpha(ImageChops.invert(glass.resize(image.size, Image.Resampling.BOX)))
    return result


def scenery(width: int, height: int, seed: int, is_near: bool) -> Image.Image:
    """Fora do carro, desfocado. Desenha três vezes lado a lado e corta o meio, para emendar."""
    random = Random(seed)
    wide = Image.new("RGBA", (width * 3, height), (*rgb("#1b2f63"), 0))
    draw = ImageDraw.Draw(wide)
    shapes = []
    if is_near:
        for x in (70, 330, 610):
            shapes.append(("lamp", x, 58, 0))
        for x in (200, 470, 730):
            shapes.append(("crown", x, 22, 62))
    else:
        for y in range(height):
            draw.line((0, y, wide.width, y), (*mix("#101a3c", "#2a4684", min(1, y / 70)), 255))
        draw.rectangle((0, 96, wide.width, height), (*rgb("#4a5078"), 255))
        for i in range(16):
            shapes.append(("crown", i * 40 + random.randint(-6, 6), 74 + random.randint(-8, 8), random.randint(26, 36)))
        for i in range(9):
            shapes.append(("bokeh", i * 71 + random.randint(-14, 14), random.randint(56, 92), random.randint(4, 8)))
        for i in range(6):
            shapes.append(("pool", i * 107 + 30, 112, 40))
    glow = Image.new("RGBA", wide.size)
    light = ImageDraw.Draw(glow)
    for turn in range(3):
        # As mesmas folhas nas três cópias, para a emenda não aparecer.
        random = Random(seed)
        for kind, x, y, size in shapes:
            x += turn * width
            if kind == "crown":
                draw.ellipse((x - size, y - size * 0.72, x + size, y + size * 0.72), "#14302f")
                draw.rectangle((x - 3, y, x + 3, y + size + 30), "#1d1c28")
                for _ in range(26):
                    a, b, r = x + random.gauss(0, size * 0.45), y + random.gauss(0, size * 0.3), random.uniform(3, 7)
                    draw.ellipse((a - r, b - r * 0.7, a + r, b + r * 0.7), mix("#1a3d37", "#7d7c3a", random.random() ** 2))
            elif kind == "lamp":
                draw.rectangle((x - 2, y, x + 2, height), "#1a1824")
                for r, alpha in ((26, 50), (17, 110), (10, 235)):
                    light.ellipse((x - r, y - r, x + r, y + r), (*rgb("#ffcf7a" if r > 10 else "#fff0be"), alpha))
            elif kind == "bokeh":
                light.ellipse((x - size, y - size, x + size, y + size), (*rgb("#ffc56e"), 170))
            else:
                for r, alpha in ((1, 50), (0.7, 70), (0.4, 90)):
                    light.ellipse((x - size * r, y - 9 * r, x + size * r, y + 9 * r), (*rgb("#d79a58"), alpha))
    soft = wide.convert("RGBa").filter(ImageFilter.GaussianBlur(3.4 if is_near else 2.6)).convert("RGBA")
    soft.alpha_composite(glow.convert("RGBa").filter(ImageFilter.GaussianBlur(2.2)).convert("RGBA"))
    return soft.crop((width, 0, width * 2, height))


def passing_light(cabin: Image.Image) -> Image.Image:
    """A luz entra pela janela da Del e cruza o rosto e os bancos da esquerda para a direita."""
    left, top, right, bottom = LIGHT_BOX
    width, height = right - left, bottom - top
    lit = Image.new("RGB", cabin.size)
    lit.paste(cabin.convert("RGB"), (0, 0), cabin.getchannel("A"))
    lit = ImageChops.multiply(lit, Image.new("RGB", lit.size, WARM)).crop(LIGHT_BOX)
    sheet = Image.new("RGB", (width, height * LIGHT_FRAMES))
    for frame in range(LIGHT_FRAMES):
        center = 60 + frame * 190 / (LIGHT_FRAMES - 1)
        strength = (0.35, 0.65, 0.9, 1, 1, 0.85, 0.6, 0.3)[frame]
        band = Image.new("L", (width, height))
        pixels = band.load()
        for y in range(height):
            for x in range(width):
                away = abs(x - center + (y - 70) * 0.35) / 52
                pixels[x, y] = round(125 * strength * max(0, 1 - away * away) * min(1, y / 24)) // 10 * 10
        sheet.paste(ImageChops.multiply(lit, Image.merge("RGB", (band,) * 3)), (0, frame * height))
    return sheet


def breathe(image: Image.Image) -> Image.Image:
    mask = Image.new("L", image.size)
    ImageDraw.Draw(mask).polygon(FIGURE, 255)
    lowered = Image.new(image.mode, image.size)
    lowered.paste(image, (0, 1))
    result = image.copy()
    result.paste(lowered, (0, 0), mask)
    return result


def blend(a: tuple, b: tuple, share: float) -> tuple:
    return tuple(round(x + (y - x) * share) for x, y in zip(a, b))


def without_mouth(image: Image.Image) -> Image.Image:
    """Cobre a boca com a pele dos dois lados dela."""
    result = image.copy()
    for y in range(103, 114):
        # Mais perto do queixo o rosto afina.
        left, right = (287, 307) if y < 111 else (290, 304)
        a, b = image.getpixel((left, y)), image.getpixel((right, y))
        for x in range(left + 1, right):
            result.putpixel((x, y), blend(a, b, (x - left) / (right - left)))
    return result


def closed_mouth(image: Image.Image) -> Image.Image:
    result = without_mouth(image)
    draw = ImageDraw.Draw(result)
    draw.point([(289, 104), (290, 105), (304, 104), (303, 105)], LIP)
    draw.line((291, 106, 293, 106), LIP)
    draw.line((294, 107, 299, 107), LIP)
    draw.line((300, 106, 302, 106), LIP)
    draw.line((294, 109, 299, 109), LIP_SOFT)
    return result


def smile(image: Image.Image) -> Image.Image:
    """Sorriso de boca fechada, mais aberto nos cantos."""
    result = without_mouth(image)
    draw = ImageDraw.Draw(result)
    draw.point([(287, 102), (288, 103), (289, 104), (306, 102), (305, 103), (304, 104)], LIP)
    draw.line((290, 105, 292, 105), LIP)
    draw.line((293, 106, 300, 106), LIP)
    draw.line((301, 105, 303, 105), LIP)
    draw.line((293, 108, 300, 108), LIP_SOFT)
    draw.line((295, 109, 298, 109), LIP_SOFT)
    return result


def half_mouth(image: Image.Image) -> Image.Image:
    result = without_mouth(image)
    draw = ImageDraw.Draw(result)
    draw.point([(290, 103), (303, 103)], LIP)
    draw.line((291, 104, 302, 104), LIP)
    draw.line((292, 105, 301, 105), (236, 226, 214))
    draw.line((292, 106, 301, 106), LIP)
    draw.line((294, 107, 299, 107), (150, 62, 52))
    draw.line((295, 109, 298, 109), LIP_SOFT)
    return result


def closed_eyes(image: Image.Image) -> Image.Image:
    """Cobre os olhos com a pele em volta, sem passar do contorno do rosto, e desenha a linha dos cílios."""
    result = image.copy()
    skin, side = image.getpixel((296, 88)), image.getpixel((316, 97))
    draw = ImageDraw.Draw(result)
    draw.polygon([(279, 80), (289, 80), (290, 86), (289, 93), (279, 93), (278, 86)], skin)
    draw.polygon([(301, 80), (312, 80), (316, 83), (316, 93), (301, 93)], skin)
    draw.line((317, 84, 317, 93), side)
    draw.line((316, 82, 316, 93), blend(skin, side, 0.5))
    for left, right in ((279, 288), (303, 316)):
        draw.line((left + 2, 91, right - 2, 91), LASH)
        draw.point([(left, 89), (left + 1, 90), (right - 1, 90), (right, 89)], LASH)
    return result


def main() -> None:
    image = Image.open(SOURCE_DIR / "cabine-del.png").convert("RGB")
    cabin = without_windows(image)
    scene = Image.new("RGBA", (WIDTH, HEIGHT * 2))
    scene.paste(cabin, (0, 0))
    scene.paste(breathe(cabin), (0, HEIGHT))
    scene.save(OUTPUT_DIR / "cabine-del.png")
    scenery(640, 130, 4, False).convert("RGB").save(OUTPUT_DIR / "cabine-fora.png")
    scenery(800, 130, 9, True).save(OUTPUT_DIR / "cabine-luzes.png")
    passing_light(cabin).save(OUTPUT_DIR / "cabine-clarao.png")

    width, height = FACE[2] - FACE[0], FACE[3] - FACE[1]
    mouths = (closed_mouth(image), half_mouth(image), image, smile(image))
    faces = Image.new("RGB", (width * len(mouths), height * 2))
    for column, mouth in enumerate(mouths):
        for row, face in enumerate((mouth, closed_eyes(mouth))):
            faces.paste(face.crop(FACE), (column * width, row * height))
    faces.save(OUTPUT_DIR / "cabine-rosto.png")


if __name__ == "__main__":
    main()
