"""Gera a folha da banda Casa de Abelha: vocalista, baterista, guitarra e baixo.

Uso, na raiz do projeto: python3 assets-src/sprites/banda/build.py
Folha: quadros de 64x56, um músico por linha, na ordem de MUSICIANS; quatro quadros por compasso.
Os corpos são montados por figurantes/build.py; os instrumentos são desenhados aqui.
"""
import importlib.util
import math
from pathlib import Path

from PIL import Image, ImageDraw

SPRITES = Path(__file__).resolve().parents[1]
OUTPUT = SPRITES.parents[1] / "public/assets/sprites/banda/banda-sheet.png"
SPEC = importlib.util.spec_from_file_location("figurantes_build", SPRITES / "figurantes/build.py")
figurantes = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(figurantes)

WIDTH, HEIGHT, FRAMES = 64, 56, 4
AXIS = 32  # meio do quadro; o da figura é 16
LINE = "#1c1420"
METAL = ("#4d4a63", "#8b8aa6", "#d5d6e6")
GOLD = ("#9a6a1e", "#e0ab3c", "#ffe08a")

# Aparência aprovada pela Delciane em 24/12/2026: os quatro são negros, com um toque amarelo de abelha.
MUSICIANS = {
    "vocalista": "corpo=m desce=0 pele=negra cabelo=black:preto topo=camisa:amarelo estampa=flores:laranja"
                 " baixo=calca:preto calcado=tenis:branco danca=baixo",
    "baterista": "corpo=m desce=0 pele=retinta cabelo=bone:preto acessorio=amarelo topo=regata:cinza"
                 " baixo=calca:jeans calcado=tenis:cinza danca=baixo",
    "guitarra": "corpo=m desce=1 pele=escura cabelo=ondulado:castanho topo=camiseta:preto baixo=calca:jeans"
                " calcado=tenis:amarelo danca=baixo",
    "baixo": "corpo=m desce=0 largo=1 pele=escura cabelo=curto:preto topo=camiseta:branco estampa=listras:mostarda"
             " baixo=calca:marrom calcado=tenis:branco extra=barba danca=baixo",
}


def outlined(image: Image.Image) -> Image.Image:
    """Contorno de 1 pixel em volta do desenho."""
    result = Image.new("RGBA", image.size)
    shade = Image.new("RGBA", image.size, LINE)
    alpha = image.getchannel("A").point(lambda value: 255 if value else 0)
    for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        moved = Image.new("L", image.size)
        moved.paste(alpha, (x, y))
        result.paste(shade, (0, 0), moved)
    result.alpha_composite(image)
    return result


def layer() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    return image, ImageDraw.Draw(image)


def hex_of(tone: str) -> str:
    return f"#{tone}"


class Musician:
    def __init__(self, name: str) -> None:
        parts, base, tones, _ = figurantes.load()
        person = dict(item.split("=") for item in MUSICIANS[name].split())
        self.figure = figurantes.Figure(person, parts, figurantes.palette_of(person, base, tones))
        skin = tones[person["pele"]]
        self.dark, self.skin, self.light = (hex_of(skin[k]) for k in (1, 2, 3))
        self.sleeve = [hex_of(tone) for tone in tones[person["topo"].split(":")[1]]]
        self.bare = person["topo"].startswith("regata")

    def body(self, lean: int, arms: tuple[str, str]) -> Image.Image:
        """O corpo balança 1 px da cintura para cima, com os pés no lugar."""
        still = self.figure.upright("frente", arms)
        image = Image.new("RGBA", (WIDTH, HEIGHT))
        for y in range(HEIGHT):
            shift = lean if y < 42 else 0
            image.paste(still.crop((0, y, still.width, y + 1)), (AXIS - 16 + shift, y))
        return image

    def arm(self, points: list[tuple[int, int]], cloth: bool = True) -> Image.Image:
        """Braço em dois trechos, do ombro à mão; o primeiro leva a manga."""
        image, pen = layer()
        shoulder, elbow, hand = points
        upper = self.sleeve[2] if cloth and not self.bare else self.skin
        pen.line((elbow, hand), fill=self.skin, width=3)
        pen.line((shoulder, elbow), fill=upper, width=4)
        pen.line((elbow[0], elbow[1] - 1, hand[0], hand[1] - 1), fill=self.light)
        pen.rectangle((hand[0] - 1, hand[1] - 1, hand[0] + 1, hand[1] + 1), fill=self.light)
        pen.point((hand[0] + 1, hand[1] + 1), fill=self.dark)
        return outlined(image)

    def hand(self, image: Image.Image, x: int, y: int) -> None:
        pen = ImageDraw.Draw(image)
        pen.rectangle((x - 2, y - 2, x + 2, y + 2), fill=LINE)
        pen.rectangle((x - 1, y - 1, x + 1, y + 1), fill=self.light)
        pen.line((x - 1, y + 1, x + 1, y + 1), fill=self.dark)


