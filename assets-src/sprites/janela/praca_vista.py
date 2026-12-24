"""O Largo visto da Rua 10 de Julho, com as posições do mapa.

A câmera olha de lado, da rua para a praça, um pouco atrás do vidro. Cada ponto usa a distância real até a rua,
então o monumento, a calçada e as bolas de pedra ficam no tamanho e na ordem certos.
"""
from math import cos, pi, radians, sin

from PIL import Image, ImageDraw

from traco import BIG, INK, canvas, curve, fill, foliage, halo, mix, outlined, paste, rgb, strand

HORIZON = 116
#: Altura do olhar e distância da câmera até o vidro, em metros.
EYE, BACK, FOCUS = 2.7, 6.5, 355
#: Distâncias até o carro, tiradas do mapa.
PLAZA_EDGE, BALLS, KERB, FAR_EDGE = 15.0, 7.7, 7.1, 49.0


def size_at(distance: float) -> float:
    """Pixels por metro."""
    return FOCUS / (distance + BACK)


def ground_at(distance: float) -> float:
    return HORIZON + EYE * size_at(distance)


def sky(width: int, height: int) -> Image.Image:
    image = canvas(width, height)
    draw = ImageDraw.Draw(image)
    for y in range(image.height):
        share = min(1, y / BIG / HORIZON)
        draw.line((0, y, image.width, y), mix("#0c1433", "#25407c", share**1.3))
    for i in range(90):
        x, y = (i * 97 + 31) % width, (i * 53 + 7) % 84
        r = 0.45 if i % 4 else 0.8
        draw.ellipse(((x - r) * BIG, (y - r) * BIG, (x + r) * BIG, (y + r) * BIG), "#9fb2e0" if i % 4 else "#f2f0ff")
    return image


