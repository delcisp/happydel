"""O Teatro Amazonas de quina: a fachada, a lateral que dá para a rua e a cúpula.

As medidas seguem a fachada do mapa (assets-src/tilesets/arte/teatro.py), em unidades de desenho.
"""
from math import acos, cos, pi, radians, sin

from PIL import Image, ImageDraw

from traco import BIG, INK, canvas, mix, rgb

WALL, WALL_LIT, WALL_DARK = "#c2665f", "#dc8a74", "#8a4356"
CREAM, CREAM_LIT, CREAM_DARK = "#e6cda6", "#fbe9c4", "#a98a86"
GLOW, GLOW_LIT = "#ffb84f", "#ffe49a"
RECESS = "#6e2f3f"
ROOF, ROOF_DARK = "#6b2b34", "#451d2c"

HALF, PORCH_HALF, PORCH_DEPTH, SIDE = 178, 98, 30, 290
FLOOR_1, FLOOR_2, TOP = 62, 118, 152
TURN = radians(31)
EYE_DISTANCE, EYE_HEIGHT = 1050, 10
SCALE = 0.34
TEXTURE = 3


def project(x: float, depth: float, z: float) -> tuple:
    """x para a direita da fachada, depth para trás dela, z para cima. O zero é a quina da rua."""
    x -= HALF
    across = x * cos(TURN) + depth * sin(TURN)
    away = EYE_DISTANCE - x * sin(TURN) + depth * cos(TURN)
    zoom = EYE_DISTANCE / away * SCALE
    return across * zoom, -(z - EYE_HEIGHT) * zoom


class Wall:
    """Parede plana desenhada de frente e depois posta em perspectiva."""

    def __init__(self, width: float, height: float, color) -> None:
        self.width, self.height = width, height
        self.image = Image.new("RGBA", (round(width * TEXTURE), round(height * TEXTURE)))
        self.draw = ImageDraw.Draw(self.image)
        if color:
            self.box(0, 0, width, height, color)

    def box(self, x0, z0, x1, z1, color) -> None:
        self.draw.rectangle(
            (x0 * TEXTURE, (self.height - z1) * TEXTURE, x1 * TEXTURE - 1, (self.height - z0) * TEXTURE - 1), color
        )

    def ellipse(self, cx, cz, rx, rz, color) -> None:
        self.draw.ellipse(
            ((cx - rx) * TEXTURE, (self.height - cz - rz) * TEXTURE, (cx + rx) * TEXTURE, (self.height - cz + rz) * TEXTURE),
            color,
        )

    def arch(self, cx, z0, half, height, color) -> None:
        self.box(cx - half, z0, cx + half, z0 + height - half, color)
        self.ellipse(cx, z0 + height - half, half, half, color)

    def window(self, cx, z0, half, height) -> None:
        self.arch(cx, z0 - 1, half + 3.5, height + 5, CREAM)
        self.arch(cx, z0, half + 1, height + 1, WALL_DARK)
        self.arch(cx, z0, half, height, GLOW)
        self.arch(cx, z0, half * 0.6, height * 0.62, GLOW_LIT)
        self.box(cx - 0.8, z0, cx + 0.8, z0 + height, "#a8623e")
        self.box(cx - half, z0 + height * 0.55, cx + half, z0 + height * 0.55 + 1.4, "#a8623e")

    def cornice(self, z, size, x0=0, x1=None) -> None:
        x1 = self.width if x1 is None else x1
        self.box(x0, z - 3, x1, z, WALL_DARK)
        self.box(x0, z, x1, z + size, CREAM)
        self.box(x0, z + size * 0.55, x1, z + size, CREAM_LIT)

    def column(self, cx, z0, z1, half=4) -> None:
        self.box(cx - half - 1.5, z0, cx + half + 1.5, z0 + 4, CREAM)
        self.box(cx - half - 1.5, z1 - 5, cx + half + 1.5, z1, CREAM_LIT)
        self.box(cx - half, z0 + 4, cx + half, z1 - 5, CREAM)
        self.box(cx - half, z0 + 4, cx - half * 0.2, z1 - 5, CREAM_LIT)
        self.box(cx + half * 0.55, z0 + 4, cx + half, z1 - 5, CREAM_DARK)

    def balusters(self, x0, x1, z) -> None:
        self.box(x0, z, x1, z + 11, WALL_DARK)
        x = x0 + 1.5
        while x < x1 - 2:
            self.box(x, z, x + 2.6, z + 10, CREAM)
            x += 5
        self.box(x0, z + 9, x1, z + 12, CREAM_LIT)

    def upward_light(self, share: float) -> None:
        """Os refletores do chão deixam a parte de baixo mais quente e clara."""
        light = Image.new("RGBA", (1, self.image.height), (*rgb("#ffc27a"), 0))
        for y in range(light.height):
            light.putpixel((0, y), (*rgb("#ffc27a"), round(255 * share * (y / light.height) ** 1.5)))
        veil = light.resize(self.image.size)
        veil.putalpha(Image.composite(veil.getchannel("A"), Image.new("L", self.image.size), self.image.getchannel("A")))
        self.image.alpha_composite(veil)


