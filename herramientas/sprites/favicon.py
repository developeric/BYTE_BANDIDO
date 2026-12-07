"""
Ícono de la pestaña del navegador (favicon): la notebook B$ de Developeric Games.
Se dibuja a mano en 32x32 para que la B y el $ se lean aunque el ícono sea chiquito,
y además se guarda una versión de 192x192 (la notebook del logo, sin achicar).
Uso: python3 favicon.py   →   public/favicon-32.png y public/favicon.png
"""
import os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(AQUI, '..', '..', 'public'))

COLORES = {
    'K': (14, 10, 28), 'G': (92, 94, 116), 's': (8, 18, 12), 'S': (8, 28, 14),
    'V': (64, 220, 110), 'Y': (252, 208, 64), 'L': (156, 158, 178), 'W': (196, 198, 210),
}
B = ['XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.', 'X...X', 'X...X', 'X...X', 'XXXX.']
PESOS = ['..X..', '.XXXX', 'X.X..', 'X.X..', '.XXX.', '..X.X', '..X.X', 'XXXX.', '..X..']


def favicon_32():
    g = [['.'] * 32 for _ in range(32)]

    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                g[y][x] = c
    # tapa de la notebook
    rect(3, 3, 28, 21, 'K')
    rect(4, 4, 27, 20, 'G')
    rect(5, 5, 26, 19, 'K')
    for y in range(6, 19):  # pantalla con líneas de barrido
        for x in range(6, 26):
            g[y][x] = 's' if y % 2 else 'S'
    # B verde y $ dorado
    for fila, (lb, lp) in enumerate(zip(B, PESOS)):
        for i in range(5):
            if lb[i] == 'X':
                g[8 + fila][9 + i] = 'V'
            if lp[i] == 'X':
                g[8 + fila][17 + i] = 'Y'
    # base con teclado
    rect(1, 22, 30, 22, 'K')
    rect(1, 23, 30, 26, 'K')
    rect(2, 23, 29, 25, 'L')
    for x in range(4, 28, 2):
        g[24][x] = 'G'
    rect(0, 26, 31, 27, 'K')
    rect(1, 26, 30, 26, 'W')
    img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    for y in range(32):
        for x in range(32):
            if g[y][x] != '.':
                img.putpixel((x, y), COLORES[g[y][x]] + (255,))
    return img


def favicon_grande():
    n = Image.open(os.path.join(PUBLIC, 'graficos', 'ui', 'logo_estudio_notebook.png')).convert('RGBA')
    k = 192 // max(n.size)
    g = n.resize((n.width * k, n.height * k), Image.NEAREST)
    c = Image.new('RGBA', (192, 192), (0, 0, 0, 0))
    c.alpha_composite(g, ((192 - g.width) // 2, (192 - g.height) // 2))
    return c


if __name__ == '__main__':
    favicon_32().save(os.path.join(PUBLIC, 'favicon-32.png'))
    favicon_grande().save(os.path.join(PUBLIC, 'favicon.png'))
    print('Íconos listos en public/')
