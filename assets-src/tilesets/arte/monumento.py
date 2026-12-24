"""Monumento do Largo: degraus redondos no chão e, em outra peça, bacia, pedestal e esculturas de bronze."""
import math

from base import Peca, Tela, rgba, sorte

CX = 72  # eixo, em px, dentro dos 144 px da área
CREME = ("#5c4f64", "#8d7c80", "#b7a49a", "#d6c5ae", "#f3e6c8")  # degraus e bacia
ROSADA = ("#5a4058", "#8f6a6c", "#bd9484", "#d8b49c", "#f4dabb")  # pedestal
MARMORE = ("#16382f", "#23594a", "#3a806a", "#66ab8b", "#b4dcb8")
BRONZE = ("#10131f", "#22303f", "#38505c", "#5e8288", "#a8cfca")
BRONZE_ACESO = ("#1f2a38", "#46605f", "#7a9a8c", "#b4cbaf", "#f2f3d4")  # estátua do alto, no foco do refletor
AGUA = ("#1a2f4c", "#27486a", "#3c6a8c", "#8fc4d4")
FRIO, QUENTE = "#9cc4e8", "#e8965a"  # brilhos do bronze: noite em cima, refletor embaixo


def meia(rx, ry, dy):
    """Meia largura da elipse na linha dy; negativo fora dela."""
    q = 1 - ((dy + .5) / ry) ** 2
    return round(rx * math.sqrt(q)) if q > 0 else -1


def tambor(t, cy, rx, ry, alto, perfil, topo, tons):
    """Cilindro de pedra: `perfil` dá o tom de cada linha da face, de cima para baixo."""
    for x in range(-rx, rx):
        s = (x + .5) / rx
        borda = ry * math.sqrt(1 - s * s)
        yf = cy + round(borda)
        for j in range(alto):
            tom = perfil[j] - (abs(s + .12) > .62) - (s > .88)
            t.p(CX + x, yf + j, tons[max(0, min(4, tom))])
        t.r(CX + x, cy - round(borda), 1, 2 * round(borda), topo)