def solve(rows: list, values: list) -> list:
    size = len(values)
    table = [row[:] + [value] for row, value in zip(rows, values)]
    for i in range(size):
        pivot = max(range(i, size), key=lambda r: abs(table[r][i]))
        table[i], table[pivot] = table[pivot], table[i]
        for r in range(size):
            if r != i:
                k = table[r][i] / table[i][i]
                table[r] = [a - k * b for a, b in zip(table[r], table[i])]
    return [table[i][size] / table[i][i] for i in range(size)]


def place(scene: Image.Image, wall: Wall, corners: list, origin: tuple) -> None:
    """corners: pontos 3D de baixo-esquerda, baixo-direita, alto-direita e alto-esquerda."""
    target = [((px + origin[0]) * BIG, (py + origin[1]) * BIG) for px, py in (project(*c) for c in corners)]
    w, h = wall.image.size
    source = [(0, h), (w, h), (w, 0), (0, 0)]
    rows, values = [], []
    for (x, y), (u, v) in zip(target, source):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        values += [u, v]
    warped = wall.image.transform(scene.size, Image.Transform.PERSPECTIVE, solve(rows, values), Image.Resampling.BICUBIC)
    scene.alpha_composite(warped)


def porch() -> Wall:
    wall = Wall(PORCH_HALF * 2, 212, None)
    width, mid = PORCH_HALF * 2, PORCH_HALF
    # Frontão em arco, com o relevo claro.
    wall.box(0, 0, width, TOP, WALL)
    wall.ellipse(mid, TOP + 6, mid, 54, CREAM)
    wall.ellipse(mid, TOP + 6, mid - 5, 49, CREAM_LIT)
    wall.ellipse(mid, TOP + 6, mid - 10, 43, WALL_DARK)
    wall.ellipse(mid, TOP + 5, mid - 13, 40, WALL_LIT)
    wall.ellipse(mid, TOP + 26, 9, 13, CREAM_LIT)
    wall.ellipse(mid, TOP + 26, 5, 9, WALL)
    for side in (-1, 1):
        wall.ellipse(mid + side * 19, TOP + 23, 6, 8, CREAM_LIT)
        wall.ellipse(mid + side * 34, TOP + 15, 17, 5, CREAM_LIT)
        wall.ellipse(mid + side * 21, TOP + 33, 3.4, 3.4, CREAM_LIT)
    # Térreo com os cinco arcos.
    wall.box(0, 0, width, 6, WALL_DARK)
    wall.box(0, 6, 20, FLOOR_1 - 6, CREAM)
    wall.box(width - 20, 6, width, FLOOR_1 - 6, CREAM)
    for i in range(5):
        cx = mid + (i - 2) * 30
        wall.arch(cx, 0, 13, 51, WALL_LIT)
        wall.arch(cx, 0, 11, 48, RECESS)
        wall.arch(cx, 0, 7.5, 40, GLOW)
        wall.arch(cx, 0, 4.5, 30, GLOW_LIT)
        wall.box(cx - 0.8, 0, cx + 0.8, 40, "#a8623e")
    wall.cornice(FLOOR_1 - 6, 6)
    # Dois andares de varanda, com o fundo escuro atrás das colunas.
    wall.box(5, FLOOR_1, width - 5, FLOOR_2 - 5, RECESS)
    wall.box(5, FLOOR_2, width - 5, TOP - 8, RECESS)
    for i in range(5):
        cx = mid + (i - 2) * 30
        wall.arch(cx, FLOOR_1 + 8, 7, 36, GLOW)
        wall.arch(cx, FLOOR_1 + 8, 4, 28, GLOW_LIT)
        wall.box(cx - 8, FLOOR_2 + 8, cx + 8, FLOOR_2 + 17, GLOW)
    wall.balusters(8, width - 8, FLOOR_1)
    wall.balusters(8, width - 8, FLOOR_2 - 1)
    for i in range(6):
        cx = mid + (i - 2.5) * 30
        wall.column(cx, FLOOR_1, FLOOR_2 - 5)
        wall.column(cx, FLOOR_2, TOP - 8, 3.4)
    for x in (5, width - 5):
        wall.column(x, FLOOR_1, FLOOR_2 - 5, 5)
        wall.column(x, FLOOR_2, TOP - 8, 5)
    wall.cornice(FLOOR_2 - 6, 6)
    wall.cornice(TOP - 8, 9)
    wall.upward_light(0.26)
    return wall


