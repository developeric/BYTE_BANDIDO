"""DEVELOPERIC: el que da las pistas. Llega en su moto haciendo willy.

Personaje: pelo negro con reflejos rojos y rulos, anteojos de marco fino,
rompevientos negro, pantalón negro y zapatillas negras.
Moto: underbone negra con detalles verdes, llantas plateadas y guiños naranjas
(dibujada en 8 bits, sin logos ni marcas escritas).
"""
import math
from PIL import Image, ImageDraw
from pix import PALETA, grilla, vacia, pegar, texto_lienzo, a_imagen

W, H = 16, 24

CABEZA = grilla('''
..KKKKKKKK
.KqQQqqqqqK
KqqQqqqQQqqK
KqqqqqqqQqqK
KqqaqaaqaqqK
.KLLLLaLLLLK
.KLKaLaLKaLK
.KLLLLaLLLLK
.KaaaaraaarK
..KaarrrarK
...KraaarK
''', W)

# Rompevientos inflable negro (con costuras horizontales y cierre al medio)
TORSO = grilla('''
..KIIIIKIIIIK
.KIIIIIKIIIIIK
.KiiiiiKiiiiiK
.KIIIIIKIIIIIK
.KaiiiiKiiiiaK
.KaIIIIKIIIIaK
..KiiiiKiiiiK
''', W)

# Pantalón negro y zapatillas negras
PIERNAS = grilla('''
..KiiiiiiiiK
..KiiiKKiiiK
..KiiK..KiiK
..KiiK..KiiK
.KXXXK..KXXXK
.KlllK..KlllK
''', W)


def notebook_en_mano(cuadro):
    """Notebook abierta sostenida a la altura del pecho (vemos la tapa)."""
    luz = 'U' if cuadro == 0 else 'u'
    return grilla('\n'.join([
        '...KKKKKKKKKK',
        '...K' + luz + 'wwwwww' + luz + 'K',
        '...KwLLLLLLwK',
        '...KwLLLLLLwK',
        '...KwwwwwwwwK',
        '..KaKKKKKKKKaK',
        '...KLLLLLLLLK',
        '....KKKKKKKK',
    ]), W)


def armar(extra=None, dy=0):
    lienzo = vacia(W, H)
    y_piernas = H - len(PIERNAS)
    y_torso = y_piernas - len(TORSO) + 1
    y_cabeza = y_torso - len(CABEZA) + 1
    pegar(lienzo, PIERNAS, 0, y_piernas)
    pegar(lienzo, TORSO, 0, y_torso + dy)
    pegar(lienzo, CABEZA, 1, y_cabeza + dy)
    if extra:
        pegar(lienzo, extra, 0, y_torso + 1 + dy)
    return texto_lienzo(lienzo)


def frames_developeric():
    return {
        'quieto': [armar(), armar(dy=1)],
        'notebook': [armar(notebook_en_mano(0)), armar(notebook_en_mano(1))],
    }


# ---------------- Developeric montado: de perfil, mirando hacia adelante ----------------
WM = 22  # ancho del sprite del piloto

CABEZA_PERFIL = grilla('''
...KKKKKK
..KqqQqqqK
.KqQqqqQqqK
.KqqqqqqqqK
.KqqqqqqaaK
.KqqqaLLLLK
.KqraLaaKaLK
.KqqaaLLLLaK
..KaaaaaaarK
..KaaaaarrK
...KraaaaK
''', WM)

TORSO_PERFIL = grilla('''
...KIIIIIK
..KIIIIIIIK
..KiiiiiiiKKKKKKKK
..KIIIIIIIIIIIIIIaK
..KiiiiiiiKKKKKKKK
..KIIIIIIIK
''', WM)

PIERNAS_PERFIL = grilla('''
..KiiiiiiiiiiK
..KiIiiiiiiiiK
...KKKKKKKKiiK
..........KiK
..........KiK
.........KXXK
.........KllK
''', WM)

# Dónde queda la mano (para apoyarla en el manubrio)
MANO_PERFIL = (17, 10 + 3)


