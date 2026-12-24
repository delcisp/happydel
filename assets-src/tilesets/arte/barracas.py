"""As duas barracas e o fio de lâmpadas entre elas. Sem texto, preço ou marca."""
from base import Peca, Tela
from casario import LUZ

TABUA = ("#4a2a35", "#6e4139", "#95603f", "#b98350", "#dcac6c")
CREME = ("#a08d98", "#cfc0b8", "#f4e9d6")
AMARELO = ("#a8662f", "#dc9a37", "#ffcb57")
ROSA = ("#83304f", "#bd4470", "#ea6c92")
VIDRO = {"v": ("#2c6b4c", "#4f9c63", "#a5dc93"), "a": ("#8c4a2c", "#c87a34", "#f5c06a"),
         "c": ("#7393a8", "#b3d3d8", "#eefaf2"), "r": ("#7d2c52", "#b84a72", "#f090a8")}


def garrafa(t, x, y, cor):
    e, m, c = VIDRO[cor]
    t.r(x + 1, y, 2, 1, TABUA[4])
    t.r(x + 1, y + 1, 2, 3, m)
    t.r(x, y + 4, 4, 7, m)
    t.r(x + 3, y + 4, 1, 7, e)
    t.r(x, y + 5, 1, 4, c)
    t.r(x + 1, y + 7, 2, 2, CREME[2])  # rótulo em branco


def copo(t, x, y, cor):
    e, m, c = VIDRO[cor]
    t.r(x, y, 5, 1, CREME[2])
    t.r(x, y + 1, 5, 4, m)
    t.r(x + 1, y + 5, 3, 2, m)
    t.r(x, y + 1, 1, 3, c)
    t.r(x + 4, y + 1, 1, 3, e)
    t.r(x + 3, y - 3, 1, 3, "#e8505f")  # canudo
    t.p(x + 4, y - 3, "#e8505f")
    t.r(x, y - 1, 2, 1, "#8fd36a")


def limoes(t, x, y):
    t.r(x, y + 3, 11, 5, TABUA[3])
    t.r(x, y + 5, 11, 1, TABUA[1])
    for i, (a, b) in enumerate(((1, 1), (4, 0), (7, 1), (2, 0), (6, 0))):
        t.r(x + a, y + b, 3, 2, ("#4f9c4a", "#74c255")[i % 2])
        t.p(x + a, y + b, "#c0ea7e")


def lampada(b, x, y):
    b.r(x, y, 2, 1, LUZ[1])
    b.r(x - 1, y + 1, 4, 2, LUZ[3])
    b.r(x, y + 3, 2, 1, LUZ[2])


def barraca(cores, balcao):
    """(fundo, frente), com 64 x 80 px, mais 4 px de margem. A vendedora fica entre as duas peças, no meio do balcão."""
    m = 4
    t, b = Tela(64 + 2 * m, 80 + 2 * m), Tela(64 + 2 * m, 80 + 2 * m)
    t.r(m + 2, m + 26, 60, 28, TABUA[1])
    for x in range(m + 2, m + 62, 6):
        t.r(x, m + 26, 1, 28, TABUA[0])
    t.r(m + 2, m + 26, 60, 7, TABUA[0])
    t.r(m + 5, m + 50, 54, 2, TABUA[0])
    fundo = Peca(t.im, (m, m + 64))
    t = Tela(t.w, t.h)
    # postes
    for x in (m + 1, m + 59):
        t.r(x, m + 24, 4, 32, TABUA[2])
        t.r(x, m + 24, 1, 32, TABUA[4])
        t.r(x + 3, m + 24, 1, 32, TABUA[0])
    # tampo e frente de tábuas
    t.r(m - 1, m + 52, 66, 5, TABUA[3])
    t.r(m - 1, m + 52, 66, 2, TABUA[4])
    t.r(m - 1, m + 56, 66, 1, TABUA[1])
    t.r(m, m + 57, 64, 23, TABUA[2])
    t.r(m, m + 57, 64, 3, TABUA[0])
    for i in range(8):
        x = m + i * 8
        t.r(x, m + 60, 1, 20, TABUA[0])
        t.r(x + 1, m + 60, 1, 19, TABUA[3])
        t.r(x + 3 + i % 3, m + 64 + (i * 5) % 9, 1, 4, TABUA[1])
    t.r(m, m + 65, 64, 4, cores[1])
    t.r(m, m + 65, 64, 1, cores[2])
    t.r(m, m + 69, 64, 1, TABUA[0])
    t.r(m, m + 78, 64, 2, TABUA[0])
    for tipo, x, cor in balcao:
        if tipo == "garrafa":
            garrafa(t, m + x, m + 42, cor)
        elif tipo == "limoes":
            limoes(t, m + x, m + 45)
        else:
            copo(t, m + x, m + 46, cor)
    # toldo: abre para baixo, com babado recortado
    for y in range(24):
        abre = 5 - min(5, y // 4)
        x0, larg = m - 2 + abre, 68 - 2 * abre
        for x in range(larg):
            faixa = x * 8 // larg
            tons = cores if faixa % 2 == 0 else CREME
            c = tons[2] if y > 2 else tons[1]
            if y >= 21 or (y > 14 and (x * 64 // larg) % 8 == 7):
                c = tons[1]
            t.p(x0 + x, m + y, c)
    for i in range(8):
        tons = cores if i % 2 == 0 else CREME
        x = m - 2 + round(i * 8.5)
        larg = round((i + 1) * 8.5) - round(i * 8.5)
        t.r(x, m + 24, larg, 5, tons[1])
        t.r(x + 1, m + 29, larg - 2, 1, tons[1])
        t.r(x + 2, m + 30, larg - 4, 1, tons[0])
        t.r(x, m + 24, larg, 1, tons[0])
    t.contorna()
    for i in range(7):  # fio de lâmpadas embaixo do babado
        x = m + 4 + i * 9
        t.r(x - 3, m + 30 + i % 2, 9, 1, "#2b2038")
        lampada(b, x, m + 31 + i % 2)
    return fundo, Peca(t.im, (m, m + 80), b.im, (32, -4, 38, 9))


def barraca_boa():
    return barraca(AMARELO, (("garrafa", 6, "v"), ("garrafa", 11, "c"), ("garrafa", 16, "a"),
                             ("limoes", 41, ""), ("copo", 53, "v")))


def barraca_momo():
    return barraca(ROSA, (("copo", 6, "r"), ("copo", 13, "v"),
                          ("garrafa", 43, "r"), ("garrafa", 48, "c"), ("garrafa", 53, "r")))


def fio(vao=32):
    """Fio de lâmpadas que liga os toldos, por cima do caminho."""
    w = vao + 8
    t, b = Tela(w, 20), Tela(w, 20)
    alturas = [round(2 + 9 * (1 - ((2 * x / (w - 1)) - 1) ** 2)) for x in range(w)]
    for x, y in enumerate(alturas):
        t.p(x, y, "#2b2038")
    for x in range(6, w - 4, 9):
        t.r(x, alturas[x], 2, 2, "#2b2038")
        lampada(b, x, alturas[x] + 2)
    return Peca(t.im, (4, 78), b.im)
