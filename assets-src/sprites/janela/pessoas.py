"""Gente passeando e conversando no Largo. São figurantes, sem nome nem história."""
from math import cos, radians, sin

from PIL import Image, ImageDraw

from traco import BIG, canvas, curve, mix, outlined, strand

# pele, cabelo, corte, blusa, parte de baixo, roupa
LOOKS = [
    ("#8a5238", "#1d181f", "curto", "#c9524a", "#33426b", "calca"),
    ("#c98a62", "#5a3626", "longo", "#e0bb55", "#55779a", "saia"),
    ("#6d3f2c", "#17131a", "black", "#4a9882", "#3a3346", "calca"),
    ("#dba97f", "#8d5a34", "coque", "#c0688f", "#dfd3bd", "vestido"),
    ("#a5673f", "#1d181f", "longo", "#ece4d0", "#9c443c", "saia"),
    ("#c08058", "#85818c", "curto", "#5a7fba", "#4d423d", "bermuda"),
    ("#7b4831", "#17131a", "coque", "#dc8440", "#2f4f5e", "calca"),
    ("#e0b08a", "#2b2026", "curto", "#6a56a0", "#39415c", "calca"),
    ("#9a5e3e", "#3a2320", "black", "#e3dac6", "#55779a", "bermuda"),
    ("#b87750", "#1d181f", "longo", "#3b8799", "#3b8799", "vestido"),
]
WALK_FRAMES, TALK_FRAMES = 6, 2
COLUMNS = WALK_FRAMES + TALK_FRAMES


