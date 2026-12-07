"""Tiles (16x16) para armar escenarios, objetos animados e íconos de interfaz."""
from pix import grilla

T = 16


def tile(txt, w=T):
    g = grilla(txt, w)
    return g


TILES = {
    'ladrillo': tile('''
CCCCCCCdCCCCCCCd
CCCCCCCdCCCCCCCd
cccccccdcccccccd
dddddddddddddddd
CCCdCCCCCCCdCCCC
CCCdCCCCCCCdCCCC
cccdcccccccdcccc
dddddddddddddddd
CCCCCCCdCCCCCCCd
CCCCCCCdCCCCCCCd
cccccccdcccccccd
dddddddddddddddd
CCCdCCCCCCCdCCCC
CCCdCCCCCCCdCCCC
cccdcccccccdcccc
dddddddddddddddd
'''),
    'ventana_apagada': tile('''
KKKKKKKKKKKKKKKK
KllllllllllllllK
KlDDDDDKKDDDDDlK
KlDLDDDKKDDDDDlK
KlDDLDDKKDDDDDlK
KlDDDDDKKDDDDDlK
KlDDDDDKKDDDDDlK
KlKKKKKKKKKKKKlK
KlKKKKKKKKKKKKlK
KlDDDDDKKDDDDDlK
KlDDDDDKKDDLDDlK
KlDDDDDKKDDDLDlK
KlDDDDDKKDDDDDlK
KllllllllllllllK
KLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKK
'''),
    'ventana_prendida': tile('''
KKKKKKKKKKKKKKKK
KllllllllllllllK
KlOYYYYKKYYYYOlK
KlOWYYYKKYYYYOlK
KlOYWYYKKYYYYOlK
KlOYYYYKKYYYYOlK
KlOYYYYKKYYYYOlK
KlKKKKKKKKKKKKlK
KlKKKKKKKKKKKKlK
KlOyyyyKKyyyyOlK
KlOyyyyKKyyyyOlK
KlOyyyyKKyyyyOlK
KlOyyyyKKyyyyOlK
KllllllllllllllK
KLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKK
'''),
    'puerta_arriba': tile('''
KKKKKKKKKKKKKKKK
KfffffffffffffK.
KfFFFFFFFFFFFfK.
KfFKKKKKKKKKFfK.
KfFKUUUUUUUKFfK.
KfFKUuuuuuUKFfK.
KfFKKKKKKKKKFfK.
KfFFFFFFFFFFFfK.
KfFFFFFFFFFFFfK.
KfFfffffffffFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfffffffffFfK.
KfFFFFFFFFFFFfK.
'''),
    'puerta_abajo': tile('''
KfFFFFFFFFFFFfK.
KfFFFFFFFFFYYfK.
KfFFFFFFFFFYyfK.
KfFfffffffffFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfFFFFFFFfFfK.
KfFfffffffffFfK.
KfFFFFFFFFFFFfK.
KfFFFFFFFFFFFfK.
KfffffffffffffK.
KLLLLLLLLLLLLLLK
KllllllllllllllK
KKKKKKKKKKKKKKKK
'''),
    'techo': tile('''
KKKKKKKKKKKKKKKK
bBBBBBBKbBBBBBBK
bbBBBBKbbbBBBBKb
KbbbbKKKbbbbbKKK
BBBKbBBBBBBKbBBB
BBBBKbBBBBBBKbBB
bBBBBKbbBBBBBKbb
KKbbbbKKKbbbbbKK
bBBBBBBKbBBBBBBK
bbBBBBKbbbBBBBKb
KbbbbKKKbbbbbKKK
BBBKbBBBBBBKbBBB
BBBBKbBBBBBBKbBB
bBBBBKbbBBBBBKbb
KKbbbbKKKbbbbbKK
dddddddddddddddd
'''),
    'techo_borde': tile('''
................
................
................
................
................
................
................
................
KKKKKKKKKKKKKKKK
LLLLLLLLLLLLLLLL
llllllllllllllll
KKKKKKKKKKKKKKKK
bBBBBBBKbBBBBBBK
bbBBBBKbbbBBBBKb
KbbbbKKKbbbbbKKK
BBBKbBBBBBBKbBBB
'''),
    'vereda': tile('''
LLLLLLLLLLLLLLLL
LlllllllKLllllll
LlllllllKLllllll
LlllllllKLllllll
KKKKKKKKKKKKKKKK
LllllKLlllllllll
LllllKLlllllllll
LllllKLlllllllll
KKKKKKKKKKKKKKKK
llllllllllllllll
KKKKKKKKKKKKKKKK
DDDDDDDDDDDDDDDD
DdDDDDDDDDDdDDDD
DDDDDDdDDDDDDDDD
DDDDDDDDDDDDDDdD
DDdDDDDDDDDDDDDD
'''),
    'calle': tile('''
DDDDDDDDDDDDDDDD
DDDDdDDDDDDDDDDD
DDDDDDDDDDDdDDDD
DdDDDDDDDDDDDDDD
DDDDDDDDdDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDDDDDDDDdDD
DDDdDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDDDDdDDDDDD
DdDDDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDdDDDDDDDdD
DDDDDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DdDDDDDDDDDdDDDD
'''),
    'calle_linea': tile('''
DDDDDDDDDDDDDDDD
DDDDdDDDDDDDDDDD
DDDDDDDDDDDdDDDD
DdDDDDDDDDDDDDDD
DDDDDDDDdDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDDDDDDDDdDD
YYYYYYYYDDDDDDDD
yyyyyyyyDDDDDDDD
DDDDDDDDDdDDDDDD
DdDDDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DDDDDDdDDDDDDDdD
DDDDDDDDDDDDDDDD
DDDDDDDDDDDDDDDD
DdDDDDDDDDDdDDDD
'''),
    'piedra': tile('''
KKKKKKKKKKKKKKKK
LLLLLKLLLLLLLLLK
LllllKLllllllllK
LllllKLllllllllK
lllllKllllllllll
KKKKKKKKKKKKKKKK
LLLLLLLLLKLLLLLL
LllllllllKLlllll
LllllllllKLlllll
lllllllllKllllll
KKKKKKKKKKKKKKKK
LLLLLKLLLLLLLLLK
LllllKLllllllllK
LllllKLllllllllK
lllllKllllllllll
KKKKKKKKKKKKKKKK
'''),
    'reja': tile('''
.K...K...K...K..
KYK.KYK.KYK.KYK.
.K...K...K...K..
.K...K...K...K..
KKKKKKKKKKKKKKKK
lLlllLlllLlllLll
KKKKKKKKKKKKKKKK
.K...K...K...K..
.K...K...K...K..
.K...K...K...K..
.K...K...K...K..
.K...K...K...K..
KKKKKKKKKKKKKKKK
lLlllLlllLlllLll
KKKKKKKKKKKKKKKK
.K...K...K...K..
'''),
    'arbusto': tile('''
................
................
.....KKKKK......
...KKeEEEeKK....
..KeEEEEEEEeK...
.KeEEeEEEEEEeK..
.KEEEEEeEEEEEK..
KeEEEEEEEEeEEeK.
KEEeEEEEEEEEEEK.
KEEEEEEeEEEEEeK.
KeEEEEEEEEEEEEK.
KeeEEEEEEeEEEeK.
.KeeeeEEEeeeeK..
..KKKeeeeeKKK...
.....KKKKK......
................
'''),
    'tacho': tile('''
................
.....KKKKKK.....
....KLLLLLLK....
...KKKKKKKKKK...
...KLLLLLLLLK...
...KKKKKKKKKK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KlLlLlLlLK...
...KllllllllK...
...KKKKKKKKKK...
................
'''),
}

