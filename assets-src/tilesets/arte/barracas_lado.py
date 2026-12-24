"""As sete barracas do mapa, vistas de lado, com a frente virada para o Largo. Sem texto, preço ou marca.

Cada barraca é (fundo, frente): quem vende fica entre as duas peças. Todas ocupam 48 x 48 px no chão.
Medidas em px a partir do canto de baixo, à esquerda da área: x para a direita, y negativo para cima.
A geometria é pensada para a barraca que olha para a direita, e `Quadro.m` a espelha nas que olham para a
esquerda. Luz, sombra e produtos são desenhados sem espelhar.
"""
from barracas import AMARELO, CREME, ROSA, TABUA, copo, garrafa, lampada, limoes
from base import CONTORNO, Peca, Tela, rgba
from casario import LUZ

LADO, ALTO = 12, 126  # folga dos lados e altura do quadro acima do chão
AREA = 48
PAINEL = -23  # alto do painel do lado
TAMPO = -26  # alto do balcão
BALCAO, LARG = 32, 17  # começo e largura do tampo
BEIRA = -65  # beira do teto no fundo da barraca; a frente é mais baixa
SAI = 4  # quanto o teto passa da área, de cada lado
FUNDURA = 46  # quanto o teto sobe na tela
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
FIO = "#2b2038"