def degraus():
    """Três degraus redondos de pedra clara, com um lance reto na frente. Ficam no chão, atrás da Del."""
    t = Tela(144, 144)
    piso = ("#ab9c97", "#b9a99f", "#c8b8a8")
    perfil = (4, 3, 2, 1, 0)
    for k in range(3):
        cy, rx, ry = 65 - 5 * k, 71 - 6 * k, 61 - 6 * k
        tambor(t, cy, rx, ry, 5, perfil, piso[k], CREME)
        for i in range(44):  # juntas entre as pedras
            a = math.tau * (i + k * .5) / 44
            for r in (1, 2, 3, 4):
                x, y = math.cos(a) * (rx - r), math.sin(a) * (ry - r)
                t.p(CX + round(x), cy + round(y), CREME[1])
            if math.sin(a) > .1:
                x, y = CX + round(math.cos(a) * rx), cy + round(math.sin(a) * ry)
                t.r(x, y + 1, 1, 4, CREME[0])
        for x in range(-rx, rx):  # quina gasta e clara no lado de trás
            if ((x + 90) // 5) % 4:
                t.p(CX + x, cy - round(ry * math.sqrt(1 - ((x + .5) / rx) ** 2)), CREME[3])
    for k in range(3):  # lance reto
        larg, y = 72 - 10 * k, 139 - 11 * k
        x = CX - larg // 2
        t.r(x, y - 30 + 6 * k, larg, 30 - 6 * k, piso[k])
        for j, tom in enumerate(perfil):
            t.r(x, y + j, larg, 1, CREME[tom])
        for i in range(1, 4):
            t.r(x + larg * i // 4 + k % 2 * 5, y + 1, 1, 4, CREME[0])
            t.r(x + larg * i // 4 + k % 2 * 5, y - 6, 1, 6, CREME[1])
        t.r(x, y - 10 + k, 1, 10 - k, CREME[3])
        t.r(x + larg - 1, y - 10 + k, 1, 14 - k, CREME[1])
    # sombra da bacia no degrau de cima
    s = Tela(144, 144)
    for dy in range(-46, 47):
        m = meia(57, 46, dy)
        if m > 0:
            for x in range(-m, m):
                s.px[CX + x, 57 + dy] = rgba("#2a1a45", 90)
    t.im.alpha_composite(s.im)
    t.contorna("#3a3450")
    return Peca(t.im, (0, 144))


class Escultura:
    """Bronze feito de volumes redondos: a luz sai da curvatura de cada um."""

    def __init__(self, t, b, tons=BRONZE):
        self.t, self.b, self.tons = t, b, tons

    def ponto(self, x, y, nx, ny, extra=0, beira=False):
        nz = math.sqrt(max(0, 1 - nx * nx - ny * ny))
        luz = -.52 * nx - .62 * ny + .58 * nz + extra
        tom = 0 if beira or luz < -.12 else 1 if luz < .3 else 2 if luz < .66 else 3 if luz < .93 else 4
        self.t.p(x, y, self.tons[tom])
        if not (0 <= x < self.b.w and 0 <= y < self.b.h):
            return
        self.b.px[x, y] = (0, 0, 0, 0)
        if tom == 4:
            self.b.px[x, y] = rgba(FRIO, 190)
        elif not beira and ny > .55 and nx > -.4:
            self.b.px[x, y] = rgba(QUENTE, 120)

    def membro(self, x0, y0, x1, y1, r0, r1=None, dobras=0):
        """Volume que vai de um ponto ao outro; `dobras` marca pregas de tecido no sentido do comprimento."""
        r1 = r0 if r1 is None else r1
        dx, dy = x1 - x0, y1 - y0
        c2 = dx * dx + dy * dy or 1
        rm = max(r0, r1) + 1
        for y in range(math.floor(min(y0, y1) - rm), math.ceil(max(y0, y1) + rm) + 1):
            for x in range(math.floor(min(x0, x1) - rm), math.ceil(max(x0, x1) + rm) + 1):
                u = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / c2))
                r = r0 + (r1 - r0) * u
                ex, ey = x - x0 - dx * u, y - y0 - dy * u
                dist = math.hypot(ex, ey)
                if dist > r + .35:
                    continue
                nx, ny = ex / (r + .4), ey / (r + .4)
                lado = (ex * dy - ey * dx) / math.sqrt(c2)
                prega = .5 * math.sin(lado * math.tau / 3.4 + u * 2) if dobras else 0
                self.ponto(x, y, nx, ny, prega, dist > r - .55 and (nx > .25 or ny > .45))

    def fita(self, pontos, dobras=1):
        """Volumes em sequência: (x, y, raio)."""
        for (xa, ya, ra), (xb, yb, rb) in zip(pontos, pontos[1:]):
            self.membro(xa, ya, xb, yb, ra, rb, dobras)


def grupo_do_alto(e):
    """Figura de pé, com o braço erguido e o manto ao vento, e outra sentada ao pé dela."""
    for x, y, r in ((58, 51, 4), (87, 51, 4), (65, 49, 6), (80, 49, 6), (72, 47, 7)):  # rochedo
        e.membro(x - 2, y, x + 2, y, r)
    e.fita([(78, 19, 3), (71, 13, 3.4), (63, 12, 3.6), (56, 16, 3.2), (52, 22, 2)])  # manto
    e.fita([(74, 24, 4), (66, 21, 3.6), (59, 24, 3), (55, 30, 1.6)])
    e.membro(76, 32, 81, 46, 4, 5, 1)  # perna de trás
    e.membro(74, 31, 70, 46, 5, 6.5, 1)
    e.membro(76, 19, 74, 30, 4.6, 4, 0)  # tronco
    e.membro(72, 29, 78, 31, 2.4, 2.4, 1)
    e.membro(72, 19, 64, 24, 2, 1.6)  # braço que segura o manto
    e.membro(79, 18, 85, 13, 2.2, 1.8)  # braço erguido
    e.membro(85, 13, 86, 5, 1.8, 1.5)
    e.membro(84, 3, 88, 2, 1.7, 1.4)
    e.membro(75, 11, 75, 11, 3.2)  # cabeça
    e.membro(72, 9, 73, 8, 2, 1.8)
    # figura sentada
    e.membro(88, 38, 87, 46, 3.4, 3.8, 0)
    e.membro(87, 46, 79, 45, 2.8, 2.4, 1)
    e.membro(79, 45, 78, 52, 2.2, 1.8, 1)
    e.membro(86, 38, 80, 42, 1.6, 1.3)
    e.membro(88, 33, 88, 33, 2.8)


def proa(e, lado):
    """Proa de barco que sai do pedestal, com a figura pequena em cima. lado: -1 esquerda, 1 direita."""
    def x(v):
        return CX + lado * v
    t = e.t
    e.membro(x(33), 116, x(34), 126, 3, 3.6, 1)  # figura
    e.membro(x(35), 118, x(41), 114, 1.6, 1.3)
    e.membro(x(32), 118, x(29), 123, 1.6, 1.4)
    e.membro(x(34), 111, x(34), 111, 2.8)
    # casco: fiadas de tábuas que sobem até a ponta
    for v in range(26, 54):
        q = (v - 26) / 27
        topo = round(127 - 9 * q ** 3)
        fundo = round(146 - 21 * q ** 2.6)
        for y in range(topo, fundo + 1):
            f = (y - topo) / max(1, fundo - topo)
            ny = f * 1.5 - .75
            fiada = (y - topo) % 5
            e.ponto(x(v), y, lado * (.15 + .6 * q), ny, -.35 if fiada == 4 else .16 if fiada == 0 else 0,
                    y >= fundo - 0)
        for y, c in ((topo - 1, BRONZE[4]), (topo, BRONZE[3]), (topo + 1, BRONZE[1])):
            t.p(x(v), y, c)
        if v % 2:
            e.b.px[x(v), topo - 1] = rgba(FRIO, 150)
    e.membro(x(52), 119, x(54), 113, 1.8, 1.3)  # voluta da proa
    e.membro(x(54), 112, x(51), 111, 1.4, 1.2)
    for k in range(3):  # escudo no costado
        e.membro(x(36 + 5 * k), 134 - k, x(36 + 5 * k), 134 - k, 1.6)


def bloco(t, x, y, w, h, c=ROSADA):
    """Face de pedra com quina clara à esquerda e sombra à direita."""
    t.r(x, y, w, h, c[2])
    t.r(x, y, 2, h, c[3])
    t.r(x + w - 3, y, 3, h, c[1])


def moldura(t, x, y, w, tons, c=ROSADA):
    """Linhas de cornija: cada par é (avanço, tom)."""
    for j, (sai, tom) in enumerate(tons):
        t.r(x - sai, y + j, w + 2 * sai, 1, c[tom])
        t.r(x + w + sai - 3, y + j, 3, 1, c[max(0, tom - 1)])


def almofada(t, x, y, w, h, c=ROSADA):
    t.r(x, y, w, h, c[1])
    t.r(x + 1, y + 1, w - 1, h - 1, c[4])
    t.r(x + 1, y + 1, w - 2, h - 2, c[3])


def guirlanda(t, x, y, w):
    """Festão de folhas preso nas pontas."""
    for i in range(w):
        q = (i + .5) / w * 2 - 1
        yy = y + round(4 * (1 - q * q))
        gorda = 2 if abs(q) > .7 else 3
        t.r(x + i, yy, 1, gorda, ROSADA[1 if i % 3 == 2 else 4])
        t.p(x + i, yy + gorda, ROSADA[0])


def brasao(t, e):
    """Escudo de bronze com coroa e ramos, sem letras."""
    for lado in (-1, 1):
        for k in range(6):
            e.membro(CX + lado * (7 + k % 2), 114 + 3 * k, CX + lado * (9 - k // 3), 113 + 3 * k, 1.4)
    t.r(CX - 6, 112, 12, 13, BRONZE[0])
    for y in range(8):
        m = 5 - (y > 3) - (y > 5) * 2
        t.r(CX - m, 118 + y + 4, 2 * m, 1, BRONZE[1])
    t.r(CX - 5, 113, 10, 11, BRONZE[2])
    t.r(CX - 5, 113, 10, 1, BRONZE[4])
    t.r(CX - 5, 113, 1, 11, BRONZE[3])
    t.r(CX - 1, 114, 2, 12, BRONZE[3])
    t.r(CX - 4, 118, 8, 1, BRONZE[3])
    e.membro(CX - 3, 110, CX + 3, 110, 1.7)
    t.r(CX - 4, 107, 1, 3, BRONZE[4])
    t.r(CX, 106, 1, 3, BRONZE[4])
    t.r(CX + 3, 107, 1, 3, BRONZE[4])


def coluna_verde(t, x, y, h):
    """Coluna de mármore verde com capitel e base claros."""
    for i, c in enumerate((1, 3, 4, 2, 1, 0)):
        t.r(x + i, y, 1, h, MARMORE[c])
    for j in range(3, h - 3, 5):  # veios
        t.p(x + 1 + int(sorte(x, j) * 4), y + j, MARMORE[3 if j % 2 else 0])
    for yy, a, b in ((y - 1, 4, 3), (y + h - 3, 4, 2)):
        t.r(x - 1, yy, 8, 2, ROSADA[a])
        t.r(x - 1, yy + 2, 8, 1, ROSADA[b - 1])


def monumento():
    """Bacia, pedestal com proas, corpo com colunas e grupo de bronze. O pé da imagem é a frente da bacia."""
    t, b = Tela(144, 176), Tela(144, 176)
    e = Escultura(t, b)
    # bacia redonda com moldura
    cy, rx, ry = 111, 55, 43
    tambor(t, cy, rx, ry, 21, (4, 4, 3, 3, 1, 0, 2, 2, 2, 3, 3, 3, 2, 2, 1, 4, 3, 3, 2, 1, 0), CREME[3], CREME)
    for x in range(-rx, rx):
        t.p(CX + x, cy - round(ry * math.sqrt(1 - ((x + .5) / rx) ** 2)), CREME[4])
    for dy in range(-ry, ry):
        m = meia(rx - 7, ry - 6, dy)
        if m > 0:
            for x in range(-m, m):
                fundo = meia(rx - 7, ry - 6, dy - 6)
                parede = fundo < 0 or not -fundo <= x < fundo  # borda de dentro, do lado de trás
                v = sorte((x + dy % 2 * 3) // 6, dy, 5)
                t.p(CX + x, cy + dy, CREME[1] if parede and dy < 0 else AGUA[3 if v > .965 else 2 if v > .84 else 0
                                                                            if v < .3 else 1])
            t.p(CX - m - 1, cy + dy, CREME[1])
            t.p(CX + m, cy + dy, CREME[2])
    for x in (-34, -18, 11, 27):  # pilaretes da bacia
        y = cy + round(ry * math.sqrt(1 - ((x + 3.5) / rx) ** 2))
        for j, tom in enumerate((4, 4, 3, 3, 1, 0, 3, 3, 3, 3, 3, 3, 3, 3, 1, 4, 3, 3, 2, 1, 0)):
            t.r(CX + x, y + 1 + j, 7, 1, CREME[tom])
            t.p(CX + x + 6, y + 1 + j, CREME[max(0, tom - 2)])
            t.p(CX + x - 1, y + 1 + j, CREME[0])
    # pedestal quadrado
    x, w = 41, 62
    t.r(x - 4, 146, w + 8, 3, AGUA[0])
    bloco(t, x, 104, w, 42)
    moldura(t, x, 139, w, ((0, 4), (1, 3), (2, 3), (2, 1), (3, 4), (3, 2), (3, 1), (3, 0)))
    moldura(t, x, 97, w, ((4, 4), (4, 4), (4, 3), (3, 2), (2, 1), (1, 3), (1, 2), (0, 0), (0, 1)))
    for xx in (x + 4, x + w - 18):
        almofada(t, xx, 110, 14, 26)
        guirlanda(t, xx + 1, 113, 12)
    brasao(t, e)
    guirlanda(t, CX - 11, 129, 22)
    # segundo corpo, com colunas nos cantos
    x, w = 51, 42
    moldura(t, x, 90, w, ((1, 4), (1, 3), (2, 2), (2, 1), (4, 4), (4, 3), (4, 1)))
    bloco(t, x + 2, 60, w - 4, 30)
    t.r(x + 2, 60, w - 4, 3, ROSADA[0])
    for xx in (x, x + 7, x + w - 13, x + w - 6):
        coluna_verde(t, xx, 61, 30)
    almofada(t, CX - 6, 66, 12, 20, ROSADA)
    for y in range(69, 84, 3):  # placa gasta: só riscos
        t.r(CX - 4, y, 8 - (y // 3) % 2, 1, ROSADA[1])
    moldura(t, x, 52, w, ((4, 4), (5, 4), (5, 3), (4, 2), (3, 1), (1, 3), (1, 2), (0, 1), (0, 0)))
    moldura(t, x + 5, 47, w - 10, ((0, 4), (0, 3), (1, 2), (2, 4), (2, 1)))
    for lado in (-1, 1):  # ornatos de bronze entre os dois corpos
        for k in range(3):
            e.membro(CX + lado * (24 + 4 * k), 95 - (k == 1), CX + lado * (24 + 4 * k), 95, 2.4)
    e.membro(CX - 5, 94, CX + 5, 94, 2.6)
    for lado in (-1, 1):
        proa(e, lado)
    grupo_do_alto(Escultura(t, b, BRONZE_ACESO))
    t.contorna("#1b1830")
    return Peca(t.im, (0, 176), b.im)