# Farol de 16x48 (3 tiles de alto)
FAROL = grilla('''
....KKKKKKK.....
...KlllllllK....
..KKKKKKKKKKK...
..KYWWWWWWWYK...
..KYYWWWWWYYK...
..KYYYYYYYYYK...
...KKKKKKKKK....
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
......KlK.......
.....KlllK......
.....KlllK......
....KKKKKKK.....
....KlllllK.....
....KKKKKKK.....
................
................
................
''', 16)

def patrullero(luz_izq, luz_der):
    """Patrullero de 48x24 visto de costado; las luces de la sirena alternan."""
    filas = [
        '....................KKKKKKKKKK..................',
        '...................K' + luz_izq + 'KK' + luz_der + 'K.................',
        '................KKKKKKKKKKKKKKKKK...............',
        '..............KKWWWWWWWWWWWWWWWWWKK.............',
        '.............KWUUUUUUUUKWWKUUUUUUUUWK...........',
        '............KWUUWUUUUUUKWWKUUUWUUUUUWK..........',
        '...........KWUUUUUUUUUUKWWKUUUUUUUUUUWK.........',
        '...KKKKKKKKWWWWWWWWWWWWKWWKWWWWWWWWWWWWKKKKKKK..',
        '..KWWWWWWWWWWWWWWWWWWWWKWWKWWWWWWWWWWWWWWWWWWYK.',
        '.KYWWWWWWWWWWWWWWWWWWWWKWWKWWWWWWWWWWWWWWWWWWWK.',
        '.KNNNNNNNNNNNNNNNNNNNNNKNNKNNNNNNNNNNNNNNNNNNNK.',
        '.KNNWWWNNNNNNNNNNNNNNNNKNNKNNNNNNNNNNNNNNNNNNNK.',
        '.KNNNNNNNNNNNNNNNNNNNNNKNNKNNNNNNNNNNNNNNNNNNNK.',
        '.KnNNNNNNNNNNNNNNNNNNNNKNNKNNNNNNNNNNNNNNNNNNnK.',
        '.KnnnnKKKKKKnnnnnnnnnnnKnnKnnnnnnnnnnKKKKKKnnnK.',
        '.KKKKKllllllKKKKKKKKKKKKKKKKKKKKKKKKKllllllKKKK.',
        '.....KlLLLLlK.......................KlLLLLlK....',
        '.....KLlKKlLK.......................KLlKKlLK....',
        '.....KLKKKKLK.......................KLKKKKLK....',
        '.....KLlKKlLK.......................KLlKKlLK....',
        '.....KlLLLLlK.......................KlLLLLlK....',
        '......KKKKKK.........................KKKKKK.....',
        '................................................',
        '................................................',
    ]
    return grilla('\n'.join(filas), 48)