class Quadro:
    """Desenho e brilho com a origem no canto de baixo, à esquerda. `olha` é "direita" ou "esquerda"."""

    def __init__(self, olha):
        self.direita = olha == "direita"
        self.t, self.b = (Tela(AREA + 2 * LADO, ALTO + 4) for _ in range(2))

    def m(self, x, larg=1):
        """Lado esquerdo, na tela, da faixa que começa em `x` na barraca que olha para a direita."""
        return x if self.direita else AREA - x - larg

    def r(self, x, y, w, h, c):
        self.t.r(LADO + x, ALTO + y, w, h, c)

    def luz(self, x, y, w, h, c):
        self.b.r(LADO + x, ALTO + y, w, h, c)

    def teto(self, x, y, w, h, c):
        """Como `r`, mas em lugar da barraca que olha para a direita, e tapando o que brilha embaixo."""
        x = self.m(x, w)
        self.r(x, y, w, h, c)
        self.b.im.paste((0, 0, 0, 0), (LADO + x, ALTO + y, LADO + x + w, ALTO + y + h))

    def desenho(self, x, y, linhas, cores):
        self.t.desenho(LADO + x, ALTO + y, linhas, cores)

    def pronto(self, faz, x, y, *cor):
        """Produto de barracas.py, que desenha direto na tela."""
        faz(self.t, LADO + x, ALTO + y, *cor)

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

    def lampadas(self, frente, beira=lambda x: 0):
        """Uma lâmpada nas costas, longe do rosto de quem vende, e o fio na beira da frente."""
        y = round(BEIRA + beira(2)) + 7
        self.r(self.m(0, 6), y - 1, 6, 1, FIO)
        lampada(self.b, LADO + self.m(2, 2), ALTO + y)
        x = AREA + SAI + 2
        for y in range(frente, frente - 40, -12):
            self.r(self.m(x, 2), y - 1, 2, 1, FIO)
            lampada(self.b, LADO + self.m(x, 2), ALTO + y)

    def enfeite(self, faz):
        """Peça que fica em cima do teto, com contorno próprio para se destacar da lona."""
        solto = Quadro("direita" if self.direita else "esquerda")
        faz(solto)
        solto.t.contorna()
        self.t.im.alpha_composite(solto.t.im)

    def peca(self):
        return Peca(self.t.im, (LADO, ALTO), self.b.im, (AREA // 2, -20, 31, 25))


def fundo(q, tons=TABUA):
    """O que se vê dentro da barraca: o piso de tábuas e a parede do outro lado, na sombra."""
    f = Quadro("direita" if q.direita else "esquerda")
    f.r(2, -66, AREA - 4, 24, tons[0])
    for x in range(2, AREA - 2, 6):
        f.r(x, -66, 1, 23, CONTORNO)
    f.r(2, -43, AREA - 4, 1, CONTORNO)
    f.r(2, -42, AREA - 4, 36, tons[1])
    for y in range(-38, -6, 5):
        f.r(2, y, AREA - 4, 1, tons[0])
    return Peca(f.t.im, (LADO, ALTO - 16))  # no mapa ele fica 1 m mais para trás


def corpo(q, lado, tampo=(TABUA[4], TABUA[3], TABUA[1]), poste=(TABUA[4], TABUA[2], TABUA[0])):
    """Costas fechadas, painel do lado, e o balcão que corre para dentro da tela no lado do Largo."""
    x = q.m(0, 4)
    q.r(x, BEIRA, 4, -BEIRA, poste[1])
    q.r(x, BEIRA, 1, -BEIRA, poste[0])
    q.r(x + 3, BEIRA, 1, -BEIRA, poste[2])
    q.r(0, PAINEL, AREA, -PAINEL, TABUA[2])
    lado(q)
    q.r(0, PAINEL, AREA, 1, poste[0])
    q.r(0, PAINEL + 1, AREA, 1, TABUA[0])
    q.r(0, -2, AREA, 2, TABUA[0])
    # tampo visto de cima, com a beira do Largo mais clara
    x = q.m(BALCAO, LARG)
    q.r(x, -72, LARG, 72 + TAMPO, tampo[1])
    for y in range(-70, TAMPO, 6):
        q.r(x, y, LARG, 1, tampo[2])
    q.r(q.m(BALCAO), -72, 1, 72 + TAMPO, tampo[2])
    q.r(q.m(BALCAO + LARG - 2, 2), -72, 2, 72 + TAMPO, tampo[0])
    q.r(x, TAMPO, LARG, 3, tampo[0])
    q.r(x, TAMPO + 3, LARG, 1, tampo[2])
    q.r(q.m(BALCAO), TAMPO + 4, 1, -TAMPO - 6, TABUA[0])


def poste_da_frente(q, tons=(TABUA[4], TABUA[2], TABUA[0])):
    """Vem depois dos produtos: fica no canto de baixo do balcão."""
    x = q.m(46, 3)
    q.r(x, BEIRA, 3, TAMPO - BEIRA + 1, tons[1])
    q.r(x, BEIRA, 1, TAMPO - BEIRA + 1, tons[0])
    q.r(x + 2, BEIRA, 1, TAMPO - BEIRA + 1, tons[2])


def tabuas(q, cores):
    for x in range(0, AREA, 8):
        q.r(x, -21, 1, 19, TABUA[0])
        q.r(x + 1, -21, 1, 19, TABUA[3])
    q.r(0, -15, AREA, 4, cores[1])
    q.r(0, -15, AREA, 1, cores[2])
    q.r(0, -11, AREA, 1, TABUA[0])


# --- Tetos -----------------------------------------------------------------------
def meia_agua(x):
    """Quanto o teto desce das costas até a frente: quase reto e, na ponta, o toldo cai para o Largo."""
    return 5 * max(0, x) / AREA + max(0, x - 40) * .55


def abaulado(x):
    return 8 * ((x - 16) / 36) ** 2


def tenda(x):
    return 13 * abs(x - 17) / 35 - 3


def lona(q, cai, tons, faixas, babado):
    """Lona de listras que descem para o Largo, com babado do lado e na beira da frente."""
    fim = AREA + SAI
    for x in range(-SAI, fim):
        base = round(BEIRA + cai(x))
        alto = FUNDURA - (abs(x - 24) > 26) * 2
        ponta = x >= fim - 9  # a aba, mais inclinada, pega menos luz
        for i in range(alto):
            cor = tons[i * faixas // FUNDURA % len(tons)]
            escuro = i >= alto - 2 or ponta and (x == fim - 9 or i % 2 == 0 and x == fim - 8)
            q.teto(x, base - 1 - i, 1, 1, cor[1] if escuro else cor[2])
        cor = tons[(x + SAI) * 8 // (AREA + 2 * SAI) % len(tons)]
        pontas = babado(x + SAI)
        q.teto(x, base, 1, 4 + pontas, cor[1])
        q.teto(x, base, 1, 1, cor[0])
        q.teto(x, base + 3 + pontas, 1, 1, cor[0])
    base = round(BEIRA + cai(fim - 1)) + 1
    passo = FUNDURA / faixas
    for i in range(FUNDURA - 2):  # babado da frente: cada listra termina em uma ponta
        cor = tons[i * faixas // FUNDURA % len(tons)]
        meio = 1 - abs((i % passo) / passo * 2 - 1)
        larg = 2 + round(2 * meio)
        q.teto(fim, base - i, larg, 1, cor[1])
        q.teto(fim + larg - 1, base - i, 1, 1, cor[0])
        q.teto(fim, base - i, 1, 1, cor[0])


def redondo(passo):
    return lambda x: (0, 1, 2, 2, 2, 2, 1, 0)[x % passo * 8 // passo]


def zigue(passo):
    return lambda x: 3 - abs(x % passo - passo // 2)


def zinco(q):
    """Folhas de zinco ondulado que descem para o Largo, com a chaminé da churrasqueira nas costas."""
    for x in range(-SAI, AREA + SAI + 3):
        base = round(BEIRA + 11 * (x + SAI) / 56)
        for i in range(FUNDURA):
            c = ZINCO[(1, 0, 1, 2, 2, 3)[i % 6]]
            if x in (16, 17, 36, 37) and i % 6 != 1:
                c = ZINCO[1]  # emenda das folhas
            if (x // 3 * 5 + i * 7) % 23 < 3 and x > 40 and i % 6 > 2:
                c = "#a8684e"
            q.teto(x, base - 1 - i, 1, 1, c)
        q.teto(x, base, 1, 3, ZINCO[1])
        q.teto(x, base + 2, 1, 1, ZINCO[0])
    x = q.m(1, 7)
    q.r(x, -111, 7, 21, FERRO[1])
    q.r(x + 1, -111, 2, 21, FERRO[2])
    q.r(x - 1, -91, 9, 2, FERRO[0])
    q.r(x - 2, -113, 11, 3, FERRO[2])
    q.r(x - 2, -111, 11, 1, FERRO[0])


# --- Caipirinhas -------------------------------------------------------------------
def caipirinha(cores, garrafas, copos):
    q = Quadro("direita")
    corpo(q, lambda q: tabuas(q, cores))
    for x, cor in zip((33, 38, 42), garrafas):
        q.pronto(garrafa, x, -57, cor)
    q.pronto(limoes, 34, -44)
    for x, cor in zip((34, 40), copos):
        q.pronto(copo, x, -33, cor)
    poste_da_frente(q)
    lona(q, meia_agua, (cores, CREME), 8, redondo(7))
    q.t.contorna()
    q.lampadas(-58, meia_agua)
    return fundo(q), q.peca()


def boa():
    return caipirinha(AMARELO, "vca", "va")


def momo():
    return caipirinha(ROSA, "rcr", "rv")


# --- Tacacá ------------------------------------------------------------------------
def panela(q, x, pe, larg, alto, caldo):
    y = pe - alto
    q.r(x, y + 1, larg, alto - 1, ALUMINIO[2])
    q.r(x + 1, y + 2, 2, alto - 3, ALUMINIO[3])
    q.r(x + larg - 3, y + 2, 3, alto - 2, ALUMINIO[1])
    q.r(x + larg - 1, y + 2, 1, alto - 2, ALUMINIO[0])
    q.r(x, pe - 1, larg, 1, ALUMINIO[0])
    q.r(x - 1, y, larg + 2, 2, ALUMINIO[3])
    q.r(x + 1, y - 1, larg - 2, 2, caldo[0])
    q.r(x + 2, y - 1, larg - 5, 1, caldo[1])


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
    for x in range(1, AREA - 1):
        desce = (5, 6, 7, 8, 7, 6)[x % 6]
        q.r(x, -22, 1, desce, CREME[2])
        q.r(x, -23 + desce, 1, 1, CREME[1])
        if x % 6 == 3:
            q.r(x, -18, 1, 2, VERDE[1])
        elif x % 6 in (2, 4):
            q.r(x, -19, 1, 1, VERDE[1])


def tacaca():
    q = Quadro("esquerda")
    corpo(q, toalha)
    panela(q, 2, -42, 13, 12, ("#e09c1c", "#ffd84c"))
    panela(q, 6, -33, 9, 8, ("#d8ccc4", "#fff8ea"))
    for x, y, w, h, c in ((0, -39, 5, 6, VERDE[0]), (0, -41, 5, 4, VERDE[1])):  # maço de jambu
        q.r(x, y, w, h, c)
    for x, y in ((0, -41), (3, -42), (2, -39)):
        q.r(x, y, 2, 1, "#8fdc78")
    q.desenho(3, -33, CUIA_SERVIDA, CUIA)
    poste_da_frente(q)
    lona(q, abaulado, (VERDE, CREME), 8, redondo(8))
    q.enfeite(lambda q: q.desenho(3, -106, CUIA_GRANDE, CUIA))
    q.t.contorna()
    q.lampadas(-56, abaulado)
    q.fumaca(9, -107, 14, 130)
    q.fumaca(20, -107, 12, 110)
    return fundo(q), q.peca()


# --- Churrasquinho -------------------------------------------------------------------
def espeto(q, x, y, larg):
    """Espeto deitado, com a carne e o cabo para fora, do lado de quem vende."""
    q.r(x - 3, y + 1, larg + 4, 1, "#e8d0a0")
    for i in range(x, x + larg - 1, 4):
        q.r(i, y, 3, 3, CARNE[1])
        q.r(i, y, 3, 1, CARNE[2])
        q.r(i + 2, y + 2, 1, 1, CARNE[0])


def tijolos(q):
    """Lado de tijolo, com a boca da brasa embaixo da grelha."""
    q.r(0, -22, AREA, 22, TIJOLO[1])
    for n, y in enumerate(range(-21, -1, 4)):
        q.r(0, y + 3, AREA, 1, TIJOLO[0])
        for x in range(n % 2 * 4, AREA, 8):
            q.r(x, y, 1, 4, TIJOLO[0])
            q.r(x + 1, y, min(6, AREA - 1 - x), 1, TIJOLO[2])
    q.r(17, -17, 26, 13, FERRO[0])
    for x in range(18, 42):
        alto = 3 + (x * 5) % 4
        q.luz(x, -4 - alto, 1, alto, BRASA[1])
        q.luz(x, -5, 1, 1, BRASA[0])
        if x % 3:
            q.luz(x, -4 - alto + 1, 1, 2, BRASA[2])
        if x % 5 == 1:
            q.luz(x, -6, 2, 1, BRASA[3])
    for x in (22, 27, 32, 37):
        q.luz(x, -17, 1, 13, FERRO[1])


def tigela(q, x, pe, larg, cores, monte, tom):
    y = pe - 5
    q.r(x, y, larg, 2, cores[2])
    q.r(x + 1, y + 2, larg - 2, 3, cores[1])
    q.r(x + larg - 3, y + 2, 2, 3, cores[0])
    for i in range(monte):
        q.r(x + 1 + i, y - 1 - i, larg - 2 - 2 * i, 1, tom[i % 2])
    q.r(x + 2, y - 1, 1, 1, tom[2])
    q.r(x + larg - 3, y - 2, 1, 1, tom[2])


def placa_de_espeto(q):
    q.r(13, -93, 38, 2, "#e8d0a0")
    q.r(11, -94, 4, 4, TABUA[2])
    q.r(51, -92, 2, 1, "#e8d0a0")
    for i, x in enumerate(range(17, 47, 6)):
        tons = (CARNE, VERDE, CARNE, VERMELHO, CARNE)[i]
        q.r(x, -97, 6, 10, tons[1])
        q.r(x, -97, 6, 2, tons[2])
        q.r(x, -95, 2, 5, tons[2])
        q.r(x + 5, -96, 1, 9, tons[0])
        q.r(x, -88, 6, 1, tons[0])


def churrasquinho():
    q = Quadro("direita")
    corpo(q, tijolos)
    q.r(32, -62, 16, 26, FERRO[1])  # grelha com brasa, vista de cima
    q.r(32, -37, 16, 2, FERRO[2])
    q.r(32, -62, 1, 26, FERRO[2])
    for y in range(-60, -37, 2):
        for x in range(34, 47, 2):
            q.luz(x, y, 1, 1, BRASA[1 + (x + y // 2) % 3])
    for y in (-53, -49, -45, -41):
        for x in range(LADO + 30, LADO + 48):  # o espeto fica por cima da brasa
            for yy in range(ALTO + y, ALTO + y + 3):
                q.b.px[x, yy] = (0, 0, 0, 0)
        espeto(q, 34, y, 13)
    tigela(q, 32, -28, 8, CREME, 3, ("#e8b84c", "#ffd878", "#a8662f"))  # farofa e vatapá
    tigela(q, 40, -28, 7, TIJOLO, 2, ("#f08a30", "#ffb04c", "#f8e0b0"))
    poste_da_frente(q)
    zinco(q)
    q.enfeite(placa_de_espeto)
    q.t.contorna()
    q.lampadas(-55, lambda x: 11 * (x + SAI) / 56 - 1)
    q.fumaca(4, -114, 9, 200)
    return fundo(q), q.peca()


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


def losangos(q):
    q.r(0, -22, AREA, 22, OURO[1])
    q.r(0, -21, AREA, 1, OURO[2])
    for x in range(AREA):
        meia = 5 - abs(x % 16 - 8)
        if meia > 0:
            q.r(x, -11 - meia, 1, 2 * meia, VERMELHO[1])
            q.r(x, -11 - meia, 1, 1, VERMELHO[2])


def kikao():
    q = Quadro("direita")
    corpo(q, losangos)
    q.r(32, -62, 15, 21, FERRO[1])  # chapa com salsichas
    q.r(32, -42, 15, 2, FERRO[2])
    for y in (-58, -54, -50, -46):
        q.r(34, y, 11, 3, PAO["S"])
        q.r(35, y, 8, 1, PAO["L"])
        q.r(34, y + 2, 11, 1, PAO["s"])
    repolho, batata_palha = ("#8cc86c", "#c8eca0", "#f0fadc"), ("#e8b030", "#ffdc5c", "#fff2a8")
    for x, tons in ((32, repolho), (39, batata_palha)):
        q.r(x, -39, 7, 6, "#a8c8d8")
        q.r(x, -39, 1, 6, "#eefaf2")
        q.r(x + 1, -38, 5, 4, tons[0])
        for i in range(8):
            q.r(x + (i * 3) % 6, -39 - (i * 5) % 3, 2, 1, tons[1 + i % 2])
    q.desenho(35, -33, BANANAS, {"n": "#6a4a28", "y": "#d89c28", "Y": "#ffe04c"})
    poste_da_frente(q)
    lona(q, meia_agua, (VERMELHO, OURO), 8, zigue(8))
    q.enfeite(lambda q: q.desenho(14, -101, KIKAO_GRANDE, PAO))
    q.t.contorna()
    q.lampadas(-58, meia_agua)
    return fundo(q), q.peca()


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
    """Um cupuaçu inteiro, comprido e de casca marrom, e a metade de outro com a polpa clara."""
    x = -8
    q.elipse(21 + x, -94, 10, 5, CUPU["e"])
    q.elipse(21 + x, -95, 10, 4, CUPU["m"])
    q.elipse(19 + x, -96, 7, 2, CUPU["c"])
    q.r(14 + x, -98, 7, 1, CUPU["l"])
    for a, b in ((13, -94), (17, -93), (22, -94), (26, -93), (24, -97), (29, -95)):
        q.r(a + x, b, 1, 1, CUPU["l"])
    q.r(9 + x, -99, 3, 3, TABUA[1])
    q.r(10 + x, -101, 6, 2, VERDE[1])
    q.r(11 + x, -102, 5, 1, VERDE[2])
    q.elipse(41 + x, -94, 9, 6, CUPU["e"])
    q.elipse(41 + x, -94, 8, 5, CUPU["c"])
    q.elipse(41 + x, -94, 7, 4, CUPU["w"])
    for a, b in ((36, -95), (40, -97), (40, -93), (44, -95), (45, -92)):  # caroços
        q.r(a + x, b, 3, 2, CUPU["s"])
        q.r(a + x, b, 2, 1, CUPU["W"])


def bandeirinhas(q):
    """Pano claro com bandeirinhas de papel."""
    q.r(0, -22, AREA, 22, CREME[1])
    for x in range(0, AREA, 8):
        q.r(x, -21, 1, 19, CREME[0])
        q.r(x + 1, -21, 1, 19, CREME[2])
    for x in range(AREA):
        passo = x % 8
        alto = 7 - abs(passo - 3)
        if passo < 7:
            q.r(x, -21, 1, alto, (ROXO, OURO, VERDE)[x // 8 % 3][1 + (passo < 3)])


def cupuacu():
    creme, castanha = ("#f4dca8", "#fff8e0"), ("#8c5030", "#c08050")
    q = Quadro("esquerda")
    corpo(q, bandeirinhas)
    pote(q, 1, -45, creme, ROXO)
    pote(q, 8, -45, castanha, ROXO)
    q.r(1, -36, 14, 2, ALUMINIO[2])  # bandeja de docinhos embrulhados
    q.r(1, -36, 14, 1, ALUMINIO[3])
    for n, (x, y) in enumerate(((3, -39), (7, -39), (11, -39), (5, -42), (9, -42))):
        tons = (OURO, ROXO, VERMELHO, VERDE, OURO)[n]
        q.r(x, y, 3, 3, tons[1])
        q.r(x, y, 2, 1, "#fff6e0")
        q.r(x - 1, y, 1, 1, tons[2])
        q.r(x + 3, y + 2, 1, 1, tons[2])
    q.desenho(7, -33, CUPU_FRUTA, CUPU)
    q.desenho(1, -32, CUPU_METADE, CUPU)
    poste_da_frente(q)
    lona(q, tenda, (ROXO, CREME), 8, redondo(14))
    q.enfeite(placa_de_cupuacu)
    q.t.contorna()
    q.lampadas(-56, tenda)
    return fundo(q), q.peca()


# --- Pipoca ------------------------------------------------------------------------------------
def carrinho(q):
    """Lado da caixa vermelha, com friso dourado. As rodas entram depois do rodapé."""
    q.r(0, -23, AREA, 23, VERMELHO[1])
    q.r(0, -21, AREA, 1, VERMELHO[2])
    for x in (2, 25):
        q.r(x, -19, 21, 9, OURO[1])
        q.r(x + 1, -18, 19, 7, VERMELHO[2])
        q.r(x + 1, -12, 19, 1, VERMELHO[0])


def roda(q, cx):
    q.elipse(cx, -8, 7, 7, FERRO[0])
    q.elipse(cx, -8, 5, 5, OURO[1])
    q.elipse(cx, -8, 4, 4, FERRO[1])
    q.r(cx, -13, 1, 11, OURO[2])
    q.r(cx - 5, -8, 11, 1, OURO[2])
    for d in (-3, -2, 2, 3):
        q.r(cx + d, -8 + d, 1, 1, OURO[1])
        q.r(cx + d, -8 - d, 1, 1, OURO[1])
    q.r(cx - 1, -9, 3, 3, VERMELHO[2])


def vitrine(q, x, pe):
    """Vitrine acesa, cheia de pipoca, com a panela pendurada."""
    q.r(x, pe - 27, 15, 27, OURO[0])
    q.r(x, pe - 1, 15, 1, OURO[2])
    q.luz(x + 1, pe - 26, 13, 25, "#ffd47c")
    q.luz(x + 1, pe - 26, 13, 6, LUZ[3])
    q.luz(x + 4, pe - 21, 6, 3, ALUMINIO[1])
    q.luz(x + 4, pe - 21, 6, 1, ALUMINIO[3])
    for i in range(13):
        alto = 11 - abs(i - 6) // 2 + (i * 3) % 2
        q.luz(x + 1 + i, pe - 1 - alto, 1, alto, "#f4dca0")
    for i in range(40):
        a, b = (i * 7) % 12, (i * 5) % 11
        if b < 11 - abs(a - 6) // 2:
            q.luz(x + 1 + a, pe - 2 - b, 2, 1, "#fffbea" if i % 4 else "#e8b04c")
    for a, b in ((2, -15), (10, -14), (6, -16)):
        q.luz(x + a, pe + b, 2, 1, "#fffbea")
    q.luz(x + 1, pe - 26, 1, 25, "#fff6e0")


def pipoca():
    """Carrinho de 3 m, com a vitrine no lado do Largo e duas rodas."""
    q = Quadro("esquerda")
    dourado = (OURO[2], OURO[1], OURO[0])
    corpo(q, carrinho, dourado, dourado)
    q.t.im.paste((0, 0, 0, 0), (LADO, ALTO - 7, LADO + AREA, ALTO))  # vão embaixo do carrinho
    q.r(0, -8, AREA, 1, VERMELHO[0])
    roda(q, 11)
    roda(q, 36)
    vitrine(q, 1, -32)
    for x in (4, 10):  # saquinhos listrados
        for k in range(5):
            q.r(x + k - 1, -33, 1, 6, VERMELHO[1] if k % 2 else CREME[2])
        q.r(x - 1, -35, 5, 2, "#fff4d0")
        q.r(x, -36, 3, 1, "#fffbea")
        q.r(x + 2, -35, 1, 1, "#e8b04c")
    poste_da_frente(q, dourado)
    lona(q, abaulado, (VERMELHO, CREME), 10, redondo(5))

    def bola(q):
        q.r(11, -91, 9, 2, OURO[1])
        q.r(13, -93, 5, 2, OURO[0])
        q.elipse(15, -98, 5, 5, OURO[1])
        q.elipse(15, -99, 4, 4, OURO[2])
    q.enfeite(bola)
    q.t.contorna()
    q.lampadas(-56, abaulado)
    q.luz(12, -102, 3, 3, LUZ[3])
    return fundo(q, (VERMELHO[0], "#94303a")), q.peca()


BARRACAS_LADO = {"barraca_boa": boa, "barraca_momo": momo, "barraca_tacaca": tacaca, "barraca_churrasquinho": churrasquinho,
                 "barraca_kikao": kikao, "barraca_cupuacu": cupuacu, "barraca_pipoca": pipoca}