def montado():
    lienzo = vacia(WM, 22)
    pegar(lienzo, PIERNAS_PERFIL, 0, 15)
    pegar(lienzo, TORSO_PERFIL, 0, 10)
    pegar(lienzo, CABEZA_PERFIL, 1, 0)
    return texto_lienzo(lienzo)


# ---------------- La moto (vista de costado, mira a la derecha) ----------------
MW, MH = 46, 26
RUEDA_T, RUEDA_D = (9, 19), (37, 19)


def _rueda(px, centro, giro, disco=False):
    """Rueda de rayos: cubierta negra, llanta cromada fina, rayos y maza."""
    cx, cy = centro
    for y in range(MH):
        for x in range(MW):
            d = math.hypot(x - cx, y - cy)
            if d <= 6.3:
                c = 'X' if d > 4.6 else 'd'
                if 3.8 <= d <= 4.6:
                    c = 'w'
                if d <= 1.3:
                    c = 'w'
                px[y][x] = c
    for k in range(8):  # rayos finos, giran con el cuadro
        ang = giro + k * math.pi / 4
        for r in (2, 3):
            x, y = round(cx + r * math.cos(ang)), round(cy + r * math.sin(ang))
            if px[y][x] == 'd':
                px[y][x] = 'l'
    if disco:  # freno de disco adelante
        for y in range(cy - 2, cy + 3):
            for x in range(cx - 2, cx + 3):
                if math.hypot(x - cx, y - cy) <= 2.2 and px[y][x] in ('d', 'l'):
                    px[y][x] = 'L'
        px[cy][cx] = 'K'


