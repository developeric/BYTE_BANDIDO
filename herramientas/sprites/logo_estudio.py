"""Logo de DEVELOPERIC GAMES: una notebook de hacker con una B y un $ en la pantalla."""
from PIL import Image
from pix import PALETA, a_imagen, grilla, escalar
from fondos import LETRAS, logo

VERDE = (64, 220, 110)
VERDE_OSC = (24, 110, 60)


def letra(img, c, x, y, k, color):
    for fy, fila in enumerate(LETRAS[c]):
        for fx, ch in enumerate(fila):
            if ch == 'X':
                for a in range(k):
                    for b in range(k):
                        img.putpixel((x + fx * k + a, y + fy * k + b), color + (255,))


def notebook(variante):
    """Notebook abierta de 56x44. variante 'B$' (B y $ lado a lado) o 'B|' (B cruzada por el $)."""
    W, H = 56, 44
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    px = img.load()
    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px[x, y] = c + (255,)
    K, l, L, w = PALETA['K'], PALETA['l'], PALETA['L'], (196, 198, 210)
    # tapa
    rect(6, 0, 49, 31, K)
    rect(7, 1, 48, 30, l)
    rect(9, 3, 46, 28, K)
    rect(10, 4, 45, 27, (8, 18, 12))
    for y in range(4, 28, 2):  # líneas de monitor viejo
        for x in range(10, 46):
            r, g, b, a = px[x, y]
            px[x, y] = (r, min(255, g + 10), b + 2, 255)
    # contenido de la pantalla
    if variante == 'B$':
        letra(img, 'B', 15, 9, 2, VERDE)
        letra(img, '$', 29, 9, 2, (252, 208, 64))
    else:
        letra(img, 'B', 19, 9, 2, VERDE)
        for y in range(6, 26):  # las dos rayas del $ atravesando la B
            for x in (22, 25):
                px[x, y] = (252, 208, 64, 255)
    rect(12, 24, 14, 24, VERDE_OSC)  # cursor ">_"
    px[12, 23] = VERDE_OSC + (255,)
    rect(16, 24, 18, 24, VERDE)
    # bisagra y base con teclado
    rect(4, 31, 51, 32, K)
    rect(2, 33, 53, 41, K)
    rect(3, 33, 52, 40, L)
    for fila_y in (34, 36, 38):
        for x in range(6, 50, 3):
            rect(x, fila_y, x + 1, fila_y, l)
    rect(22, 39, 33, 39, l)  # touchpad
    rect(0, 41, 55, 43, K)
    rect(1, 41, 54, 42, w)
    # pegatina de calavera en la tapa (vibra hacker), arriba a la derecha
    return img


def logo_completo(variante):
    nb = escalar(notebook(variante), 2)
    texto = logo(('DEVELOPERIC', 'GAMES'), k=2)
    W = max(nb.width, texto.width) + 8
    img = Image.new('RGBA', (W, nb.height + texto.height + 10), (0, 0, 0, 0))
    img.alpha_composite(nb, ((W - nb.width) // 2, 0))
    img.alpha_composite(texto, ((W - texto.width) // 2, nb.height + 8))
    return img


if __name__ == '__main__':
    fondo = (14, 10, 28, 255)
    a, b = logo_completo('B$'), logo_completo('B|')
    hoja = Image.new('RGBA', (a.width + b.width + 60, max(a.height, b.height) + 40), fondo)
    hoja.alpha_composite(a, (20, 20)); hoja.alpha_composite(b, (a.width + 40, 20))
    escalar(hoja, 3).save('/home/claude/logo_opciones.png')
    print(hoja.size)
