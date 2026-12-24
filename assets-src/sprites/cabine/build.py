"""Prepara a cena da Del dentro do carro para ser animada pelo jogo.

Uso, na raiz do projeto: python3 assets-src/sprites/cabine/build.py
`cabine-del.png` é a imagem que a Delciane gerou no Gemini e enviou em 24/12/2026, reduzida para 480x270.
cabine-del.png: 2 quadros de 480x270, em pé um sobre o outro: parada e respirando (cabeça e tronco 1 px abaixo).
cabine-rosto.png: quadros de 46x40. Colunas: boca fechada, entreaberta, aberta. Linhas: olhos abertos, fechados.
"""
from pathlib import Path

from PIL import Image, ImageDraw

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = SOURCE_DIR.parents[2] / "public/assets/sprites/abertura"
WIDTH, HEIGHT = 480, 270
FACE = (275, 78, 321, 118)

# Contorno da Del, do alto do cabelo até a cintura.
FIGURE = [
    (298, 43), (284, 50), (274, 64), (270, 84), (268, 108), (263, 126), (267, 136), (270, 142), (266, 156), (267, 170),
    (358, 170), (361, 164), (355, 146), (347, 124), (343, 98), (341, 74), (334, 58), (320, 46), (308, 43),
]
LASH, LID, LIP, LIP_SOFT = (38, 24, 26), (164, 88, 60), (112, 44, 40), (176, 84, 66)


def breathe(image: Image.Image) -> Image.Image:
    mask = Image.new("L", image.size)
    ImageDraw.Draw(mask).polygon(FIGURE, 255)
    lowered = Image.new("RGB", image.size)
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
    """Cobre os olhos com a pálpebra e desenha a linha dos cílios."""
    result = image.copy()
    skin = image.getpixel((296, 88))
    for left, right in ((278, 289), (302, 317)):
        ImageDraw.Draw(result).rectangle((left, 82, right, 94), skin)
    draw = ImageDraw.Draw(result)
    for left, right in ((278, 288), (303, 317)):
        draw.line((left + 2, 90, right - 2, 90), LASH)
        draw.line((left + 3, 91, right - 3, 91), LASH)
        draw.line((left + 3, 85, right - 3, 85), LID)
        draw.point([(left, 88), (left + 1, 89), (right - 1, 89), (right, 88)], LASH)
    return result


def main() -> None:
    image = Image.open(SOURCE_DIR / "cabine-del.png").convert("RGB")
    scene = Image.new("RGB", (WIDTH, HEIGHT * 2))
    scene.paste(image, (0, 0))
    scene.paste(breathe(image), (0, HEIGHT))
    scene.save(OUTPUT_DIR / "cabine-del.png")

    width, height = FACE[2] - FACE[0], FACE[3] - FACE[1]
    faces = Image.new("RGB", (width * 3, height * 2))
    for column, mouth in enumerate((closed_mouth(image), half_mouth(image), image)):
        for row, face in enumerate((mouth, closed_eyes(mouth))):
            faces.paste(face.crop(FACE), (column * width, row * height))
    faces.save(OUTPUT_DIR / "cabine-rosto.png")


if __name__ == "__main__":
    main()
