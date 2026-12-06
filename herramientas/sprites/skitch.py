"""SKITCH: el protagonista. Sprite de 16x24, armado por partes (cabeza, torso, piernas)."""
from pix import grilla, vacia, pegar, texto_lienzo, a_imagen, espejo

W, H = 16, 24

# Cabeza con capucha, flequillo, antifaz y pañuelo (mira a la derecha, vista 3/4)
CABEZA = grilla('''
....KKKKKK
...KHHHHHHK
..KHHHHHHHHK
..KHHHRRRRRRK
..KHHRRSSSSSK
..KHhKKKKKKKK
..KHhKWWKKWWK
..KHhSSSSSSsK
...KhSSSKKSsK
...KhsSSSSsK
...KBBBBBBBK
''', W)

CABEZA_SUSTO = grilla('''
....KKKKKK
...KHHHHHHK
..KHHHHHHHHK
..KHHHRRRRRRK
..KHHRRSSSSSK
..KHhKKKKKKKK
..KHhKWKKKWKK
..KHhSSSSSSsK
...KhSSSKKSsK
...KhsSSKKsK
...KBBBBBBBK
''', W)

CABEZA_FELIZ = grilla('''
....KKKKKK
...KHHHHHHK
..KHHHHHHHHK
..KHHHRRRRRRK
..KHHRRSSSSSK
..KHhKKKKKKKK
..KHhKKWKKKWK
..KHhSSSSSSsK
...KhSKSSSKsK
...KhsSKKKsK
...KBBBBBBBK
''', W)

# Torso: brazos abajo, con la bolsa del botín colgando atrás
TORSO = grilla('''
...KBbHHHHHHK
..KHHHHHHHHHHK
.KGKHHhHHHHhHK
KGgKHHhHHHHhHK
KGgKHHhHHHhSSK
KGgKSSHHHHhSSK
.KKKKhhhhhhKK
''', W)

# Torso con los brazos arriba (salto / festejo)
TORSO_ARRIBA = grilla('''
...KBbHHHHHHK
..KHHHHHHHHHHK
.KGKHHhHHHHhHK
KGgKHHhHHHHhHK
KGgKHHhHHHHhHK
KGgKHHhHHHHhHK
.KKKKhhhhhhKK
''', W)
def brazo_arriba(alto):
    """Brazo derecho levantado (puño en alto) de `alto` filas, dibujado delante de la cabeza."""
    filas = ['.KKK', 'KSSSK', 'KSSSK', '.KKHK'] + ['.KHHK'] * (alto - 4)
    return grilla('\n'.join(filas), 5)


ESTRELLAS = grilla('''
..Y.......Y.....
.YYY..Y..YYY....
..Y..YYY..Y.....
......Y.........
''', W)


# Piernas: parado, dos pasos de caminata, salto, agachado
PIERNAS = {
    'parado': grilla('''
....KPPPPPPK
....KPPpPPPK
....KPPKKPPK
....KPPK.KPPK
...KFFFK.KFFFK
...KKKKK.KKKKK
''', W),
    'paso1': grilla('''
....KPPPPPPK
...KPPPpKPPK
..KPPK..KPPK
.KFFFK..KPPK
.KKKKK.KFFFK
.......KKKKK
''', W),
    'paso2': grilla('''
....KPPPPPPK
....KPPKpPPPK
....KPPK..KPPK
....KPPK..KFFFK
...KFFFK..KKKKK
...KKKKK
''', W),
    'salto': grilla('''
....KPPPPPPK
...KPPPpPPPPK
..KFFKK..KPPK
..KKK....KFFFK
.........KKKKK
''', W),
}


def armar(cabeza, torso, piernas, dy=0, dx=0, brazos=False, extra=None):
    lienzo = vacia(W, H)
    y_piernas = H - len(piernas)
    y_torso = y_piernas - len(torso) + 1
    y_cabeza = y_torso - len(cabeza) + 1
    pegar(lienzo, piernas, dx, y_piernas + dy)
    pegar(lienzo, torso, dx, y_torso + dy)
    pegar(lienzo, cabeza, 1 + dx, y_cabeza + dy)
    if brazos:
        pegar(lienzo, brazo_arriba(y_torso - y_cabeza + 3), 11 + dx, y_cabeza - 2 + dy)
    if extra:
        pegar(lienzo, extra, dx, max(0, y_cabeza + dy - 2))
    return texto_lienzo(lienzo)


TORSO_SENTADO = grilla('''
...KBbHHHHHHK
..KHHHHHHHHHHK
.KGKHHhHHHHhHK
KGgKHHhHHHHhHK
.KKKhhhhhhhhK
''', W)
PIERNAS_CRUZADAS = grilla('''
..KPPPPPPPPPPK
.KPPpPPPPPPpPPK
.KFFKKKKKKKKFFK
..KKK......KKK
''', W)


def notebook_en_falda(cuadro):
    lineas = [('XEEXXX', 'XXXEEX', 'XEXXXX'), ('XXEEEX', 'XEEXXX', 'XXXXEX')][cuadro]
    return grilla('\n'.join([
        '......KKKKKKKK',
        '......K' + lineas[0] + 'K',
        '......K' + lineas[1] + 'K',
        '......K' + lineas[2] + 'K',
        '......KKKKKKKK',
        '.....KLLLLLLLLK',
        '.....KKKKKKKKKK',
    ]), W)


def sentado_hackeando(cuadro):
    lienzo = vacia(W, H)
    pegar(lienzo, PIERNAS_CRUZADAS, 0, 20)
    pegar(lienzo, TORSO_SENTADO, 0, 15)
    pegar(lienzo, CABEZA, 1, 5 + cuadro % 1)
    pegar(lienzo, notebook_en_falda(cuadro), 0, 15)
    return texto_lienzo(lienzo)


def frames_skitch():
    """Devuelve {animación: [grillas]} — todas miran a la derecha (para la izquierda se espeja)."""
    p = PIERNAS
    return {
        'quieto':   [armar(CABEZA, TORSO, p['parado']), armar(CABEZA, TORSO, p['parado'], dy=1)],
        'caminar':  [armar(CABEZA, TORSO, p['paso1'], dy=-1), armar(CABEZA, TORSO, p['parado']),
                     armar(CABEZA, TORSO, p['paso2'], dy=-1), armar(CABEZA, TORSO, p['parado'])],
        'saltar':   [armar(CABEZA, TORSO_ARRIBA, p['salto'], dy=-1, brazos=True)],
        'festejar': [armar(CABEZA_FELIZ, TORSO_ARRIBA, p['parado'], dy=1, brazos=True),
                     armar(CABEZA_FELIZ, TORSO_ARRIBA, p['salto'], dy=-1, brazos=True)],
        'susto':    [armar(CABEZA_SUSTO, TORSO, p['parado'], dy=1),
                     armar(CABEZA_SUSTO, TORSO, p['parado'], dy=1, dx=-1)],
        'atrapado': [armar(CABEZA_SUSTO, TORSO, p['parado'], dy=1, extra=ESTRELLAS),
                     armar(CABEZA_SUSTO, TORSO, p['parado'], dy=1, extra=espejo(ESTRELLAS))],
        'hackear':  [sentado_hackeando(0), sentado_hackeando(1)],
    }


if __name__ == '__main__':
    from pix import hoja, escalar
    fr = frames_skitch()
    todas = [a_imagen(g) for anim in fr.values() for g in anim]
    escalar(hoja(todas), 8).save('_skitch_borrador.png')
    print('ok', len(todas))
