"""Gera o carro da abertura, visto de frente e de cima, como o resto do mapa.

Uso, na raiz do projeto: python3 assets-src/sprites/carro/build.py
carro.png: 5 quadros de 88x104, com o eixo do carro em x=36 e o chão da frente em y=94.
  0 a 2: porta de trás fechada, entreaberta e aberta. 3: faróis. 4: luz de freio (traseira).
farol.png: a luz dos faróis no chão, 88x72, com o eixo em x=44 e o topo no chão da frente do carro.
Carro sem marca, sem logotipo e com a placa em branco.
"""
from pathlib import Path

from PIL import Image, ImageDraw

OUTPUT_DIR = Path(__file__).resolve().parents[3] / "public/assets/sprites/abertura"
WIDTH, HEIGHT = 88, 104
AXIS, GROUND = 36, 94

INK = "#1b1626"
DARK, MID, BASE, LIGHT, SHINE = "#73788a", "#a3a7b3", "#c9ccd3", "#e0e2e6", "#fbfaf7"
GLASS, GLASS_LIGHT, GLASS_SHINE = "#232c49", "#3a4a70", "#7288ad"
RUBBER, PLASTIC = "#191722", "#2f3040"
LAMP, LAMP_EDGE, TAIL = "#fff6dc", "#ffc766", "#ff5a4a"


class Pen:
    """Desenha com a coluna 0 no eixo do carro; `both` repete do outro lado."""

    def __init__(self, image: Image.Image) -> None:
        self.draw = ImageDraw.Draw(image, "RGBA")

    def row(self, y: int, left: int, right: int, color: str) -> None:
        self.draw.line((AXIS + left, y, AXIS + right, y), color)

    def box(self, x0: int, y0: int, x1: int, y1: int, color: str) -> None:
        self.draw.rectangle((AXIS + x0, y0, AXIS + x1, y1), color)

    def both(self, x0: int, y0: int, x1: int, y1: int, color: str) -> None:
        self.box(x0, y0, x1, y1, color)
        self.box(-x1, y0, -x0, y1, color)


def taper(pen: Pen, y0: int, y1: int, half0: float, half1: float, color: str) -> None:
    """Trapézio que vai da meia largura `half0`, em cima, a `half1`, embaixo."""
    for y in range(y0, y1 + 1):
        half = round(half0 + (half1 - half0) * (y - y0) / max(1, y1 - y0))
        pen.row(y, -half, half, color)


def outlined(image: Image.Image) -> Image.Image:
    alpha = image.getchannel("A").point(lambda a: 255 if a else 0)
    result = Image.new("RGBA", image.size)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        result.paste(INK, (dx, dy), alpha)
    result.alpha_composite(image)
    return result


def body() -> Image.Image:
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    pen = Pen(image)
    # Pneus da frente, por baixo do para-choque.
    pen.both(16, 84, 22, 93, RUBBER)
    pen.both(17, 91, 21, 92, "#34323f")
    # Lataria: cantos arredondados atrás e na frente. A direita recebe a luz da igreja.
    for y, half in enumerate((12, 17, 20, 22, 23), start=9):
        pen.row(y, -half, half, LIGHT)
    pen.box(-24, 14, 24, 74, BASE)
    pen.box(-24, 15, -23, 74, MID)
    pen.box(23, 15, 24, 74, LIGHT)
    # Porta-malas curto e lanternas.
    pen.box(-19, 12, 19, 17, BASE)
    pen.row(12, -18, 18, SHINE)
    pen.both(20, 12, 22, 15, "#8a2f3c")
    # Cabine estreita em cima: vidros inclinados dos lados, atrás e na frente.
    taper(pen, 18, 23, 19, 14, GLASS)
    pen.row(19, -14, -3, GLASS_LIGHT)
    for y in range(21, 52):
        half = 14 + max(0, round((y - 37) * 0.4))
        pen.both(half, y, 20, y, GLASS)
        pen.both(21, y, 21, y, MID)
    pen.both(15, 36, 20, 37, BASE)
    pen.both(19, 24, 19, 34, GLASS_LIGHT)
    pen.box(-13, 24, 13, 36, BASE)
    pen.row(23, -12, 12, SHINE)
    pen.box(-13, 25, -12, 36, MID)
    pen.box(-8, 26, 10, 30, LIGHT)
    pen.box(-5, 27, 7, 28, SHINE)
    pen.row(36, -13, 13, DARK)
    # Para-brisa, com o motorista ao volante: à esquerda dele e à direita de quem joga.
    taper(pen, 37, 51, 13, 19, GLASS)
    pen.box(4, 40, 10, 41, "#85838f")
    pen.box(4, 42, 10, 47, "#b0714e")
    pen.box(4, 42, 4, 44, "#85838f")
    pen.box(10, 42, 10, 44, "#85838f")
    pen.box(5, 43, 5, 44, INK)
    pen.box(9, 43, 9, 44, INK)
    pen.row(46, 5, 9, "#a3a1ab")
    pen.box(2, 48, 12, 51, "#256049")
    pen.row(50, 4, 10, INK)
    for y in range(38, 51):
        start = -4 - (y - 38) // 2
        pen.row(y, start, start + 2, GLASS_LIGHT)
        pen.row(y, start - 3, start - 3, GLASS_LIGHT)
    pen.row(37, -12, 12, GLASS_SHINE)
    # Capô comprido, com dois vincos que se abrem para a frente.
    taper(pen, 52, 74, 20, 22, BASE)
    pen.row(52, -19, 19, INK)
    pen.row(53, -18, 18, SHINE)
    for y in range(54, 75):
        crease = 8 + (y - 54) // 3
        pen.both(crease, y, crease, y, MID)
    pen.box(-6, 56, 7, 66, LIGHT)
    pen.box(-4, 57, 5, 59, SHINE)
    # Para-lamas mais largos que as portas.
    pen.both(25, 60, 25, 76, BASE)
    pen.both(25, 14, 25, 27, BASE)
    # Frente arredondada: faróis, grade lisa sem emblema, para-choque e placa em branco.
    for y in range(75, 89):
        half = 24 if y < 82 else 23 if y < 85 else 22 if y < 87 else 20
        pen.row(y, -half, half, MID if y < 80 else BASE)
    pen.row(74, -21, 21, SHINE)
    pen.row(75, -22, 22, DARK)
    for y in range(75, 81):
        inner = 12 + max(0, y - 77)
        pen.both(inner, y, 23, y, "#6f768c")
        if 75 < y < 80:
            pen.both(inner + 1, y, 22, y, "#cfd4df")
    pen.box(-10, 76, 10, 79, PLASTIC)
    pen.both(0, 77, 9, 77, "#5a6078")
    pen.row(81, -22, 22, SHINE)
    pen.box(-14, 84, 14, 88, PLASTIC)
    pen.both(17, 85, 20, 86, "#5a6078")
    pen.box(-7, 82, 7, 86, "#eceef2")
    pen.row(86, -7, 7, MID)
    return image