OBJETOS = {
    'caja_fuerte': [grilla('''
................
.KKKKKKKKKKKKKK.
.KLLLLLLLLLLLlK.
.KLKKKKKKKKKKlK.
.KLKlllllllKKlK.
.KLKllKKKllKKlK.
.KLKlKYYYKlKKlK.
.KLKlKYKYKlKYlK.
.KLKlKYYYKlKYlK.
.KLKllKKKllKKlK.
.KLKlllllllKKlK.
.KLKKKKKKKKKKlK.
.KlllllllllllK..
.KKKKKKKKKKKKKK.
..KK........KK..
................
''')],
    'caja_fuerte_abierta': [grilla('''
................
.KKKKKKKKKKKKKK.
.KXXXXXXXXXXXlKKK
.KXXXXXXXXXXXlKlK
.KXXYYXXXXXXXlKlK
.KXYyYYXXGGXXlKlK
.KXYYyYXGgGGXlKlK
.KXYYYYXGGGGXlKlK
.KYYyYYYYGgGXlKlK
.KYyYYyYYGGGXlKlK
.KYYYYYYYYYYXlKlK
.KKKKKKKKKKKKlKlK
.KlllllllllllK.KK
.KKKKKKKKKKKKKK..
..KK........KK...
................
''', 17)],
    'moneda': [grilla(t, 8) for t in ['''
..KKKK..
.KYYYYK.
KYYWyYyK
KYYWyYyK
KYYWyYyK
KYYyyYyK
.KYYYYK.
..KKKK..
''', '''
...KK...
..KYYK..
..KWyK..
..KWyK..
..KWyK..
..KyyK..
..KYYK..
...KK...
''', '''
....K...
....K...
....K...
....K...
....K...
....K...
....K...
....K...
''', '''
...KK...
..KYYK..
..KyWK..
..KyWK..
..KyWK..
..KyyK..
..KYYK..
...KK...
''']],
    'alarma': [grilla('''
..KKKK..
.KbbbbK.
KbbBbbbK
KbbbbbbK
KKKKKKKK
KllllllK
KKKKKKKK
........
''', 8), grilla('''
A..AA..A
.KAAAAK.
KAAWAAAK
KAAAAAAK
KKKKKKKK
KllllllK
KKKKKKKK
A......A
''', 8)],
    'notebook': [grilla(t, 16) for t in ['''
................
................
..KKKKKKKKKKKK..
..KllllllllllK..
..KlXXXXXXXXlK..
..KlXEEXXXXXlK..
..KlXXXXXXXXlK..
..KlXEEEXXXXlK..
..KlXEXXXXXXlK..
..KlXXXXXXXXlK..
..KllllllllllK..
.KKKKKKKKKKKKKK.
KLLLLLLLLLLLLLLK
KlLlLlLlLlLlLllK
.KKKKKKKKKKKKKK.
................
''', '''
................
................
..KKKKKKKKKKKK..
..KllllllllllK..
..KlXXXXXXXXlK..
..KlXEEXXXXXlK..
..KlXXXXXXXXlK..
..KlXEEEXXXXlK..
..KlXEEXXXXXlK..
..KlXXXXXXXXlK..
..KllllllllllK..
.KKKKKKKKKKKKKK.
KLLLLLLLLLLLLLLK
KlLlLlLlLlLlLllK
.KKKKKKKKKKKKKK.
................
''']],
    'bolsa_botin': [grilla('''
................
......KKKK......
.....KbBBbK.....
......KKKK......
.....KGGGGK.....
....KGGGGGGK....
...KGGGKGGGGK...
..KGGGKYKGGGGK..
..KGGGGKYGGGgK..
.KGGGGKYKGGGgK..
.KGGGGGKKGGGGgK.
.KgGGGGKGGGGGgK.
.KggGGGGGGGGggK.
..KgggggggggggK.
...KKKKKKKKKKK..
................
''')],
    'patrullero': [patrullero('bbbb', 'NNNN'), patrullero('AAAA', 'nnnn')],
}

