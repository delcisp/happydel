"""As cinco barracas de comida da Etapa 7. Sem texto, preço ou marca: cada uma se conhece pelo teto e pelo enfeite.

Cada barraca é (fundo, frente), como em barracas.py: quem vende fica entre as duas peças.
Medidas em px a partir do canto de baixo, à esquerda: x para a direita, y negativo para cima.
"""
from base import Peca, Tela, rgba
from barracas import CREME, TABUA, lampada
from casario import LUZ

LADO, ALTO = 8, 114  # folga dos lados e altura do quadro acima do chão
TAMPO = -26  # alto do balcão
VERDE = ("#1c5a3c", "#2f8a50", "#5fbd68")
VERMELHO = ("#7c2230", "#c23a3c", "#ee6350")
OURO = ("#a8662f", "#e09c34", "#ffd15c")
ROXO = ("#47296e", "#7446a4", "#a878d8")
ZINCO = ("#4a4c66", "#74788f", "#a3a8b8", "#d3d6da")
TIJOLO = ("#5a2838", "#8e4240", "#b8604a")
BRASA = ("#8c1f28", "#e8472c", "#ff9a3c", "#ffe08a")
FERRO = ("#1c1f38", "#363a52", "#5c607a")
ALUMINIO = ("#5c6078", "#9096a8", "#c4c8d0", "#f2f2ee")
CARNE = ("#5a2420", "#94402c", "#c8683c")
VAPOR = "#f0eef4"


