"""Gera a vista da janela do carro: o Largo visto de lado, da Rua 10 de Julho.

Uso, na raiz do projeto: python3 assets-src/sprites/janela/build.py
Medidas, camadas e figurantes estão em src/data/windowView.json, que o jogo também lê.
janela-camadas.png: quadros de 744x206, um embaixo do outro: céu; Teatro e copas ao longe; e uma por distância
  de "layers" (árvores e postes do fundo, monumento, poste, poste, árvore, poste e bolas de pedra).
janela-chao.png: 744x82, o chão no começo do olhar. O jogo move cada linha conforme a distância.
janela-pessoas.png: quadros de 32x40, uma linha por figurante de "people", já no tamanho da distância dele.
  Colunas 0 a 5: andando; 6 e 7: conversando.
janela-carro.png: 480x270, a porta. janela-del.png: 2 quadros de 210x270, a Del de olhos abertos e fechados.
O desenho é das peças desta pasta: traco, teatro_quina, praca_vista, pessoas e del_perfil.
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

from del_perfil import del_looking_out
from pessoas import COLUMNS, LOOKS, person
from praca_vista import (
    BALLS, HORIZON, ground, ground_at, lamp_with_glow, monument, pool, round_tree, size_at, sky, stand, stone_ball, terrace,
)
from teatro_quina import corner_view
from traco import BIG, canvas, curve, fill, finish, halo, mix, outlined, paste, strand

ROOT = Path(__file__).resolve().parents[3]
OUTPUT_DIR = ROOT / "public/assets/sprites/abertura"
VIEW = json.loads((ROOT / "src/data/windowView.json").read_text(encoding="utf-8"))
WIDTH, HEIGHT = 480, 270
#: As camadas são mais largas que a tela, para o olhar deslizar.
LAYER_WIDTH, LAYER_HEIGHT = 744, 206
CELL = (32, 40)
MONUMENT = (43.8, -10.25)
TREE = (20.1, 7.0)
FLOOR_TOP = round(ground_at(49.0)) - 3
#: (distância, metros para a direita). As do fundo ficam na camada das árvores.
LAMPS = [(47, -22), (47, -2), (47, 24), (47, 47), (32, 9.6), (24, -1.6), (17.4, 21.5)]


def x_of(distance: float, along: float) -> float:
    """Coluna no começo do olhar."""
    return VIEW["ahead"] + along * size_at(distance)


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


def layer() -> Image.Image:
    return canvas(LAYER_WIDTH, LAYER_HEIGHT)


def sky_layer() -> Image.Image:
    """O céu não desliza: só ocupa a largura da tela."""
    scene = layer()
    paste(scene, sky(WIDTH, LAYER_HEIGHT), 0, 0)
    return scene


def far_layer() -> Image.Image:
    scene = layer()
    for i in range(-3, 24):
        stand(scene, round_tree(52, 26 + i * 7 % 9, 2, 40 + i, (0.2, 0.9)), 20 + i * 34, HORIZON + 13)
    fill(scene, [(0, FLOOR_TOP), (LAYER_WIDTH, FLOOR_TOP), (LAYER_WIDTH, HORIZON + 5), (0, HORIZON + 5)], "#14202f")
    # O Teatro, no fundo e à direita, sobre o adro.
    theatre, (_, foot) = corner_view()
    halo(scene, 502, 86, 150, "#c0708a", 90)
    paste(scene, outlined(theatre, 0.9), 502 - 93, HORIZON + 9 - foot)
    halo(scene, 490, HORIZON, 90, "#ffb066", 70, 0.4)
    # Começa junto do Teatro, para não aparecer antes dele.
    paste(scene, terrace(190, 14), 440, HORIZON + 3)
    return scene


def floor_layer() -> Image.Image:
    floor = ground(LAYER_WIDTH, VIEW["ahead"])
    for distance, along in LAMPS:
        pool(floor, x_of(distance, along), distance, 6.5 if distance < 40 else 8, FLOOR_TOP)
    return floor


def tree_line() -> Image.Image:
    """Fileira de árvores do fundo da praça, com vãos por onde se vê o Teatro."""
    scene = layer()
    for i, x in enumerate((-90, -36, 20, 78, 134, 188, 242, 296, 350, 404, 458, 512, 580, 648, 702)):
        light = (0.5 if i % 2 else -0.5, 0.8)
        stand(scene, round_tree(40 + i * 5 % 9, 21 + i * 3 % 5, 7, 7 + i, light), x, ground_at(47.5))
    return scene


def layer_at(distance: float) -> Image.Image:
    """O que fica parado na praça nessa distância."""
    scene = tree_line() if distance == VIEW["layers"][0] else layer()
    y = ground_at(distance)
    for far, along in LAMPS:
        if far == distance or (far > 40 and distance == VIEW["layers"][0]):
            lamp_with_glow(scene, x_of(far, along), far)
    if distance == MONUMENT[0]:
        halo(scene, x_of(*MONUMENT), y - 40, 70, "#ffc47a", 60)
        stand(scene, monument(), x_of(*MONUMENT), y + 3)
    elif distance == TREE[0]:
        # Árvore da beira da praça, a arvore_10 do mapa.
        scale = size_at(distance)
        stand(scene, round_tree(6.4 * scale, 4.4 * scale, 2.6 * scale, 3, (0.7, 0.7)), x_of(*TREE), y)
    elif distance == BALLS:
        ball = stone_ball()
        for i in range(24):
            paste(scene, ball, x_of(BALLS, (i - 8) * 3.0 + 0.25) - ball.width / BIG / 2, y - ball.height / BIG + 3)
    return scene


def people_sheet() -> Image.Image:
    """Pés no meio da base do quadro, 4 pixels acima dela."""
    width, height = CELL
    sheet = Image.new("RGBA", (width * COLUMNS, height * len(VIEW["people"])))
    for row, who in enumerate(VIEW["people"]):
        scale = size_at(who["distance"])
        for column in range(COLUMNS):
            cell = canvas(width, height)
            image = person(LOOKS[who["look"]], column, 1.72 * scale)
            halo(cell, width / 2, height - 4, 0.55 * scale, "#0c0a1c", 190, 0.3)
            paste(cell, image, width / 2 - image.width / BIG / 2, height - 4 - image.height / BIG + 2)
            sheet.paste(finish(cell), (column * width, row * height))
    return sheet


def stacked(images: list) -> Image.Image:
    small = [finish(image) for image in images]
    sheet = Image.new("RGBA", (small[0].width, sum(image.height for image in small)))
    for i, image in enumerate(small):
        sheet.paste(image, (0, i * image.height))
    return sheet


def main() -> None:
    layers = [sky_layer(), far_layer(), *(layer_at(distance) for distance in VIEW["layers"])]
    stacked(layers).save(OUTPUT_DIR / "janela-camadas.png")
    finish(floor_layer()).save(OUTPUT_DIR / "janela-chao.png")
    people_sheet().save(OUTPUT_DIR / "janela-pessoas.png")
    finish(window_frame()).save(OUTPUT_DIR / "janela-carro.png")
    stacked([del_looking_out(False), del_looking_out(True)]).save(OUTPUT_DIR / "janela-del.png")


if __name__ == "__main__":
    main()