def wing(width: float, windows: list) -> Wall:
    wall = Wall(width, TOP + 6, WALL)
    wall.box(0, 0, width, 9, WALL_DARK)
    for cx in windows:
        wall.window(cx, 12, 7, 32)
        wall.window(cx, FLOOR_1 + 8, 7, 34)
        wall.window(cx, FLOOR_2 + 6, 7, 17)
    for x in (4.5, width - 4.5):
        wall.box(x - 4.5, 6, x + 4.5, TOP, CREAM)
        wall.box(x - 4.5, 6, x - 1.5, TOP, CREAM_LIT)
    wall.cornice(FLOOR_1 - 6, 5)
    wall.cornice(FLOOR_2 - 6, 5)
    wall.cornice(TOP - 4, 10)
    wall.upward_light(0.22)
    return wall


def dome(scene: Image.Image, cx: float, base: float, radius: float) -> None:
    """Cúpula dourada com losangos azuis e verdes, sobre o tambor verde."""
    draw = ImageDraw.Draw(scene)

    def box(x0, y0, x1, y1, color) -> None:
        draw.rectangle(((cx + x0) * BIG, (base + y0) * BIG, (cx + x1) * BIG, (base + y1) * BIG), color)

    def oval(rx, ry, y, color) -> None:
        draw.ellipse(((cx - rx) * BIG, (base + y - ry) * BIG, (cx + rx) * BIG, (base + y + ry) * BIG), color)

    r = radius
    box(-r - 1, -11, r + 1, 9, INK)
    box(-r, -10, r, 9, "#23694f")
    box(-r, -10, -r * 0.35, 9, "#338a63")
    box(r * 0.55, -10, r, 9, "#174a44")
    for i in range(-3, 4):
        x = sin(i * 0.45) * r
        half = 2.6 * cos(i * 0.45)
        diamond = [(x - half, -5), (x, -8), (x + half, -5), (x, -2)]
        draw.polygon([((cx + a) * BIG, (base + b) * BIG) for a, b in diamond], "#f0b94c")
    box(-r - 1, -14, r + 1, -10, INK)
    box(-r - 0.4, -13.4, r + 0.4, -10.6, "#e6cda6")
    # Casca: cor por ponto, com telhas, gomos e losangos.
    height = r * 0.98
    pixels = scene.load()
    for py in range(round((base - 13.5 - height) * BIG), round((base - 13.5) * BIG)):
        up = (base - 13.5 - (py + 0.5) / BIG) / height
        if not 0 <= up < 1:
            continue
        half = r * (1 - up * up) ** 0.5
        for px in range(round((cx - half) * BIG), round((cx + half) * BIG)):
            share = ((px + 0.5) / BIG - cx) / half
            if not -1 < share < 1:
                continue
            angle = (pi - acos(share)) / pi * 8 + 0.35
            across = angle % 1 - 0.5
            level = up
            diamond = abs(across) / 0.34 + abs(level - 0.4) / 0.2
            small = abs(abs(across) - 0.5) / 0.2 + abs(level - 0.13) / 0.09
            if diamond < 0.42:
                color = "#f3c65a"
            elif diamond < 1:
                color = "#2f62b0"
            elif diamond < 1.22:
                color = "#2f8a5c"
            elif small < 1:
                color = "#3d9a63"
            else:
                row = int(level * 17)
                color = "#e3a63c" if (row + int(angle * 9)) % 2 else "#f0bb50"
            light = 1.12 - 0.62 * max(0, share - 0.05) ** 1.2 - 0.3 * max(0, -share - 0.55) - 0.12 * up
            pixels[px, py] = (*(min(255, round(v * light)) for v in rgb(color)), 255)
    outline = [(cx + r * cos(pi * i / 40), base - 13.5 - height * sin(pi * i / 40)) for i in range(41)]
    draw.line([(x * BIG, y * BIG) for x, y in outline], INK, BIG, "curve")
    top = -13.5 - height
    for w, y0, y1, color in ((4, top - 2, top + 1.5, "#2c7f59"), (2, top - 6, top - 2, "#43a571"), (0.6, top - 11, top - 6, "#e6cda6")):
        box(-w - 0.8, y0 - 0.8, w + 0.8, y1, INK)
        box(-w, y0, w, y1, color)