ICONOS = {
    'libreta': grilla('''
................
..KKKKKKKKKKK...
..KWKVVVVVVVVK..
..KWKVVVVVVVVK..
..KWKVVYYYYVVK..
..KWKVVVVVVVVK..
..KWKVVYYYVVVK..
..KWKVVVVVVVVK..
..KWKVVVVVVVVK..
..KWKVVVVVVVVK..
..KWKVVVVVVVVK..
..KWKVVVVVVVVK..
..KWKvvvvvvvvK..
..KKKKKKKKKKKKK.
................
................
''', 16),
    'pista': grilla('''
................
.......KK.......
....KKKYYKKK....
...KYYYWWYYYK...
..KYYYWWYYYYyK..
..KYYWWYYYYYyK..
..KYYYYYYYYYyK..
..KYYYYYYYYyyK..
...KyYYYYYyyK...
....KyyYYyyK....
.....KKKKKK.....
.....KLLLLK.....
.....KllllK.....
.....KLLLLK.....
......KKKK......
................
''', 16),
    'tienda': grilla('''
................
.....KKKKKK.....
....KK....KK....
....K......K....
..KKKKKKKKKKKK..
..KBBBBBBBBBBK..
..KBBWBBBBBBBK..
..KBBBBBBBBBbK..
..KBBBKKKKBBbK..
..KBBKYYYYKBbK..
..KBBKYyyYKBbK..
..KBBBKKKKBBbK..
..KbBBBBBBBbbK..
..KbbbbbbbbbbK..
..KKKKKKKKKKKK..
................
''', 16),
    'sirena': grilla('''
...KK...
..KAAK..
.KAWAAK.
.KAAAAK.
KKKKKKKK
KllllllK
KKKKKKKK
........
''', 8),
    'moneda_chica': grilla('''
..KKKK..
.KYYYYK.
KYWYYyYK
KYWYYyYK
KYYYYyYK
KYyyyyYK
.KYYYYK.
..KKKK..
''', 8),
}