def moto(giro=0.0, con_pie=False):
    """Moto underbone de 48x26, mirando a la derecha."""
    px = [['.'] * MW for _ in range(MH)]
    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < MW and 0 <= y < MH:
                    px[y][x] = c
    # amortiguador trasero (resorte)
    for i, y in enumerate(range(12, 18)):
        px[y][8 + i // 3] = 'w' if i % 2 == 0 else 'l'
    _rueda(px, RUEDA_T, giro)
    _rueda(px, RUEDA_D, giro + 0.4, disco=True)
    # guardabarros trasero y cola con luz trasera clara
    rect(1, 11, 6, 12, 'I')
    rect(0, 9, 3, 10, 'I')
    rect(0, 9, 1, 10, 'W')
    px[10][0] = 'A'
    # carrocería negra bajo el asiento, con dos franjas verde lima
    rect(3, 9, 18, 14, 'I')
    rect(19, 13, 20, 14, 'I')
    rect(6, 11, 11, 11, 'M')
    rect(12, 12, 18, 12, 'M')
    # asiento largo gris oscuro con la punta trasera clara
    rect(5, 7, 20, 8, 'i')
    rect(6, 6, 19, 6, 'l')
    rect(3, 7, 6, 8, 'L')
    # piso bajo: el hueco entre asiento y escudo
    rect(20, 14, 30, 15, 'I')
    # motor plateado
    rect(17, 15, 22, 18, 'L')
    rect(18, 16, 21, 17, 'w')
    px[18][16] = 'l'
    # escudo de piernas con franjita lima y guiño naranja
    rect(27, 7, 31, 16, 'D')
    rect(28, 6, 31, 6, 'I')
    px[10][30] = 'M'
    px[11][30] = 'M'
    rect(30, 13, 31, 13, 'O')
    # guardabarros delantero: un arco inclinado que acompaña a la horquilla
    cx, cy = RUEDA_D
    for y in range(MH):
        for x in range(MW):
            d = math.hypot(x - cx, y - cy)
            ang = math.degrees(math.atan2(y - cy, x - cx))
            if 7.2 <= d <= 8.4 and -150 <= ang <= -25:
                px[y][x] = 'I'
    # horquilla cromada bien inclinada (de la cúpula al eje delantero)
    for i in range(16):
        x, y = 32 + round(i * 5 / 15), 4 + i
        px[y][x] = 'w'
        px[y][x + 1] = 'l'
    # cúpula del faro, guiño, manubrio alto y espejo
    rect(29, 2, 34, 4, 'I')
    rect(33, 2, 35, 3, 'W')
    px[4][35] = 'O'
    rect(27, 1, 31, 1, 'K')
    px[0][29] = 'l'
    px[0][28] = 'K'
    px[0][30] = 'K'
    # escape cromado largo
    rect(4, 17, 17, 18, 'w')
    rect(4, 18, 17, 18, 'L')
    px[17][3] = 'l'
    px[18][3] = 'l'
    if con_pie:  # pata de apoyo
        px[20][19] = 'l'
        px[21][18] = 'l'
        px[22][17] = 'l'
    return _contorno(px)


def _contorno(px):
    """Agrega el contorno negro de 1 píxel alrededor de todo."""
    h, w = len(px), len(px[0])
    out = [fila[:] for fila in px]
    for y in range(h):
        for x in range(w):
            if px[y][x] != '.':
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < w and 0 <= yy < h and px[yy][xx] not in ('.', 'K'):
                    out[y][x] = 'K'
                    break
    return [''.join(f) for f in out]


# ---------------- Rotación limpia para el willy (estilo RotSprite) ----------------

def rotar(img, grados, pivote):
    """Rota pixel art sin que se deforme: agranda x8, rota y vuelve a achicar
    eligiendo el color más repetido de cada bloque."""
    k = 8
    grande = img.resize((img.width * k, img.height * k), Image.NEAREST)
    rot = grande.rotate(grados, resample=Image.NEAREST, center=(pivote[0] * k + k // 2, pivote[1] * k + k // 2))
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    po = out.load()
    pr = rot.load()
    for y in range(img.height):
        for x in range(img.width):
            cuenta = {}
            for yy in range(y * k + 1, y * k + k - 1):
                for xx in range(x * k + 1, x * k + k - 1):
                    c = pr[xx, yy]
                    cuenta[c] = cuenta.get(c, 0) + 1
            c, n = max(cuenta.items(), key=lambda t: t[1])
            if c[3] > 0 or n < (k - 2) ** 2 * 0.5:
                opacos = {cc: nn for cc, nn in cuenta.items() if cc[3] > 0}
                if opacos and sum(opacos.values()) >= (k - 2) ** 2 * 0.4:
                    c = max(opacos.items(), key=lambda t: t[1])[0]
            po[x, y] = c
    return out


CW, CH = 56, 48  # cuadro de moto + piloto (con margen para el willy)
X_MOTO = 4  # dónde va la moto dentro del cuadro


MANUBRIO = (28, 1)  # puño del manubrio dentro de la moto


def conjunto(giro, willy):
    """Moto con Developeric arriba, en un cuadro de 56x48 (las ruedas pisan en y=47)."""
    lienzo = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    y_moto = CH - MH
    rx = X_MOTO + MANUBRIO[0] - MANO_PERFIL[0]
    ry = y_moto + MANUBRIO[1] - MANO_PERFIL[1] + 1
    lienzo.alpha_composite(a_imagen(montado()), (rx, ry))
    lienzo.alpha_composite(a_imagen(moto(giro)), (X_MOTO, y_moto))
    if willy:
        lienzo = rotar(lienzo, 22, (X_MOTO + RUEDA_T[0], y_moto + RUEDA_T[1] + 6))
    return lienzo


def frames_moto():
    return {
        'andar': [conjunto(0.0, False), conjunto(0.65, False)],
        'willy': [conjunto(0.0, True), conjunto(0.65, True)],
        'estacionada': [Image.new('RGBA', (CW, CH), (0, 0, 0, 0))],
    }


def moto_estacionada():
    img = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    img.alpha_composite(a_imagen(moto(0.0, con_pie=True)), (X_MOTO, CH - MH))
    return img


if __name__ == '__main__':
    from pix import hoja, escalar
    fr = frames_developeric()
    personas = [a_imagen(g) for a in fr.values() for g in a]
    escalar(hoja(personas), 8).save('/tmp/dev_personas.png')
    fm = frames_moto()
    motos = fm['andar'] + fm['willy'] + [moto_estacionada()]
    escalar(hoja(motos), 6).save('/tmp/dev_motos.png')
    print('ok')