def corner_view() -> tuple:
    """Imagem 4 vezes maior e o ponto (x, y) onde a quina da rua toca o chão."""
    scene = canvas(186, 124)
    origin = (124, 117)
    draw = ImageDraw.Draw(scene)

    def face(points: list, color) -> None:
        flat = [((a + origin[0]) * BIG, (b + origin[1]) * BIG) for a, b in (project(*p) for p in points)]
        draw.polygon(flat, color)
        draw.line(flat + flat[:1], INK, BIG, "curve")

    peak = TOP + 34
    x, y = project(0, 120, peak - 6)
    dome(scene, x + origin[0], y + origin[1], 32)
    # Telhado: água da frente e água da lateral, encontrando na quina.
    face([(-HALF, PORCH_DEPTH, TOP + 4), (HALF, PORCH_DEPTH, TOP + 4), (HALF - 70, PORCH_DEPTH + 70, peak), (70 - HALF, PORCH_DEPTH + 70, peak)], ROOF)
    face([(HALF, PORCH_DEPTH, TOP + 4), (HALF, PORCH_DEPTH + SIDE, TOP + 4), (HALF - 70, SIDE - 40, peak), (HALF - 70, PORCH_DEPTH + 70, peak)], ROOF_DARK)
    for name, corners in (
        ("left", [(-HALF, PORCH_DEPTH), (-PORCH_HALF, PORCH_DEPTH)]),
        ("right", [(PORCH_HALF, PORCH_DEPTH), (HALF, PORCH_DEPTH)]),
        ("side", [(HALF, PORCH_DEPTH), (HALF, PORCH_DEPTH + SIDE)]),
        ("porch side", [(PORCH_HALF, 0), (PORCH_HALF, PORCH_DEPTH)]),
        ("porch", [(-PORCH_HALF, 0), (PORCH_HALF, 0)]),
    ):
        if name == "side":
            wall = wing(SIDE, [26 + i * 34 for i in range(8)])
        elif name == "porch side":
            wall = wing(PORCH_DEPTH, [])
        elif name == "porch":
            wall = porch()
        else:
            wall = wing(HALF - PORCH_HALF, [40])
        if name in ("side", "porch side"):
            # A lateral fica mais escura e azulada: a luz forte está na frente.
            veil = Image.new("RGBA", wall.image.size, (40, 28, 74, 105))
            veil.putalpha(wall.image.getchannel("A").point(lambda a: a * 105 // 255))
            wall.image.alpha_composite(veil)
        (x0, d0), (x1, d1) = corners
        place(scene, wall, [(x0, d0, 0), (x1, d1, 0), (x1, d1, wall.height), (x0, d0, wall.height)], origin)
        if name != "porch":
            edge = [project(x1, d1, 0), project(x1, d1, TOP + 6)]
            draw.line([((a + origin[0]) * BIG, (b + origin[1]) * BIG) for a, b in edge], INK, BIG * 3 // 4)
    return scene, origin


if __name__ == "__main__":
    from traco import finish, outlined

    image, _ = corner_view()
    small = finish(outlined(image))
    back = Image.new("RGBA", small.size, "#1b2a5e")
    back.alpha_composite(small)
    back.resize((small.width * 6, small.height * 6), 0).save("/tmp/w/q.png")