# ---------------- Íconos de las apps del celular (16x16) y del honor (8x8) ----------------
ICONOS.update({
    'app_mensajes': grilla('''
................
................
..KKKKKKKKKKKK..
..KWWWWWWWWWWK..
..KKWWWWWWWWKK..
..KWKWWWWWWKWK..
..KWWKWWWWKWWK..
..KWWWKKKKWWWK..
..KWWKWWWWKWWK..
..KWKWWWWWWKWK..
..KKWWWWWWWWKK..
..KKKKKKKKKKKK..
................
................
................
................
''', 16),
    'app_objetivos': grilla('''
................
.......KK.......
.....KKBBKK.....
....KBBKKBBK....
...KBKKWWKKBK...
...KBKWBBWKBK...
..KBKWBKKBWKBK..
.KBBKBKAAKBKBBK.
.KBBKBKAAKBKBBK.
..KBKWBKKBWKBK..
...KBKWBBWKBK...
...KBKKWWKKBK...
....KBBKKBBK....
.....KKBBKK.....
.......KK.......
................
''', 16),
    'app_banco': grilla('''
................
.......KK.......
.....KKYYKK.....
...KKYYYYYYKK...
..KYYYYYYYYYYK..
..KKKKKKKKKKKK..
...KLKKLKKLK....
...KLKKLKKLK....
...KLKKLKKLK....
...KLKKLKKLK....
...KLKKLKKLK....
..KKKKKKKKKKKK..
..KyyyyyyyyyyK..
..KKKKKKKKKKKK..
................
................
''', 16),
    'app_ajustes': grilla('''
................
......KKKK......
...KK.KLLK.KK...
..KLLKKLLKKLLK..
..KLLLLLLLLLLK..
...KLLLKKLLLK...
.KKKLLK..KLLKKK.
.KLLLLK..KLLLLK.
.KLLLLK..KLLLLK.
.KKKLLK..KLLKKK.
...KLLLKKLLLK...
..KLLLLLLLLLLK..
..KLLKKLLKKLLK..
...KK.KLLK.KK...
......KKKK......
................
''', 16),
    'celular': grilla('''
.....KKKKKK.....
....KlllllK.....
....KKKKKKKK....
....KUUUUUUK....
....KUuUUUUK....
....KUUUUUUK....
....KUUUuUUK....
....KUUUUUUK....
....KUUUUUUK....
....KKKKKKKK....
....KllLLllK....
....KKKKKKKK....
................
................
................
................
''', 16),
    'honor_aureola': grilla('''
.KKKKKK.
KYYYYYYK
KYKKKKYK
KYYYYYYK
.KKKKKK.
........
........
........
''', 8),
    'honor_cuernos': grilla('''
K......K
BK....KB
BBK..KBB
.BBKKBB.
..BBBB..
........
........
........
''', 8),
})

# ---------------- Interior: la cocina de Doña Selecta (guarida) ----------------
TILES.update({
    'papel_pared': grilla('''
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvyvcvvvcvyvcvvv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvvvcvyvcvvvcvyv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvyvcvvvcvyvcvvv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvvvcvvvcvvvcvvv
cvvvcvyvcvvvcvyv
cvvvcvvvcvvvcvvv
''', 16),
    'zocalo': grilla('''
KKKKKKKKKKKKKKKK
FFFFFFFFFFFFFFFF
FffffffffffffffF
FffffffffffffffF
FffffffffffffffF
KKKKKKKKKKKKKKKK
LlLlLlLlLlLlLlLl
lLlLlLlLlLlLlLlL
LlLlLlLlLlLlLlLl
lLlLlLlLlLlLlLlL
LlLlLlLlLlLlLlLl
lLlLlLlLlLlLlLlL
LlLlLlLlLlLlLlLl
lLlLlLlLlLlLlLlL
LlLlLlLlLlLlLlLl
lLlLlLlLlLlLlLlL
''', 16),
    'piso_cocina': grilla('''
llllllllDDDDDDDD
lLllllllDDDDDDDD
llllllllDDDDDDDD
llllllllDDDDDDDD
llllllllDDDDDDDD
llllllllDDDDDDDD
llllllllDDDDDDDD
llllllllDDDDDDDD
DDDDDDDDllllllll
DDDDDDDDlLllllll
DDDDDDDDllllllll
DDDDDDDDllllllll
DDDDDDDDllllllll
DDDDDDDDllllllll
DDDDDDDDllllllll
DDDDDDDDllllllll
''', 16),
    'columna': grilla('''
KKKKKKKKKKKKKKKK
KLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKK
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
...KLLlLLlLLK...
..KKKKKKKKKKKK..
.KLLLLLLLLLLLLK.
''', 16),
})