def singer(frame: int) -> Image.Image:
    """Microfone na mão de um lado; o outro braço abre e fecha com a música."""
    who = Musician("vocalista")
    lean = (0, 1, 0, -1)[frame]
    image = who.body(lean, ("braco_dobrado", "braco_dobrado"))
    open_hand = ((48, 30), (50, 25), (49, 21), (50, 25))[frame]
    image.alpha_composite(who.arm([(38 + lean, 27), (43 + lean, 32), open_hand]))
    image.alpha_composite(who.arm([(26 + lean, 27), (22 + lean, 33), (27 + lean, 29)]))
    mic, pen = layer()
    pen.line((27 + lean, 28, 29 + lean, 26), fill=METAL[0], width=2)
    pen.ellipse((29 + lean, 23, 31 + lean, 25), fill=METAL[1])
    pen.point((29 + lean, 23), fill=METAL[2])
    image.alpha_composite(outlined(mic))
    who.hand(image, 26 + lean, 29)
    return image


def strings(name: str, frame: int) -> Image.Image:
    """Guitarra ou baixo atravessado no corpo; uma mão bate nas cordas e a outra anda no braço."""
    who = Musician(name)
    bass = name == "baixo"
    lean = (1, 0, -1, 0)[frame] * (-1 if bass else 1)
    image = who.body(lean, ("braco_dobrado", "braco_dobrado"))
    wood = ("#1f5f78", "#2f93ad", "#8fdbe2") if bass else ("#8a2a1c", "#d9502f", "#ffa45c")
    guitar, pen = layer()
    x, y = 28 + lean, 38
    reach = 26 if bass else 21
    tip = (x + reach, y - round(reach * .52))
    pen.line((x, y, *tip), fill="#4a2c22", width=3)
    pen.line((x, y - 1, tip[0], tip[1] - 1), fill="#9a6a45")
    for k in range(8, reach, 3):
        pen.point((x + k, y - round(k * .52)), fill="#e8d9a8")
    pen.rectangle((tip[0] - 1, tip[1] - 3, tip[0] + 3, tip[1]), fill=wood[0])
    pen.point([(tip[0], tip[1] - 3), (tip[0] + 2, tip[1] - 3)], fill=METAL[2])
    pen.ellipse((x - 8, y - 4, x + 1, y + 5), fill=wood[1])
    pen.ellipse((x - 2, y - 6, x + 6, y + 2), fill=wood[1])
    pen.polygon(((x + 3, y - 6), (x + 8, y - 8), (x + 6, y - 3)), fill=wood[1])
    pen.arc((x - 8, y - 4, x + 1, y + 5), 40, 150, fill=wood[0])
    pen.arc((x - 8, y - 4, x + 1, y + 5), 190, 280, fill=wood[2])
    pen.line((x - 3, y - 1, x + 3, y - 4), fill="#f3ead2", width=2)
    pen.line((x - 4, y + 1, x + 4, y - 3), fill=LINE)
    strap = ImageDraw.Draw(image)
    strap.line((x - 5, y - 4, 37 + lean, 26), fill=GOLD[1], width=2)
    image.alpha_composite(outlined(guitar))
    along = (.62, .72, .55, .72)[frame]
    fret = (x + round(reach * along), y - round(reach * along * .52))
    image.alpha_composite(who.arm([(38 + lean, 27), (41 + lean, 33), fret]))
    who.hand(image, *fret)
    strum = (0, 2, 0, -2)[frame] if not bass else (0, 1, 0, 1)[frame]
    image.alpha_composite(who.arm([(25 + lean, 27), (21 + lean, 33), (x - 1, y - 1 + strum)]))
    return image