def person(look: tuple, column: int, height: float) -> Image.Image:
    """Colunas 0 a 5: andando para a direita; 6 e 7: parado, conversando. A imagem sai 4 vezes maior."""
    skin, hair, cut, shirt, lower, kind = look
    width = round(height * 0.7)
    image = canvas(width, round(height) + 3)
    draw = ImageDraw.Draw(image)
    unit = height / 100
    cx, ground = width / 2, height + 1
    walking = column < WALK_FRAMES
    phase = column / WALK_FRAMES * 360
    bob = 1.6 * abs(cos(radians(phase))) if walking else (0.8 if column == 7 else 0)

    def at(x, y) -> tuple:
        return (cx + x * unit) * BIG, (ground - y * unit) * BIG

    def limb(points: list, thick: float, color) -> None:
        path = [at(*p) for p in points]
        draw.line(path, color, max(1, round(thick * unit * BIG)), "curve")
        r = thick * unit * BIG / 2
        for x, y in (path[0], path[-1]):
            draw.ellipse((x - r, y - r, x + r, y + r), color)

    def blob(x, y, rx, ry, color) -> None:
        a, b = at(x - rx, y + ry), at(x + rx, y - ry)
        draw.ellipse((*a, *b), color)

    def shape(points: list, color) -> None:
        draw.polygon([at(*p) for p in curve(points)], color)

    skin_dark, shirt_dark, lower_dark = mix(skin, "#1c1838", 0.35), mix(shirt, "#1c1838", 0.35), mix(lower, "#1c1838", 0.35)
    skin_lit, shirt_lit = mix(skin, "#ffd9a0", 0.35), mix(shirt, "#ffe2b0", 0.4)
    hip, shoulder = 47 - bob, 79 - bob

    def leg(swing: float, near: bool) -> None:
        cloth = lower if near else lower_dark
        bare = skin if near else skin_dark
        angle = 25 * sin(radians(swing)) if walking else (4 if near else -4)
        bend = max(0, -cos(radians(swing))) * 26 if walking else 0
        side = 0 if walking else (4 if near else -4)
        kx, ky = side + 23 * sin(radians(angle)), hip - 23 * cos(radians(angle))
        fx, fy = kx + 22 * sin(radians(angle - bend)), ky - 22 * cos(radians(angle - bend))
        fy = max(fy, 2)
        if kind in ("saia", "vestido"):
            limb([(side, hip), (kx, ky), (fx, fy)], 6, bare)
        elif kind == "bermuda":
            limb([(kx, ky), (fx, fy)], 6, bare)
            limb([(side, hip), (kx, ky - 1)], 9.5, cloth)
        else:
            limb([(side, hip), (kx, ky), (fx, fy)], 8.5, cloth)
        toe = 6 if walking else (3 if near else -3)
        limb([(fx, fy - 0.5), (fx + toe, fy - 1)], 4.5, "#ddd3c8" if near else "#8d8793")

    def arm(swing: float, near: bool) -> None:
        color, sleeve = (skin, shirt) if near else (skin_dark, shirt_dark)
        if walking:
            angle = -24 * sin(radians(swing))
            ex, ey = 12 * sin(radians(angle)), shoulder - 3 - 15 * cos(radians(angle))
            limb([(0, shoulder - 3), (ex, ey), (ex + 5 + angle * 0.18, ey - 12)], 4.6, color)
            limb([(0, shoulder - 3), (ex * 0.6, shoulder - 11)], 6.4, sleeve)
            return
        side = 9 if near else -9
        if near:
            hand = (side + 10, shoulder - 6) if column == 6 else (side + 9, shoulder - 14)
            limb([(side, shoulder - 3), (side + 3, shoulder - 17), hand], 4.6, color)
        else:
            limb([(side, shoulder - 3), (side - 2, shoulder - 17), (side + 1, shoulder - 29)], 4.6, color)
        limb([(side, shoulder - 3), (side + (1.6 if near else -1), shoulder - 11)], 6.4, sleeve)

    if walking:
        arm(phase + 180, False)
        leg(phase + 180, False)
        leg(phase, True)
    else:
        arm(0, False)
        leg(0, False)
        leg(0, True)
    half = 7.5 if walking else 10
    if cut == "longo":
        shape([(-7, 97 - bob), (-11, 84 - bob), (-12, 66 - bob), (-4, 62 - bob), (4, 70 - bob), (3, 92 - bob)], hair)
    if kind in ("saia", "vestido"):
        hem = 27 if kind == "saia" else 24
        color = lower
        draw.polygon([at(*p) for p in ((-half + 1, hip + 8), (half - 1, hip + 8), (half + 5, hem), (-half - 5, hem))], color)
        draw.polygon([at(*p) for p in ((-half + 1, hip + 8), (-half + 4, hip + 8), (-half + 1, hem), (-half - 5, hem))], lower_dark)
    shape([(-half + 2, shoulder), (half - 2, shoulder), (half, shoulder - 8), (half - 2, hip + 9), (half - 1.5, hip - 1), (-half + 1.5, hip - 1), (-half + 2, hip + 9), (-half, shoulder - 8)], shirt)
    draw.polygon([at(*p) for p in ((-half + 1, shoulder - 5), (-half + 5, shoulder - 5), (-half + 5, hip), (-half + 2, hip))], shirt_dark)
    limb([(half - 2.5, shoulder - 5), (half - 3, hip + 10)], 2, shirt_lit)
    arm(phase, True)
    # Cabeça.
    y = 90 - bob
    limb([(0, shoulder - 1), (0.5, y - 5)], 5, skin_dark)
    if cut == "black":
        blob(-1, y + 2.5, 10.5, 10, hair)
    if cut == "coque":
        blob(-7 if walking else 0, y + 9, 4.2, 4.2, hair)
    face = 1.2 if walking else 0
    blob(face, y, 6.6, 7.8, skin)
    blob(face + 3, y - 0.5, 3, 5.5, skin_lit)
    shape([(-7, y - 4), (-8, y + 4), (-3, y + 9.6), (4, y + 9.4), (7.4, y + 4.6), (3, y + 4.2), (-1.5 if walking else 0, y + 5), (-3 if walking else -5.6, y - 4)], hair)
    if height > 24:
        if walking:
            limb([(5, y - 0.4), (5, y - 1.2)], 1.6, "#1d1420")
        else:
            for x in (-2.6, 2.9):
                limb([(x, y - 0.4), (x, y - 1.4)], 1.6, "#1d1420")
            limb([(-1.4, y - 4.4), (1.8, y - 4.4)], 1.4 if column == 6 else 2.6, "#7d2c30")
    if cut == "longo":
        strand(image, [(cx - 6 * unit, ground - (y + 4) * unit), (cx - 9 * unit, ground - (y - 12) * unit), (cx - 8 * unit, ground - (y - 26) * unit)], 3 * unit, mix(hair, "#8a7484", 0.4))
    return outlined(image, 0.75 if height > 24 else 0.5)


if __name__ == "__main__":
    from traco import finish

    sheet = Image.new("RGBA", (COLUMNS * 40, 10 * 50), "#4a5280")
    for row, look in enumerate(LOOKS):
        for column in range(COLUMNS):
            small = finish(person(look, column, 40))
            sheet.alpha_composite(small, (column * 40 + 6, row * 50 + 3))
    sheet.crop((0, 0, 320, 250)).resize((1600, 1250), 0).save("/tmp/w/p.png")
