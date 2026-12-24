"""Gera a vista da janela do carro: o Largo visto de lado, da Rua 10 de Julho.

Uso, na raiz do projeto: python3 assets-src/sprites/janela/build.py [pasta-das-amostras]
Com a pasta, salva só as vistas paradas (início e fim do olhar), para aprovação.
O desenho é das peças desta pasta: traco, teatro_quina, praca_vista, pessoas e del_perfil.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

from del_perfil import del_looking_out
from pessoas import LOOKS, person
from praca_vista import (
    BALLS, HORIZON, ground, ground_at, lamp_with_glow, monument, pool, round_tree, size_at, sky, stand, stone_ball, terrace,
)
from teatro_quina import corner_view
from traco import BIG, canvas, curve, fill, finish, halo, mix, outlined, paste, strand

WIDTH, HEIGHT = 480, 270
#: Quanto cada coisa anda na tela durante o olhar: um giro igual para tudo, mais o que depende da distância.
TURN_PAN, SLIDE = 184, 3.0
#: Coluna da tela que fica bem em frente à janela no começo.
AHEAD = 352
MONUMENT = (43.8, -10.25)


def pan_at(distance: float) -> float:
    return TURN_PAN + SLIDE * size_at(distance)


#: distância, metros para a direita, figurante, coluna, virado para a esquerda
PEOPLE = [
    (40, -3.0, 3, 1, True), (39, 4.0, 8, 4, False), (38, 14.0, 1, 6, False), (38, 15.4, 7, 7, True), (37, 25.0, 5, 1, True),
    (36, 33.0, 9, 6, False), (36, 34.4, 0, 7, True), (35, 7.0, 6, 2, False), (33, -7.6, 4, 6, False), (33, -6.2, 2, 7, True),
    (31, 19.0, 0, 1, False), (31, 20.4, 3, 1, False), (29, 29.0, 8, 4, True), (27, -1.0, 9, 1, True), (26, 12.0, 5, 6, False),
    (26, 13.4, 4, 7, True), (22, 4.6, 0, 6, False), (22, 5.9, 1, 7, True), (21.4, 7.1, 7, 6, True), (20, -6.6, 2, 4, False),
    (19, 16.6, 6, 6, False), (19, 17.9, 8, 7, True), (16.6, 9.8, 9, 1, False), (13, -1.4, 3, 1, False), (12.7, -0.2, 0, 1, False),
    (11, 14.0, 4, 4, True),
]
LAMPS = [(47, -22), (47, -2), (47, 24), (47, 47), (32, 9.6), (24, -1.6), (17.4, 21.5)]


def screen(distance: float, along: float, share: float) -> float:
    return AHEAD + along * size_at(distance) - pan_at(distance) * share


def rounded(points: list) -> list:
    """Contorno do vidro com os cantos arredondados, como na cena do carro."""
    result = []
    for (x0, y0), (x1, y1), (x2, y2) in zip(points[-1:] + points[:-1], points, points[1:] + points[:1]):
        before, after = ((x0 - x1) ** 2 + (y0 - y1) ** 2) ** 0.5, ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
        a, b = min(0.5, 16 / before), min(0.5, 16 / after)
        start, end = (x1 + (x0 - x1) * a, y1 + (y0 - y1) * a), (x1 + (x2 - x1) * b, y1 + (y2 - y1) * b)
        for k in range(9):
            t = k / 8
            result.append(tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip(start, (x1, y1), end)))
    return result


def window_frame() -> Image.Image:
    """Porta de trás: a coluna do meio à esquerda e o teto descendo para a direita, como na cena do carro."""
    image = canvas(WIDTH, HEIGHT)
    draw = ImageDraw.Draw(image)
    for y in range(image.height):
        draw.line((0, y, image.width, y), mix("#2b313c", "#1b212c", y / image.height))

    def glass(grow: float, color, target: Image.Image = image) -> None:
        points = [
            (33 - grow, 199 + grow), (47 - grow, 26 - grow), (320, 26 - grow), (410 + grow * 0.7, 37 - grow),
            (446 + grow, 78 - grow * 0.6), (464 + grow, 199 + grow),
        ]
        fill(target, rounded(points), color)

    # Coluna do meio, com o cinto, e o forro do teto.
    fill(image, [(0, 0), (26, 0), (12, 205), (0, 205)], "#343b46")
    fill(image, [(26, 0), (28, 0), (14, 205), (12, 205)], "#15151d")
    fill(image, curve([(-10, 9), (150, 13), (320, 14), (430, 24), (500, 60), (500, -20), (-10, -20)]), "#343a45")
    strand(image, [(-20, 9), (150, 13), (320, 14), (430, 24), (500, 60)], 1.4, "#15151d")
    glass(12, "#15131b")
    glass(11, "#454a55")
    glass(8.4, "#2d333e")
    glass(5.4, "#101119")
    glass(1.6, "#7a6858")
    glass(0.6, "#15131b")
    hole = canvas(WIDTH, HEIGHT)
    glass(0, "#ffffff", hole)
    image.putalpha(hole.getchannel("A").point(lambda a: 255 - a))
    # Peitoril iluminado pela praça, painel da porta, puxador e botão do vidro.
    fill(image, [(0, 209), (WIDTH, 209), (WIDTH, 226), (0, 226)], "#383f4a")
    fill(image, [(0, 208), (WIDTH, 208), (WIDTH, 211), (0, 211)], "#9a8068")
    fill(image, [(0, 211), (WIDTH, 211), (WIDTH, 212.4), (0, 212.4)], "#59524f")
    fill(image, [(0, 226), (WIDTH, 226), (WIDTH, 227.2), (0, 227.2)], "#13121a")
    fill(image, curve([(210, 233), (330, 231), (424, 233), (440, 246), (430, 262), (300, 266), (200, 262), (196, 244)]), "#13121a")
    fill(image, curve([(211, 234), (330, 232), (423, 234), (438, 246), (428, 262), (300, 265), (201, 261), (197, 244)]), "#262d38")
    fill(image, rounded([(330, 238), (404, 238), (398, 250), (336, 250)]), "#13121a")
    fill(image, rounded([(333, 239), (401, 239), (396, 245), (338, 245)]), "#4c535f")
    for x in (236, 258):
        fill(image, [(x, 240), (x + 16, 240), (x + 16, 246), (x, 246)], "#13121a")
        fill(image, [(x + 1, 240.6), (x + 15, 240.6), (x + 15, 242.4), (x + 1, 242.4)], "#59606c")
    return image


def still(share: float, with_car: bool = True, width: int = WIDTH, shift: float = 0) -> Image.Image:
    """A vista montada em um ponto do olhar: 0 é o começo e 1 é o fim."""
    scene = sky(width, HEIGHT)

    def x_of(distance: float, along: float) -> float:
        return screen(distance, along, share) + shift

    far = -TURN_PAN * share + shift
    # Copas ao longe, atrás de tudo.
    for i in range(-3, 24):
        stand(scene, round_tree(52, 26 + i * 7 % 9, 2, 40 + i, (0.2, 0.9)), far + 20 + i * 34, HORIZON + 13)
    first = round(ground_at(49.0)) - 3
    fill(scene, [(0, first), (width, first), (width, HORIZON + 5), (0, HORIZON + 5)], "#14202f")
    # O Teatro, no fundo e à direita, sobre o adro.
    theatre, (corner, foot) = corner_view()
    left = far + 502 - 93
    halo(scene, far + 502, 86, 150, "#c0708a", 90)
    paste(scene, outlined(theatre, 0.9), left, HORIZON + 9 - foot)
    halo(scene, far + 490, HORIZON, 90, "#ffb066", 70, 0.4)
    wall = terrace(238, 14)
    paste(scene, wall, far + 392, HORIZON + 3)
    floor = ground(width, x_of(1e9, 0))
    # Cada linha do chão anda conforme a distância, como o resto.
    for distance, along in LAMPS:
        pool(floor, x_of(distance, along), distance, 6.5 if distance < 40 else 8, first)
    paste(scene, floor, 0, first)
    # Fileira de árvores do fundo da praça, com vãos por onde se vê o Teatro.
    for i, x in enumerate((-150, -96, -40, 18, 74, 128, 182, 236, 290, 344, 398, 452, 520, 588, 642, 696)):
        stand(scene, round_tree(40 + i * 5 % 9, 21 + i * 3 % 5, 7, 7 + i, (0.5 if i % 2 else -0.5, 0.8)), x + 60 - pan_at(48) * share + shift, ground_at(47.5))
    things = [(d, "lamp", a) for d, a in LAMPS] + [(d, "person", (a, look, column, flip)) for d, a, look, column, flip in PEOPLE]
    things.append((MONUMENT[0], "monument", MONUMENT[1]))
    # Árvore da beira da praça (arvore_10 do mapa) e as bolas de pedra do meio-fio.
    things.append((20.1, "tree", 7.0))
    things += [(BALLS, "ball", (i - 8) * 3.0 + 0.25) for i in range(24)]
    for distance, kind, what in sorted(things, key=lambda t: -t[0]):
        y = ground_at(distance)
        if kind == "lamp":
            lamp_with_glow(scene, x_of(distance, what), distance)
        elif kind == "monument":
            piece = monument()
            halo(scene, x_of(distance, what), y - 40, 70, "#ffc47a", 60)
            stand(scene, piece, x_of(distance, what), y + 3)
        elif kind == "tree":
            scale = size_at(distance)
            stand(scene, round_tree(6.4 * scale, 4.4 * scale, 2.6 * scale, 3, (0.7, 0.7)), x_of(distance, what), y)
        elif kind == "ball":
            ball = stone_ball()
            paste(scene, ball, x_of(distance, what) - ball.width / BIG / 2, y - ball.height / BIG + 3)
        else:
            along, look, column, flip = what
            image = person(LOOKS[look], column, 1.72 * size_at(distance))
            if flip:
                image = image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            x = x_of(distance, along)
            halo(scene, x, y, 0.55 * size_at(distance), "#0c0a1c", 190, 0.3)
            paste(scene, image, x - image.width / BIG / 2, y - image.height / BIG + 2)
    if with_car:
        scene.alpha_composite(window_frame())
        paste(scene, del_looking_out(), -34 * share, 0)
    return finish(scene)


def main() -> None:
    folder = Path(sys.argv[1])
    folder.mkdir(parents=True, exist_ok=True)
    for name, share in (("1-comeco", 0), ("2-meio", 0.5), ("3-fim", 1)):
        view = still(share).convert("RGB")
        view.resize((1920, 1080), Image.Resampling.NEAREST).save(folder / f"vista-janela-{name}.png")


if __name__ == "__main__":
    main()
