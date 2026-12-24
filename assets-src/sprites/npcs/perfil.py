"""Quem vende nas barracas, de lado: o avental de perfil e as duas vendedoras de caipirinha.

O corpo de perfil vem de figurantes/build.py. As cores são as de vendedora_boa.txt e vendedora_momo.txt; o cabelo
da Momo e as cores que só aparecem de lado ficam em vendedora_momo_lado.txt. Usado por npcs/build.py e donos/build.py.
"""
import importlib.util
from pathlib import Path

from PIL import Image

SPRITES = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("figurantes_build", SPRITES / "figurantes/build.py")
figurantes = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(figurantes)

Color = tuple[int, ...]
HEADBAND = 12  # primeira linha da faixa de cabelo da Boa
SELLERS = {
    "vendedora_boa": "corpo=f desce=0 cabelo=coque topo=blusa baixo=calca calcado=tenis",
    "vendedora_momo": "corpo=f desce=0 cabelo=tranca topo=blusa baixo=evase calcado=sandalia",
}


def arm_spots(figure: figurantes.Figure) -> set[tuple[int, int]]:
    """Braço de perto, com o contorno: o avental passa por baixo dele."""
    arm = figure.sleeve(figure.parts["arm_idle"], 31)
    arm = figure.moved(arm, 0, figure.drop - (1 if figure.man else 0))
    return set(figurantes.outline(figurantes.widen(arm, figure.wide, True)))


def side_apron(figure: figurantes.Figure, tone: list[Color], top: int, length: int, bow: bool = True) -> Image.Image:
    """Pessoa de perfil para a direita, com peitilho na frente do corpo e saia do avental. O laço fica nas costas."""
    image = figure.profile()
    fold, shade, base, light = tone
    dark, arm = figure.palette["K"], arm_spots(figure)
    waist = top + 5

    def edges(y: int) -> tuple[int, int]:
        """Primeira e última coluna do corpo, sem o contorno."""
        solid = [x for x in range(figurantes.WIDTH) if image.getpixel((x, y))[3]]
        return solid[0] + 1, solid[-1] - 1

    spots: dict[tuple[int, int], Color] = {}
    for y in range(top, waist):
        _, front = edges(y)
        for x in range(front - 3, front + 1):
            spots[(x, y)] = light if y == top else shade if x == front else base
    back, front = edges(waist)
    for x in range(back if bow else 13, front + 1):
        spots[(x, waist)] = fold
    reach = max(edges(y)[1] for y in range(waist, top + 10))
    for y in range(waist + 1, top + length):
        row = y - waist
        for x in range(14, reach + 1 + (row > 4)):
            spots[(x, y)] = fold if y == top + length - 1 else light if x == 14 else shade if x > reach - 1 else base
    skirt = {spot: "b" for spot in spots if spot[1] > waist}
    for spot in figurantes.outline(skirt):
        if spot[1] > waist and spot not in spots:
            spots[spot] = dark
    for spot, color in spots.items():
        if spot not in arm:
            image.putpixel(spot, color)
    if not bow:
        return image
    for x, y in ((3, 0), (3, 1), (2, -1), (2, 2), (3, 3), (2, 4), (1, 3)):
        image.putpixel((back - x, waist + y), dark)
    for x, y in ((2, 0), (2, 1), (1, 1), (2, 3), (1, 2)):
        image.putpixel((back - x, waist + y), base)
    return image


def seller(name: str) -> tuple[Image.Image, int]:
    """Uma das vendedoras de perfil para a direita, e a linha da cintura para a respiração."""
    parts, base, _, _ = figurantes.load()
    _, colors, _, _ = figurantes.read(name)
    own, extra, _, _ = figurantes.read("vendedora_momo_lado")
    parts["tranca.lado"] = own["hair"] | own["braid"] | own["flower"]
    palette = base | extra | colors
    person = dict(item.split("=") for item in SELLERS[name].split())
    figure = figurantes.Figure(person, parts, palette)
    tone, short = [palette[key] for key in "aabc"], name == "vendedora_momo"
    image = side_apron(figure, tone, 31, 12 if short else 14, bow=not short)  # a trança da Momo cobre o laço
    if name == "vendedora_boa":
        for y in (HEADBAND, HEADBAND + 1):
            hair = [x for x in range(figurantes.WIDTH) if image.getpixel((x, y))[3]][1:-1]
            for x in hair:
                image.putpixel((x, y), palette["c" if x < hair[3] else "a" if x > hair[-3] else "b"])
    return image, figure.waist