def mirrors(image: Image.Image) -> None:
    pen = Pen(image)
    pen.both(25, 46, 28, 50, BASE)
    pen.both(25, 46, 28, 46, SHINE)
    pen.both(25, 50, 28, 50, DARK)


def open_door(reach: int) -> Image.Image:
    """Porta de trás do lado da calçada, presa na coluna do meio, com a face de fora para quem joga."""
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    pen = Pen(image)
    x0, x1 = 25, 25 + reach
    pen.box(x0, 31, x1, 39, MID)
    pen.box(x0 + 2, 32, x1 - 1, 38, GLASS)
    pen.row(33, x0 + 2, x1 - 2, GLASS_LIGHT)
    pen.box(x0, 40, x1, 52, BASE)
    pen.row(40, x0, x1, SHINE)
    pen.box(x0, 49, x1, 52, MID)
    if reach > 8:
        pen.box(x1 - 5, 43, x1 - 3, 43, DARK)
        pen.box(x1, 41, x1, 51, LIGHT)
    return outlined(image)


def car(door_reach: int) -> Image.Image:
    lower = Image.new("RGBA", (WIDTH, HEIGHT))
    shadow = ImageDraw.Draw(lower)
    shadow.rounded_rectangle((AXIS - 27, 24, AXIS + 27, 96), 5, (0, 0, 0, 115))
    metal = body()
    mirrors(metal)
    result = outlined(metal)
    if door_reach:
        pen = Pen(result)
        pen.box(20, 25, 24, 40, "#0f0d18")  # vão da porta
        result.alpha_composite(open_door(door_reach))
    lower.alpha_composite(result)
    return lower


def headlamps() -> Image.Image:
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    pen = Pen(image)
    for y in range(75, 81):
        inner = 12 + max(0, y - 77)
        pen.both(inner, y, 23, y, LAMP_EDGE)
        if 75 < y < 80:
            pen.both(inner + 1, y, 22, y, LAMP)
    return image


def tail_glow() -> Image.Image:
    """Lanternas acesas e o vermelho que elas jogam no chão, atrás do carro."""
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    pixels = image.load()
    for y in range(0, 9):
        for x in range(WIDTH):
            distance = min(((x - AXIS - lamp) / 13) ** 2 + ((y - 9) / 8) ** 2 for lamp in (-18, 18))
            distance += 0.08 if (x + y) % 2 else -0.08
            if distance < 1:
                pixels[x, y] = (255, 90, 74, 95 if distance < 0.4 else 50)
    Pen(image).both(20, 12, 22, 15, TAIL)
    return image


def beam() -> Image.Image:
    """Três degraus de luz, com a borda pontilhada como as poças dos postes."""
    width, height, axis = 88, 72, 44
    image = Image.new("RGBA", (width, height))
    pixels = image.load()
    for y in range(height):
        for x in range(width):
            level = 0.0
            for lamp in (-18, 18):
                spread = 7 + y * 0.2
                across = (x - axis - lamp) / spread
                along = (y - 10) / 58
                level = max(level, 1 - (across**2 + max(along, 0) ** 2) ** 0.5)
            level += 0.05 if (x + y) % 2 else -0.05
            alpha = 110 if level > 0.62 else 70 if level > 0.33 else 34 if level > 0.05 else 0
            if alpha:
                pixels[x, y] = (255, 208, 140, alpha)
    return image


def main() -> None:
    frames = [car(0), car(7), car(15), headlamps(), tail_glow()]
    sheet = Image.new("RGBA", (WIDTH * len(frames), HEIGHT))
    for column, frame in enumerate(frames):
        sheet.paste(frame, (column * WIDTH, 0))
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT_DIR / "carro.png")
    beam().save(OUTPUT_DIR / "farol.png")


if __name__ == "__main__":
    main()