class Quadro:
    """Desenho e brilho com a origem no pé da barraca."""

    def __init__(self, larg):
        self.larg = larg
        self.t, self.b = (Tela(larg + 2 * LADO, ALTO + 4) for _ in range(2))

    def r(self, x, y, w, h, c):
        self.t.r(LADO + x, ALTO + y, w, h, c)

    def luz(self, x, y, w, h, c):
        self.b.r(LADO + x, ALTO + y, w, h, c)

    def desenho(self, x, y, linhas, cores):
        self.t.desenho(LADO + x, ALTO + y, linhas, cores)

    def elipse(self, cx, cy, rx, ry, c):
        for y in range(-ry, ry + 1):
            for x in range(-rx, rx + 1):
                if (x / (rx + .3)) ** 2 + (y / (ry + .3)) ** 2 <= 1:
                    self.r(cx + x, cy + y, 1, 1, c)

    def fumaca(self, x, y, alto, forca=120):
        """Fio de vapor que ondula, alarga e some para cima. Só onde não tapa quem vende."""
        ondas = (0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, -1, -1, -1)
        for i in range(alto):
            meia = 1 + i // 9
            for dx in range(-meia, meia + 1):
                px, py = LADO + x + ondas[(i + x) % 14] + dx, ALTO + y - i
                if not (0 <= px < self.t.w and 0 <= py < self.t.h):
                    continue
                a = round(forca * (1 - i / alto) * (1 if abs(dx) < meia else .5))
                if (px + py) % 2 and i > alto * .6:  # some em xadrez, no estilo das poças de luz
                    continue
                novo, velho = rgba(VAPOR), self.t.px[px, py]
                fica = a + velho[3] * (255 - a) // 255
                cor = tuple((novo[k] * a + velho[k] * velho[3] * (255 - a) // 255) // max(1, fica) for k in range(3))
                self.t.px[px, py] = cor + (fica,)

    def lampadas(self, xs, y):
        """Fio de lâmpadas embaixo do babado."""
        for i, x in enumerate(xs):
            self.r(x - 3, y + i % 2, 9, 1, "#2b2038")
            lampada(self.b, LADO + x, ALTO + y + 1 + i % 2)

    def peca(self):
        meio = self.larg // 2
        return Peca(self.t.im, (LADO, ALTO), self.b.im, (meio, -4, meio + 6, 9))


def fundo(tabua=TABUA, prateleira=None, larg=64):
    """Parede de trás, com uma prateleira que aparece dos dois lados de quem vende."""
    q = Quadro(larg)
    q.r(2, -59, larg - 4, 34, tabua[1])
    for x in range(2, larg - 2, 6):
        q.r(x, -59, 1, 34, tabua[0])
    q.r(2, -59, larg - 4, 8, tabua[0])
    if prateleira:
        q.r(4, -38, larg - 8, 2, tabua[3])
        q.r(4, -36, larg - 8, 1, tabua[0])
        prateleira(q)
    return Peca(q.t.im, (LADO, ALTO - 16))  # no mapa ele fica 1 m mais para trás


def corpo(q, frente):
    """Postes, tampo e a frente do balcão."""
    for x in (1, q.larg - 5):
        q.r(x, -60, 4, 36, TABUA[2])
        q.r(x, -60, 1, 36, TABUA[4])
        q.r(x + 3, -60, 1, 36, TABUA[0])
    q.r(0, -22, q.larg, 22, TABUA[2])
    frente(q)
    q.r(0, -22, q.larg, 2, TABUA[0])
    q.r(0, -2, q.larg, 2, TABUA[0])
    q.r(-1, TAMPO, q.larg + 2, 4, TABUA[3])
    q.r(-1, TAMPO, q.larg + 2, 2, TABUA[4])
    q.r(-1, TAMPO + 4, q.larg + 2, 1, TABUA[1])


def tabuas(q, cores):
    for x in range(0, q.larg, 8):
        q.r(x, -20, 1, 18, TABUA[0])
        q.r(x + 1, -20, 1, 18, TABUA[3])
    q.r(0, -15, q.larg, 4, cores[1])
    q.r(0, -15, q.larg, 1, cores[2])
    q.r(0, -11, q.larg, 1, TABUA[0])


# --- Tetos -----------------------------------------------------------------------
def lona(q, topo, tons, faixas, babado, sai=2):
    """Toldo de listras que abre para baixo. `topo(u)` é a linha de cima, com u de -1 a 1."""
    x0, larg = -sai, q.larg + 2 * sai
    for x in range(larg):
        u = (2 * x + 1) / larg - 1
        n = x * faixas // larg
        cor = tons[n % len(tons)]
        ini = -82 + round(topo(u))
        for y in range(ini, -59):
            abre = round(5 * (y - ini) / 23) - 5 if abs(u) > .8 else 0
            if x < -abre or x >= larg + abre:
                continue
            q.r(x0 + x, y, 1, 1, cor[1] if y < ini + 3 or y > -62 else cor[2])
        pontas = babado(x, larg)
        q.r(x0 + x, -59, 1, 4 + pontas, cor[1])
        q.r(x0 + x, -59, 1, 1, cor[0])
        q.r(x0 + x, -56 + pontas, 1, 1, cor[0])


def redondo(passo):
    return lambda x, larg: (0, 1, 2, 2, 2, 2, 1, 0)[x % passo * 8 // passo]


def zigue(passo):
    return lambda x, larg: 3 - abs(x % passo - passo // 2)


def zinco(q):
    """Meia-água de zinco ondulado, mais alta do lado do vizinho, com a chaminé da churrasqueira."""
    q.r(50, -99, 7, 30, FERRO[1])
    q.r(51, -99, 2, 30, FERRO[2])
    q.r(48, -101, 11, 3, FERRO[2])
    q.r(48, -99, 11, 1, FERRO[0])
    for x in range(-4, 68):
        ini = -82 + (x + 4) // 9
        fim = -58 + (x + 4) // 18
        onda = (x + 4) % 6
        for y in range(ini, fim):
            c = ZINCO[(3, 2, 2, 1, 0, 1)[onda]]
            if y in (ini + 10, ini + 11) and onda != 4:
                c = ZINCO[1]  # emenda das folhas
            ferrugem = (x * 7 + y // 3 * 5) % 23 < 3 and y > fim - 9
            q.r(x, y, 1, 1, "#a8684e" if ferrugem and onda < 3 else c)
        q.r(x, fim, 1, 2, ZINCO[0])


# --- Tacacá ------------------------------------------------------------------------
def panela(q, x, larg, alto, caldo):
    y = TAMPO - alto
    q.r(x, y + 1, larg, alto - 1, ALUMINIO[2])
    q.r(x + 1, y + 2, 2, alto - 3, ALUMINIO[3])
    q.r(x + larg - 4, y + 2, 4, alto - 2, ALUMINIO[1])
    q.r(x + larg - 1, y + 2, 1, alto - 2, ALUMINIO[0])
    q.r(x - 1, y, larg + 2, 2, ALUMINIO[3])
    q.r(x + 1, y - 1, larg - 2, 2, caldo[0])
    q.r(x + 2, y - 1, larg - 5, 1, caldo[1])
    for a in (x - 2, x + larg):  # alças
        q.r(a, y + 4, 2, 3, ALUMINIO[0])


CUIA = {"e": "#2a1420", "m": "#4c2430", "c": "#7a3c3c", "t": "#f0b428", "T": "#ffdc66", "j": "#2f8a50", "J": "#7ccc68",
        "r": "#f07858", "R": "#ffb49a", "b": "#d8a060"}
CUIA_SERVIDA = ("...JJ.rr...", ".jJTjrRr.r.", "bTtjJTtrTtb", "emmccmmmmme", ".emcmmmmme.", "..emmmmme..", "....eee....")
CUIA_GRANDE = (
    ".......JJ....rrrr.......",
    "...JJ.JJjj..rRrrrr.rr...",
    "..JJjJJjj..rRr..rrr.r...",
    "..jJjTjJjTTrrTTTTrrTT...",
    "bbTTTTjjTTTTrrTTTTTTTbb.",
    "ebbttttttttttttttttbbbe.",
    ".emcbbbbbbbbbbbbbbbmme..",
    ".emccmmbmmbmmbmmbmmmme..",
    "..emccmmbmmbmmbmmmmme...",
    "...emmmmmmmmmmmmmmme....",
    ".....eemmmmmmmmmee......",
    "........eeeeeee.........",
)


def toalha(q):
    """Toalha de renda sobre a madeira."""
    tabuas(q, VERDE)
    for x in range(3, 61):
        desce = (5, 6, 7, 8, 7, 6)[x % 6]
        q.r(x, -21, 1, desce, CREME[2])
        q.r(x, -22 + desce, 1, 1, CREME[1])
        if x % 6 == 3:
            q.r(x, -17, 1, 2, VERDE[1])
        elif x % 6 in (2, 4):
            q.r(x, -18, 1, 1, VERDE[1])


def tacaca():
    def pilha(q):
        for x in (6, 49):
            for y in (-41, -44):
                q.r(x, y, 9, 1, CUIA["b"])
                q.r(x, y + 1, 9, 1, CUIA["m"])
                q.r(x + 1, y + 2, 7, 1, CUIA["e"])
    q = Quadro(64)
    corpo(q, toalha)
    panela(q, 2, 17, 13, ("#e09c1c", "#ffd84c"))
    panela(q, 45, 11, 9, ("#d8ccc4", "#fff8ea"))
    q.desenho(33, TAMPO - 6, CUIA_SERVIDA, CUIA)
    q.r(58, TAMPO - 5, 5, 5, VERDE[0])  # maço de jambu
    q.r(57, TAMPO - 8, 6, 5, VERDE[1])
    for x, y in ((57, -8), (60, -9), (62, -6), (59, -6)):
        q.r(x, TAMPO + y, 2, 1, "#8fdc78")
    q.r(60, TAMPO - 10, 1, 1, "#ffe066")
    lona(q, lambda u: 9 * u * u, (VERDE, CREME), 8, redondo(8))
    q.desenho(20, -95, CUIA_GRANDE, CUIA)
    q.t.contorna()
    q.lampadas(range(4, 60, 9), -55)
    q.fumaca(9, TAMPO - 15, 20, 170)
    q.fumaca(50, TAMPO - 11, 18, 150)
    q.fumaca(26, -97, 15, 130)
    q.fumaca(38, -97, 13, 110)
    return fundo(prateleira=pilha), q.peca()


# --- Churrasquinho -------------------------------------------------------------------
def espeto(q, x, y, larg):
    """Espeto deitado, com a carne e o cabo para fora."""
    q.r(x - 2, y + 1, larg + 5, 1, "#e8d0a0")
    for i in range(x, x + larg - 1, 4):
        q.r(i, y, 3, 3, CARNE[1])
        q.r(i, y, 3, 1, CARNE[2])
        q.r(i + 2, y + 2, 1, 1, CARNE[0])


def churrasqueira(q):
    """Frente de tijolo, com a boca da brasa."""
    q.r(0, -22, 64, 22, TIJOLO[1])
    for n, y in enumerate(range(-21, -1, 4)):
        q.r(0, y + 3, 64, 1, TIJOLO[0])
        for x in range(n % 2 * 4, 64, 8):
            q.r(x, y, 1, 4, TIJOLO[0])
            q.r(x + 1, y, min(6, 63 - x), 1, TIJOLO[2])
    q.r(22, -17, 20, 13, FERRO[0])
    for x in range(23, 41):
        alto = 3 + (x * 5) % 4
        q.luz(x, -4 - alto, 1, alto, BRASA[1])
        q.luz(x, -5, 1, 1, BRASA[0])
        if x % 3:
            q.luz(x, -4 - alto + 1, 1, 2, BRASA[2])
        if x % 5 == 1:
            q.luz(x, -6, 2, 1, BRASA[3])
    for x in (27, 32, 37):
        q.luz(x, -17, 1, 13, FERRO[1])


def tigela(q, x, larg, cores, monte, tom):
    y = TAMPO - 5
    q.r(x, y, larg, 2, cores[2])
    q.r(x + 1, y + 2, larg - 2, 3, cores[1])
    q.r(x + larg - 3, y + 2, 2, 3, cores[0])
    for i in range(monte):
        q.r(x + 1 + i, y - 1 - i, larg - 2 - 2 * i, 1, tom[i % 2])
    q.r(x + 3, y - 1, 1, 1, tom[2])
    q.r(x + larg - 4, y - 2, 1, 1, tom[2])


def churrasquinho():
    def pratos(q):
        for x in (7, 50):
            q.r(x, -41, 9, 3, CREME[1])
            q.r(x, -41, 9, 1, CREME[2])
        q.r(9, -46, 5, 5, VERMELHO[1])
        q.r(52, -46, 5, 5, OURO[1])
    q = Quadro(64)
    corpo(q, churrasqueira)
    # grelha com brasa
    q.r(1, TAMPO - 7, 25, 7, FERRO[1])
    q.r(1, TAMPO - 7, 25, 1, FERRO[2])
    q.r(3, TAMPO, 2, 3, FERRO[0])
    q.r(22, TAMPO, 2, 3, FERRO[0])
    for x in range(3, 24, 3):
        q.luz(x, TAMPO - 5, 2, 3, BRASA[1 + x % 2])
        q.luz(x, TAMPO - 4, 1, 1, BRASA[3])
    espeto(q, 3, TAMPO - 13, 20)
    espeto(q, 4, TAMPO - 9, 20)
    # espetos em pé, farofa e vatapá
    tigela(q, 41, 10, CREME, 3, ("#e8b84c", "#ffd878", "#a8662f"))
    tigela(q, 52, 10, (TIJOLO[0], TIJOLO[1], TIJOLO[2]), 2, ("#f08a30", "#ffb04c", "#f8e0b0"))
    zinco(q)
    # o espeto que serve de placa
    q.r(5, -88, 42, 2, "#e8d0a0")
    q.r(2, -89, 4, 4, TABUA[2])
    q.r(47, -87, 2, 1, "#e8d0a0")
    for i, x in enumerate(range(9, 44, 7)):
        tons = (CARNE, VERDE, CARNE, VERMELHO, CARNE)[i]
        q.r(x, -92, 7, 10, tons[1])
        q.r(x, -92, 7, 2, tons[2])
        q.r(x, -90, 2, 5, tons[2])
        q.r(x + 6, -91, 1, 9, tons[0])
        q.r(x, -83, 7, 1, tons[0])
    q.t.contorna()
    q.lampadas(range(31, 60, 9), -54)
    q.lampadas((4, 13, 22), -55)
    q.fumaca(8, TAMPO - 14, 22, 170)
    q.fumaca(17, TAMPO - 14, 17, 150)
    q.fumaca(53, -103, 11, 190)
    q.fumaca(55, -102, 11, 150)
    return fundo(prateleira=pratos), q.peca()


# --- Kikão -----------------------------------------------------------------------------
PAO = {"e": "#94502c", "m": "#d88c44", "c": "#f8c070", "s": "#8c2c24", "S": "#d04c34", "L": "#f08860", "y": "#ffe04c",
       "g": "#a8dc80", "p": "#fff0a0"}
KIKAO_GRANDE = (
    ".....ccccccccccccccccccccc......",
    "...ccccccccccccccccccccccccc....",
    "..cmmgmmpmmgmmmpmmgmmpmmgmmmc...",
    ".SSLLyyLLLLyyLLLLyyLLLLyyLLLSSS.",
    "SSLSySSySSySSySSySSySSySSySSSSSs",
    "SSSySSSSyySSSSyySSSSyySSSSyySSSs",
    ".sssssssssssssssssssssssssssss..",
    "ccccccccccccccccccccccccccccccm.",
    "ccmmcccccccmmcccccccmmccccccmmm.",
    ".mmmmmmmmmmmmmmmmmmmmmmmmmmmme..",
    "..mmmmmmmmmmmmmmmmmmmmmmmmmee...",
    "....eeeeeeeeeeeeeeeeeeeeee......",
)
BANANAS = ("...n.....", "..nnn....", ".YyYyY...", "YyYyYyY..", "Yy.Yy.Yy.", "Yy..Yy.Yy", ".Yy..Yy.Y")


def kikao():
    def paes(q):
        for x in (6, 14, 45, 53):
            q.r(x, -42, 7, 4, PAO["m"])
            q.r(x, -42, 7, 2, PAO["c"])
    q = Quadro(64)

    def frente(q):
        q.r(0, -22, 64, 22, OURO[1])
        q.r(0, -20, 64, 1, OURO[2])
        for x in range(64):  # losangos vermelhos
            meia = 5 - abs(x % 16 - 8)
            if meia > 0:
                q.r(x, -11 - meia, 1, 2 * meia, VERMELHO[1])
                q.r(x, -11 - meia, 1, 1, VERMELHO[2])
    corpo(q, frente)
    # chapa com salsichas
    q.r(1, TAMPO - 4, 23, 4, FERRO[1])
    q.r(0, TAMPO - 5, 25, 2, FERRO[2])
    for i, x in enumerate((2, 10, 18)):
        q.r(x, TAMPO - 8 + i % 2, 6, 3, PAO["S"])
        q.r(x + 1, TAMPO - 8 + i % 2, 3, 1, PAO["L"])
        q.r(x, TAMPO - 6 + i % 2, 6, 1, PAO["s"])
    # repolho, batata palha e banana
    for x, tons in ((40, ("#8cc86c", "#c8eca0", "#f0fadc")), (48, ("#e8b030", "#ffdc5c", "#fff2a8"))):
        q.r(x, TAMPO - 6, 7, 6, "#a8c8d8")
        q.r(x, TAMPO - 6, 1, 6, "#eefaf2")
        q.r(x + 1, TAMPO - 5, 5, 4, tons[0])
        for i in range(8):
            q.r(x + (i * 3) % 7, TAMPO - 6 - (i * 5) % 4, 2, 1, tons[1 + i % 2])
    q.desenho(55, TAMPO - 7, BANANAS, {"n": "#6a4a28", "y": "#d89c28", "Y": "#ffe04c"})
    lona(q, lambda u: 2 * (abs(u) > .9), (VERMELHO, OURO), 8, zigue(8))
    q.desenho(16, -95, KIKAO_GRANDE, PAO)
    q.t.contorna()
    q.lampadas(range(4, 60, 9), -55)
    q.fumaca(6, TAMPO - 9, 20, 150)
    q.fumaca(17, TAMPO - 9, 15, 130)
    return fundo(prateleira=paes), q.peca()


# --- Doce de cupuaçu -----------------------------------------------------------------------
CUPU = {"e": "#4a2a24", "m": "#7c4a30", "c": "#a87044", "l": "#d09c64", "w": "#fff6e0", "W": "#e8d4b0", "s": "#c89c78"}
CUPU_FRUTA = ("..mmmm...", ".mclcmm..", "mclccmmm.", "mccmmmmme", "emmmmmme.", ".eeeeee..")
CUPU_METADE = ("..mmmm..", ".mWwwWm.", "mWwsswWm", "mwsswwwm", "eWwwwsWe", ".eeeeee.")


def pote(q, x, y, doce, tampa):
    q.r(x, y - 8, 7, 8, "#b8d4dc")
    q.r(x + 1, y - 7, 5, 6, doce[0])
    q.r(x + 1, y - 7, 1, 6, doce[1])
    q.r(x, y - 10, 7, 2, tampa[1])
    q.r(x, y - 10, 7, 1, tampa[2])


def placa_de_cupuacu(q):
    """Um cupuaçu inteiro, comprido e de casca marrom, e a metade de outro com a polpa clara, em cima de uma tábua."""
    q.r(9, -87, 45, 2, TABUA[3])
    q.r(9, -86, 45, 1, TABUA[1])
    q.r(30, -86, 4, 5, TABUA[2])
    q.elipse(21, -92, 10, 5, CUPU["e"])
    q.elipse(21, -93, 10, 4, CUPU["m"])
    q.elipse(19, -94, 7, 2, CUPU["c"])
    q.r(14, -96, 7, 1, CUPU["l"])
    for x, y in ((13, -92), (17, -91), (22, -92), (26, -91), (24, -95), (29, -93)):
        q.r(x, y, 1, 1, CUPU["l"])
    q.r(9, -97, 3, 3, TABUA[1])
    q.r(10, -99, 6, 2, VERDE[1])
    q.r(11, -100, 5, 1, VERDE[2])
    q.elipse(42, -92, 9, 6, CUPU["e"])
    q.elipse(42, -92, 8, 5, CUPU["c"])
    q.elipse(42, -92, 7, 4, CUPU["w"])
    for x, y in ((37, -93), (41, -95), (41, -91), (45, -93), (46, -90)):  # caroços
        q.r(x, y, 3, 2, CUPU["s"])
        q.r(x, y, 2, 1, CUPU["W"])


def cupuacu():
    creme, castanha = ("#f4dca8", "#fff8e0"), ("#8c5030", "#c08050")

    def potes(q):
        for x, doce in ((5, creme), (13, castanha), (44, castanha), (52, creme)):
            pote(q, x, -38, doce, ROXO)
    q = Quadro(64)

    def frente(q):
        q.r(0, -22, 64, 22, CREME[1])
        for x in range(0, 64, 8):
            q.r(x, -20, 1, 18, CREME[0])
            q.r(x + 1, -20, 1, 18, CREME[2])
        for x in range(64):  # bandeirinhas de papel
            passo = x % 9
            alto = 7 - abs(passo - 4)
            if passo < 8:
                q.r(x, -21, 1, alto, (ROXO, OURO, VERDE)[x // 9 % 3][1 + (passo < 3)])
    corpo(q, frente)
    pote(q, 2, TAMPO, creme, ROXO)
    pote(q, 10, TAMPO, castanha, ROXO)
    # bandeja de docinhos embrulhados, com as pontas do papel torcidas
    q.r(41, TAMPO - 2, 13, 2, ALUMINIO[2])
    q.r(41, TAMPO - 2, 13, 1, ALUMINIO[3])
    for n, (x, y) in enumerate(((42, -5), (46, -5), (50, -5), (44, -8), (48, -8))):
        tons = (OURO, ROXO, VERMELHO, VERDE, OURO)[n]
        q.r(x, TAMPO + y, 3, 3, tons[1])
        q.r(x, TAMPO + y, 2, 1, "#fff6e0")
        q.r(x - 1, TAMPO + y, 1, 1, tons[2])
        q.r(x + 3, TAMPO + y + 2, 1, 1, tons[2])
    q.desenho(55, TAMPO - 6, CUPU_METADE, CUPU)
    q.desenho(18, TAMPO - 6, CUPU_FRUTA, CUPU)
    lona(q, lambda u: 15 * abs(u) ** .8 - 6, (ROXO, CREME), 8, redondo(17))
    placa_de_cupuacu(q)
    q.t.contorna()
    q.lampadas(range(4, 60, 9), -54)
    return fundo(prateleira=potes), q.peca()


# --- Pipoca ------------------------------------------------------------------------------------
def pipoca():
    """Carrinho de 3 m, com a vitrine acesa e duas rodas. Só a frente: não há parede atrás de quem vende."""
    q = Quadro(48)
    for x in (1, 44):
        q.r(x, -62, 3, 40, OURO[1])
        q.r(x, -62, 1, 40, OURO[2])
    # caixa vermelha com friso
    q.r(0, -24, 48, 17, VERMELHO[1])
    q.r(0, -24, 48, 2, VERMELHO[2])
    q.r(0, -9, 48, 2, VERMELHO[0])
    for x in (3, 27):
        q.r(x, -20, 18, 9, OURO[1])
        q.r(x + 1, -19, 16, 7, VERMELHO[2])
        q.r(x + 1, -13, 16, 1, VERMELHO[0])
    q.r(-1, TAMPO, 50, 3, OURO[2])
    q.r(-1, TAMPO + 2, 50, 1, OURO[0])
    q.r(48, -21, 6, 2, FERRO[2])  # puxador
    for cx in (9, 38):
        q.elipse(cx, -8, 7, 7, FERRO[0])
        q.elipse(cx, -8, 5, 5, OURO[1])
        q.elipse(cx, -8, 4, 4, FERRO[1])
        q.r(cx, -13, 1, 11, OURO[2])
        q.r(cx - 5, -8, 11, 1, OURO[2])
        for d in (-3, -2, 2, 3):
            q.r(cx + d, -8 + d, 1, 1, OURO[1])
            q.r(cx + d, -8 - d, 1, 1, OURO[1])
        q.r(cx - 1, -9, 3, 3, VERMELHO[2])
    # vitrine acesa, cheia de pipoca
    q.r(3, TAMPO - 25, 19, 25, OURO[0])
    q.luz(4, TAMPO - 24, 17, 23, "#ffd47c")
    q.luz(4, TAMPO - 24, 17, 3, LUZ[3])
    q.r(9, TAMPO - 24, 7, 4, ALUMINIO[1])
    q.luz(9, TAMPO - 23, 7, 4, ALUMINIO[1])
    q.luz(9, TAMPO - 23, 7, 1, ALUMINIO[3])
    for x in range(4, 21):
        alto = 12 - abs(x - 12) // 2 + (x * 3) % 2
        q.luz(x, TAMPO - 1 - alto, 1, alto, "#f4dca0")
    for i in range(46):
        x, y = 4 + (i * 7) % 16, (i * 5) % 12
        if y < 12 - abs(x - 12) // 2:
            q.luz(x, TAMPO - 2 - y, 2, 1, "#fffbea" if i % 4 else "#e8b04c")
    for x, y in ((7, -17), (17, -16), (12, -18), (19, -19)):
        q.luz(x, TAMPO + y, 2, 1, "#fffbea")
    q.luz(4, TAMPO - 24, 1, 23, "#fff6e0")
    # saquinhos listrados
    for x in (37, 42):
        for k in range(6):
            q.r(x + k - 1, TAMPO - 6, 1, 6, VERMELHO[1] if k % 2 else CREME[2])
        q.r(x - 1, TAMPO - 8, 6, 2, "#fff4d0")
        q.r(x, TAMPO - 9, 3, 1, "#fffbea")
        q.r(x + 3, TAMPO - 8, 1, 1, "#e8b04c")
    lona(q, lambda u: 6 * u * u, (VERMELHO, CREME), 10, redondo(5), 3)
    q.r(22, -87, 4, 5, OURO[1])
    q.elipse(24, -89, 3, 3, OURO[2])
    q.t.contorna()
    q.lampadas(range(27, 46, 9), -55)
    q.lampadas((3,), -55)
    q.luz(23, -91, 3, 4, LUZ[3])
    return None, q.peca()


FEIRA = {"barraca_tacaca": tacaca, "barraca_churrasquinho": churrasquinho, "barraca_kikao": kikao,
         "barraca_cupuacu": cupuacu, "barraca_pipoca": pipoca}
