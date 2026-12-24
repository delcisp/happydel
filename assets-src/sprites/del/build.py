"""Gera a folha da Del a partir das grades de texto desta pasta.

Uso, na raiz do projeto: python3 assets-src/sprites/del/build.py
Folha: quadros de 32x56. Linhas: frente, esquerda, direita, costas.
Colunas: 0 e 1 repouso; 2 a 5 caminhada (contato A, passagem, contato B, passagem).
"""
from pathlib import Path

from PIL import Image, ImageOps

SOURCE_DIR = Path(__file__).resolve().parent
OUTPUT = SOURCE_DIR.parents[2] / "public/assets/sprites/del/del-sheet.png"
WIDTH, HEIGHT = 32, 56
AXIS = 16  # coluna central dos pés

# Troca de cores para o braço e a perna do lado de longe.
FAR = dict(zip("jJnWwsSd", "JnNwGSdD"))


def load_idle() -> tuple[Image.Image, dict]:
    """Lê a frente aprovada e a paleta usada por todas as grades."""
    header, grid = (SOURCE_DIR / "del-front-idle.txt").read_text(encoding="utf-8").split("\ngrid\n")
    lines = [line for line in header.splitlines() if not line.startswith("#")]
    top = int(lines[0].split()[3])
    palette = {line[0]: (*bytes.fromhex(line.split()[1]), 255) for line in lines[1:]}
    return draw(grid.splitlines(), 0, top, palette), palette


def draw(rows: list[str], left: int, top: int, palette: dict) -> Image.Image:
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    for y, row in enumerate(rows, start=top):
        for x, key in enumerate(row, start=left):
            if key != ".":
                image.putpixel((x, y), palette[key])
    return image


def load_parts(name: str, palette: dict) -> dict[str, Image.Image]:
    """Cada parte começa com 'part nome x y' e segue com a grade."""
    parts, rows = {}, []
    for line in (SOURCE_DIR / name).read_text(encoding="utf-8").splitlines():
        if line.startswith("part "):
            _, key, left, top = line.split()
            rows = []
            parts[key] = (rows, int(left), int(top))
        elif line and not line.startswith("#"):
            rows.append(line)
    return {key: draw(*part, palette) for key, part in parts.items()}


def stack(*layers: Image.Image) -> Image.Image:
    """Empilha as camadas, da mais distante para a mais próxima."""
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    for layer in layers:
        image.alpha_composite(layer)
    return image


def shift(image: Image.Image, dx: int, dy: int) -> Image.Image:
    moved = Image.new("RGBA", image.size)
    moved.paste(image, (dx, dy))
    return moved


def mirror(image: Image.Image) -> Image.Image:
    """Espelha em volta do eixo dos pés."""
    return shift(ImageOps.mirror(image), 2 * AXIS + 1 - WIDTH, 0)


def move(image: Image.Image, box: tuple[int, int, int, int], dx: int, dy: int) -> Image.Image:
    """Desloca só uma área (x0, y0, x1, y1). A beirada que ficaria vazia é repetida."""
    piece = Image.new("RGBA", image.size)
    piece.paste(image.crop(box), box[:2])
    result = image.copy()
    x0, y0, x1, y1 = box
    keep = (x0 + (dx > 0), y0 + (dy > 0), x1 - (dx < 0), y1)
    result.paste((0, 0, 0, 0), keep)
    result.alpha_composite(shift(piece, dx, dy))
    return result


def breathe(image: Image.Image) -> Image.Image:
    """Repouso 1: cabeça e tronco descem 1 px; quadril, mãos e pés ficam parados."""
    return move(image, (0, 0, WIDTH, 35), 0, 1)