def ground(width: int, center: float) -> Image.Image:
    """Chão da linha do horizonte até a porta do carro: praça em ondas, calçada, meio-fio e rua."""
    first = round(ground_at(FAR_EDGE)) - 3
    height = 206 - first
    image = canvas(width, height)
    pixels = image.load()
    dark, pale, line = rgb("#353a63"), rgb("#9695a8"), rgb("#6d7195")
    for py in range(image.height):
        y = first + (py + 0.5) / BIG
        if y <= HORIZON:
            continue
        scale = (y - HORIZON) / EYE
        distance = FOCUS / scale - BACK
        for px in range(image.width):
            along = ((px + 0.5) / BIG - center) / scale
            if distance > PLAZA_EDGE:
                # Listras no mesmo sentido da rua, onduladas, como no mapa.
                wave = distance + 1.15 * sin(along * 2 * pi / 6.4 + distance * 0.12)
                share = (wave / 3.7) % 1
                fade = min(1, max(0, (distance - 26) / 30)) * 0.55
                color = mix(dark if share < 0.5 else pale, line, fade)
            elif distance > KERB:
                joint = (distance / 1.1) % 1 < 0.05 or (along / 1.1 + (int(distance / 1.1) % 2) * 0.5) % 1 < 0.04
                color = (92, 98, 132) if joint else (112, 117, 148)
                if distance > PLAZA_EDGE - 0.35:
                    color = (140, 142, 164)
            elif distance > KERB - 0.35:
                color = (158, 158, 176) if distance > KERB - 0.15 else (66, 68, 98)
            else:
                grain = ((px * 7349 + py * 9151) >> 5) % 11
                color = (50 + grain // 4, 54 + grain // 4, 84 + grain // 3)
            pixels[px, py] = (*color, 255)
    return image


def pool(image: Image.Image, x: float, distance: float, metres: float, first: int, alpha: int = 170) -> None:
    """Poça de luz do poste no chão."""
    scale = size_at(distance)
    halo(image, x, ground_at(distance) - first, metres * scale, "#ffb95e", alpha, 0.26)


def lamp(height: float) -> Image.Image:
    """Poste preto com lanterna, como o da cena do carro. O pé fica no meio da base da imagem."""
    width = max(20, round(height * 0.34))
    image = canvas(width, round(height) + 4)
    cx, base, u = width / 2, round(height) + 3, height / 100
    metal, shine = "#262533", "#54505f"

    def part(x0, y0, x1, y1, color) -> None:
        fill(image, [(cx - x0 * u, base - y0 * u), (cx + x0 * u, base - y0 * u), (cx + x1 * u, base - y1 * u), (cx - x1 * u, base - y1 * u)], color)

    part(5, 0, 4, 9, metal)
    part(3, 9, 2.4, 20, metal)
    part(1.6, 20, 1.3, 78, metal)
    part(3, 76, 2.4, 79, metal)
    part(3.4, 79, 6.2, 92, "#ffd98a")
    part(1.6, 80, 3, 91, "#fff6d4")
    part(7, 92, 3, 97, metal)
    part(1.2, 97, 0.4, 101, metal)
    for side in (-1, 1):
        strand(image, [(cx + side * 3.4 * u, base - 79 * u), (cx + side * 6.2 * u, base - 92 * u)], max(0.8, 1.2 * u), metal)
    strand(image, [(cx - 0.6 * u, base - 10 * u), (cx - 0.6 * u, base - 76 * u)], max(0.5, 0.8 * u), shine)
    return outlined(image, 0.6)


def lamp_with_glow(scene: Image.Image, x: float, distance: float, top: int = 0, metres: float = 4.6) -> None:
    height = metres * size_at(distance)
    piece = lamp(height)
    foot = ground_at(distance) - top
    head = foot - height * 0.86
    halo(scene, x, head, height * 0.42, "#ffcf7a", 120)
    paste(scene, piece, x - piece.width / BIG / 2, foot - piece.height / BIG + 1)
    halo(scene, x, head, height * 0.17, "#fff0c0", 190)


def monument() -> tuple:
    """Pedestal alto com proas de navio e a figura de bronze no topo, conforme as fotos."""
    s = size_at(43.8)
    width, height = round(14 * s), round(13.2 * s)
    image = canvas(width, height)
    cx, base = width / 2, height - 2
    stone, lit, dark = "#a99483", "#e3c69c", "#5f5468"
    bronze, bronze_lit = "#33443f", "#7b9075"

    def slab(half, z0, z1, top=None) -> None:
        top = half if top is None else top
        points = [(-half, z0), (half, z0), (top, z1), (-top, z1)]
        fill(image, [(cx + a * s, base - b * s) for a, b in points], stone)
        # A luz vem do poste da direita; a esquerda fica na sombra.
        fill(image, [(cx + a * s, base - b * s) for a, b in ((-half, z0), (-half * 0.45, z0), (-top * 0.45, z1), (-top, z1))], dark)
        fill(image, [(cx + a * s, base - b * s) for a, b in ((half * 0.3, z0), (half, z0), (top, z1), (top * 0.3, z1))], lit)
        fill(image, [(cx + a * s, base - b * s) for a, b in ((-top, z1 - 0.12), (top, z1 - 0.12), (top, z1), (-top, z1))], "#f1dcb4")

    def oval(x, z, rx, rz, color) -> None:
        fill(image, [(cx + (x + rx * cos(a * pi / 12)) * s, base - (z + rz * sin(a * pi / 12)) * s) for a in range(24)], color)

    for half, z0 in ((6.2, 0), (5.5, 0.32), (4.8, 0.64)):
        slab(half, z0, z0 + 0.32)
    slab(4.1, 0.96, 1.9, 3.8)
    slab(4.2, 1.9, 2.2)
    slab(2.1, 2.2, 5.0, 1.9)
    # Proas de bronze saindo do pedestal.
    for side in (-1, 1):
        hull = [(side * 1.6, 3.2), (side * 3.0, 3.35), (side * 3.75, 4.3), (side * 3.4, 2.7), (side * 2.4, 2.25), (side * 1.5, 2.3)]
        fill(image, curve([(cx + a * s, base - b * s) for a, b in hull]), bronze if side < 0 else bronze_lit)
    fill(image, curve([(cx + a * s, base - b * s) for a, b in ((-1.1, 3.3), (0, 3.9), (1.1, 3.3), (0.7, 2.4), (-0.7, 2.4))]), bronze)
    oval(0.35, 3.1, 0.35, 0.4, bronze_lit)
    slab(2.4, 5.0, 5.35)
    slab(1.45, 5.35, 8.3, 1.3)
    for x in (-1.0, 1.0):
        fill(image, [(cx + (x + a) * s, base - b * s) for a, b in ((-0.16, 5.5), (0.16, 5.5), (0.14, 8.1), (-0.14, 8.1))], "#6d625f")
    oval(0, 6.8, 0.55, 0.75, bronze)
    oval(0.12, 6.9, 0.25, 0.4, bronze_lit)
    slab(1.8, 8.3, 8.7)
    slab(1.2, 8.7, 9.2, 1.0)
    # Figura principal, com o manto e o braço erguido, e outra sentada ao lado.
    figure = [(-1.0, 9.2), (-0.9, 10.1), (-0.5, 11.0), (-0.42, 11.6), (0.1, 11.8), (0.5, 11.3), (0.6, 10.4), (1.1, 9.7), (1.15, 9.2)]
    fill(image, curve([(cx + a * s, base - b * s) for a, b in figure]), bronze)
    oval(0.02, 12.1, 0.3, 0.38, bronze)
    strand(image, [(cx + 0.3 * s, base - 11.4 * s), (cx + 0.95 * s, base - 11.8 * s), (cx + 1.15 * s, base - 12.7 * s)], 0.42 * s, bronze)
    strand(image, [(cx + 0.45 * s, base - 11.2 * s), (cx + 0.5 * s, base - 10.2 * s), (cx + 0.95 * s, base - 9.4 * s)], 0.5 * s, bronze_lit)
    oval(0.14, 12.15, 0.14, 0.24, bronze_lit)
    return outlined(image, 0.8), cx, base


def round_tree(width: float, crown: float, trunk: float, seed: int, light: tuple) -> tuple:
    """Árvore de copa redonda do Largo. Devolve a imagem e o ponto do pé."""
    leaves = foliage(width, crown, seed, light)
    full = canvas(leaves.width // BIG, round(crown + trunk) + 6)
    cx, foot = leaves.width / BIG / 2, round(crown + trunk) + 3
    wood = canvas(full.width // BIG, full.height // BIG)
    thick = max(1.6, width * 0.055)
    middle = crown * 0.72
    fill(wood, [(cx - thick * 1.1, foot), (cx + thick * 1.1, foot), (cx + thick * 0.5, middle), (cx - thick * 0.6, middle)], "#3b2a2a")
    fill(wood, [(cx + thick * 0.2, foot), (cx + thick * 1.1, foot), (cx + thick * 0.5, middle), (cx + thick * 0.1, middle)], "#75503a")
    for lean in (-1, 1):
        strand(wood, [(cx, foot - trunk * 0.6), (cx + lean * width * 0.12, crown * 0.86), (cx + lean * width * 0.24, crown * 0.5)], thick * 0.9, "#3b2a2a")
    full.alpha_composite(outlined(wood, 0.7))
    full.alpha_composite(leaves)
    return full, cx, foot


def stand(scene: Image.Image, piece: tuple, x: float, y: float) -> None:
    image, cx, foot = piece
    paste(scene, image, x - cx, y - foot)


def terrace(width: float, height: float) -> Image.Image:
    """Muro e balaustrada do adro do Teatro."""
    image = canvas(round(width), round(height) + 2)
    h = round(height)
    fill(image, [(0, h), (width, h), (width, 3), (0, 3)], "#8c3f45")
    fill(image, [(0, h), (width, h), (width, h * 0.72), (0, h * 0.72)], "#6a2f3d")
    x = 0.0
    while x < width:
        fill(image, [(x, 4.4), (x + 0.9, 4.4), (x + 0.9, 1.4), (x, 1.4)], "#e6cda6")
        x += 1.9
    for y0, y1 in ((0.2, 1.5), (4.2, 5.2)):
        fill(image, [(0, y1), (width, y1), (width, y0), (0, y0)], "#f0d9b0")
    for x in range(0, round(width) + 1, 34):
        fill(image, [(x - 2, h), (x + 2, h), (x + 2, -0.5), (x - 2, -0.5)], "#e6cda6")
    return image


def stone_ball() -> Image.Image:
    r = 0.29 * size_at(BALLS)
    side = round(2 * r) + 6
    image = canvas(side, side + 3)
    cx, cy = side / 2, r + 2

    def disc(x, y, rx, ry, color) -> None:
        fill(image, [(x + rx * cos(radians(a)), y + ry * sin(radians(a))) for a in range(0, 360, 12)], color)

    fill(image, [(cx - r * 0.7, cy + r * 1.25), (cx + r * 0.7, cy + r * 1.25), (cx + r * 0.6, cy + r * 0.7), (cx - r * 0.6, cy + r * 0.7)], "#6c6a80")
    disc(cx, cy, r, r, "#75738b")
    disc(cx + r * 0.16, cy - r * 0.18, r * 0.76, r * 0.74, "#938ea2")
    disc(cx + r * 0.3, cy - r * 0.38, r * 0.38, r * 0.34, "#c9b8ac")
    return outlined(image, 0.8)