def drummer(frame: int) -> Image.Image:
    """Sentado atrás da bateria: um braço no chimbal, o outro na caixa."""
    who = Musician("baterista")
    image = Image.new("RGBA", (WIDTH, HEIGHT))
    bob = (0, 1, 0, 1)[frame]
    still = who.figure.upright("frente", ("braco_dobrado", "braco_dobrado"))
    image.paste(still.crop((0, 0, still.width, 40)), (AXIS - 16, 4 + bob))
    kit, pen = layer()
    for x in (9, 55):  # pedestais dos pratos
        pen.line((x, 27, x, 54), fill=METAL[1])
        pen.line((x - 3, 54, x + 3, 54), fill=METAL[0])
    pen.line((15, 40, 15, 54), fill=METAL[1])
    for x0, y0, x1, y1 in ((20, 34, 31, 42), (33, 34, 44, 42), (44, 40, 56, 52), (10, 41, 21, 48)):
        pen.rectangle((x0, y0 + 2, x1, y1), fill="#c4367a")
        pen.line((x0, y1, x1, y1), fill=METAL[2])
        pen.line((x0 + 1, y0 + 3, x0 + 1, y1 - 1), fill="#f27fb2")
        pen.ellipse((x0, y0, x1, y0 + 4), fill="#f3ead2", outline=METAL[1])
    pen.ellipse((22, 38, 42, 55), fill="#c4367a")
    pen.ellipse((24, 40, 40, 54), fill="#f3ead2", outline=METAL[1])
    # favo no bumbo: a casa das abelhas
    for x, y in ((32, 44), (29, 49), (35, 49)):
        pen.polygon([(x + 2.6 * math.cos(math.radians(a)), y + 2.6 * math.sin(math.radians(a)))
                     for a in range(30, 390, 60)], fill=GOLD[1], outline=GOLD[0])
    hit_left, hit_right = frame % 2 == 0, frame in (1, 3)
    for x, tilt in ((9, 1 if hit_left else 0), (55, 1 if frame == 3 else 0)):
        pen.ellipse((x - 7, 25 + tilt, x + 7, 28 + tilt), fill=GOLD[1])
        pen.line((x - 4, 25 + tilt, x + 2, 25 + tilt), fill=GOLD[2])
    image.alpha_composite(outlined(kit))
    left = (19, 33 if hit_left else 28)
    right = (45, 35 if hit_right else 28)
    for shoulder, elbow, hand, stick in (
        ((25, 31 + bob), (20, 36), left, (left[0] - 8, left[1] - (7 if hit_left else 11))),
        ((39, 31 + bob), (44, 37), right, (right[0] + 6, right[1] + (4 if hit_right else -9))),
    ):
        wand, pen = layer()
        pen.line((*hand, *stick), fill="#f0d9a0")
        image.alpha_composite(outlined(wand))
        image.alpha_composite(who.arm([shoulder, elbow, hand]))
    return image


def main() -> None:
    draw = {
        "vocalista": singer,
        "baterista": drummer,
        "guitarra": lambda frame: strings("guitarra", frame),
        "baixo": lambda frame: strings("baixo", frame),
    }
    sheet = Image.new("RGBA", (WIDTH * FRAMES, HEIGHT * len(MUSICIANS)))
    for row, name in enumerate(MUSICIANS):
        for frame in range(FRAMES):
            sheet.paste(draw[name](frame), (frame * WIDTH, row * HEIGHT))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUTPUT)


if __name__ == "__main__":
    main()