MUEBLES = {
    'mesa': grilla('''
..........KKK...................
.........KEEEK..................
........KEeeEEK...KK............
........KEEEEEK..KWWK...........
.........KEEEK...KWWKK..........
..........KKK....KWWKWK.........
KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
KBBWBBWBBWBBWBBWBBWBBWBBWBBWBBWK
KBWBBWBBWBBWBBWBBWBBWBBWBBWBBWBK
KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK
..KFK......................KFK..
..KFK......................KFK..
..KFK......................KFK..
..KFK......................KFK..
..KFK......................KFK..
..KFK......................KFK..
..KfK......................KfK..
..KKK......................KKK..
''', 32),
    'heladera': grilla('''
.KKKKKKKKKKKKKK.
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWWWWLK
KLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWKWWLK
KWWWWWWWWWWWWWLK
KWWWBWWWWWWWWWLK
KWWWWWWEWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KLLLLLLLLLLLLLLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KWWWWWWWWWWWWWLK
KLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKK
.KK..........KK.
''', 16),
    'cuadro_codicia': grilla('''
KKKKKKKKKKKKKKKK
KFFFFFFFFFFFFFFK
KFKKKKKKKKKKKKFK
KFKDDDKKKKDDDKFK
KFKDDKllllKDDKFK
KFKDDKSSSSKDDKFK
KFKDDKSKKSKKDKFK
KFKDKZZZZZZKDKFK
KFKDDKSOOYYDDKFK
KFKDKEEEEEEKDKFK
KFKDKEEWWEEKDKFK
KFKKKKKKKKKKKKFK
KFFFFFFFFFFFFFFK
KKKKKKKKKKKKKKKK
................
................
''', 16),
    'dardo': grilla('''
.....
B....
.KK..
..LKY
.....
''', 5),
    'lampara': grilla('''
.......K........
.......K........
.......K........
.......K........
.......K........
.....KKKKK......
....KlllllK.....
...KlllllllK....
..KKKKKKKKKKK...
....KYWWWYK.....
.....KKKKK......
................
................
................
................
................
''', 16),
}

# ---------------- Apps del celular: Notas y Calculadora ----------------
ICONOS.update({
    'app_notas': grilla('''
................
...KKKKKKKKKK...
..KYYYYYYYYYYK..
..KYYYYYYYYYYK..
..KWWWWWWWWWWK..
..KWllllllllWK..
..KWWWWWWWWWWK..
..KWllllllWWWK..
..KWWWWWWWWWWK..
..KWlllllllWWK..
..KWWWWWWWWWWK..
..KWllllWWWWWK..
..KWWWWWWWWWWK..
...KKKKKKKKKK...
................
................
''', 16),
    'app_calculadora': grilla('''
................
...KKKKKKKKKK...
..KLLLLLLLLLLK..
..KLKKKKKKKKLK..
..KLKMMMMMMKLK..
..KLKKKKKKKKLK..
..KLLLLLLLLLLK..
..KLWKWKWKOKLK..
..KLLLLLLLLLLK..
..KLWKWKWKOKLK..
..KLLLLLLLLLLK..
..KLWKWKWKOKLK..
..KLLLLLLLLLLK..
...KKKKKKKKKK...
................
................
''', 16),
})