def front_row(idle: Image.Image, palette: dict) -> list[Image.Image]:
    legs = load_parts("del-front.txt", palette)
    body = idle.copy()
    body.paste((0, 0, 0, 0), (11, 38, 22, HEIGHT))
    body.paste((0, 0, 0, 0), (0, 44, WIDTH, HEIGHT))
    bag, hand = (0, 37, 11, 44), (22, 37, 27, 43)

    def step(bag_dy: int, hand_dy: int) -> Image.Image:
        return move(move(body, bag, 0, bag_dy), hand, 0, hand_dy)

    return [
        idle,
        breathe(idle),
        stack(legs["contact"], shift(step(-1, 1), 0, 1)),
        stack(legs["pass"], move(body, (0, 31, 6, 36), -1, 0)),
        stack(mirror(legs["contact"]), shift(step(1, -1), 0, 1)),
        stack(mirror(legs["pass"]), move(body, (26, 31, WIDTH, 35), 1, 0)),
    ]


def back_row(palette: dict) -> list[Image.Image]:
    part = load_parts("del-back.txt", palette)

    def pose(legs: Image.Image, left: int, right: int, sway: int, dy: int) -> Image.Image:
        hair = move(part["body"], (0, 30, WIDTH, HEIGHT), sway, 0)
        upper = stack(shift(part["hand_left"], 0, left), shift(part["hand_right"], 0, right), hair)
        return stack(legs, shift(upper, 0, dy))

    still = pose(part["legs"], 0, 0, 0, 0)
    return [
        still,
        breathe(still),
        pose(part["contact"], -1, 1, 0, 1),
        pose(part["pass"], 0, 0, 1, 0),
        pose(mirror(part["contact"]), 1, -1, 0, 1),
        pose(mirror(part["pass"]), 0, 0, -1, 0),
    ]


def side_row(name: str, flip: bool, palette: dict) -> list[Image.Image]:
    limbs = load_parts("del-side.txt", palette)
    far = load_parts("del-side.txt", {key: palette[FAR.get(key, key)] for key in palette if key != "."})
    if flip:
        limbs = {key: mirror(image) for key, image in limbs.items()}
        far = {key: mirror(image) for key, image in far.items()}
    part = load_parts(name, palette)
    back = 1 if flip else -1  # sentido das costas na imagem
    # Bolsa no contato com o braço para trás e na passagem. Para a esquerda, o braço a esconde (None).
    bag_swing = (None, 0) if flip else (2, 1)

    def pose(legs: list[Image.Image], arm: str, far_arm: str | None, bag_dx: int | None, sway: int, dy: int) -> Image.Image:
        hair_box = (16, 28, WIDTH, HEIGHT) if flip else (0, 28, 9, HEIGHT)
        body = move(part["body"], hair_box, sway * back, 0)
        upper = [far[far_arm]] if far_arm else []
        upper.append(body)
        if bag_dx is not None:
            upper.append(shift(part["bag"], bag_dx, 0))
        upper.append(limbs[arm])
        return stack(*legs, shift(stack(*upper), 0, dy))

    still = pose([part["legs"]], "arm_idle", None, 0, 0, 0)
    near_step = [
        pose([far["leg_back"], limbs["leg_front"]], "arm_back", "arm_front", bag_swing[0], 0, 1),
        pose([far["leg_swing"], limbs["leg_support"]], "arm_idle", None, bag_swing[1], 1, 0),
    ]
    far_step = [
        pose([far["leg_front"], limbs["leg_back"]], "arm_front", None, 0, 0, 1),
        pose([far["leg_support"], limbs["leg_swing"]], "arm_idle", None, bag_swing[1], 1, 0),
    ]
    # A perna A é sempre a direita da Del: a de perto só quando ela vai para a direita.
    walk = far_step + near_step if flip else near_step + far_step
    return [still, breathe(still), *walk]


def main() -> None:
    idle, palette = load_idle()
    rows = [
        front_row(idle, palette),
        side_row("del-left.txt", True, palette),
        side_row("del-right.txt", False, palette),
        back_row(palette),
    ]
    sheet = Image.new("RGBA", (WIDTH * 6, HEIGHT * 4))
    for y, row in enumerate(rows):
        for x, frame in enumerate(row):
            sheet.paste(frame, (x * WIDTH, y * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
