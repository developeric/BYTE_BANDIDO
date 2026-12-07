"""Personajes secundarios (16x24) y Bit, la paloma (16x16)."""
from pix import grilla, vacia, pegar, texto_lienzo

W, H = 16, 24


def armar(cabeza, torso, piernas, dy=0, x_cabeza=1, x_torso=0, x_piernas=0):
    lienzo = vacia(W, H)
    y_piernas = H - len(piernas)
    y_torso = y_piernas - len(torso) + 1
    y_cabeza = y_torso - len(cabeza) + 1
    pegar(lienzo, piernas, x_piernas, y_piernas)
    pegar(lienzo, torso, x_torso, y_torso + dy)
    pegar(lienzo, cabeza, x_cabeza, y_cabeza + dy)
    return texto_lienzo(lienzo)


def respirar(cabeza, torso, piernas, **kw):
    """Animación 'quieto' de 2 cuadros: el cuerpo baja 1 píxel."""
    return [armar(cabeza, torso, piernas, **kw), armar(cabeza, torso, piernas, dy=1, **kw)]


def PIERNAS_PANTALON(c, z='K'):
    """Piernas con pantalón de color `c` y zapatos de color `z`."""
    return grilla(f'''
...K{c*6}K
...K{c*2}KK{c*2}K
...K{c*2}KK{c*2}K
..K{z*3}KK{z*3}K
..KKKKKKKKKK
''', W)


# ---------------- DOÑA SELECTA ----------------
SELECTA_CABEZA = grilla('''
....KKKK
...KZZZZK
...KZZZZK
..KKKKKKKK
.KZZZZZZZZK
.KZZSSSSSSK
.KZKWKKKWKKK
.KZSSSSSSsK
..KSSSKKSsK
..KsSSSSsK
...KVVVVVK
''', W)
SELECTA_TORSO = grilla('''
..KVVVVVVVVK
.KVVvVVVVvVVK
.KVVvVVVVvVVK
.KSVvVVVVvVSK
.KKVVVVVVVVKK
..KVVVVVVVVK
..KvvvvvvvvK
''', W)
SELECTA_PIERNAS = grilla('''
..KVVVVVVVVK
..KvvvvvvvvK
...KKKKKKKK
....KSK.KSK
...KKKK.KKKK
''', W)

# ---------------- COMISARIO ÍNDICE ----------------
INDICE_CABEZA = grilla('''
...KKKKKKK
..KNNNNNNNK
.KNNNNYYNNNK
.KKKKKKKKKKKK
..KSSSSSSSK
..KSSKSSSKSK
..KSSSSSSsK
..KSKKKKKsK
..KSSSSSSsK
...KsSSsK
...KNNNNK
''', W)
INDICE_TORSO = grilla('''
..KNNNNNNNNK
.KNNNNNNNYNNK
.KNNnNNNNnNNK
.KNNnNNNNnNNK
.KSNnNNNNnNSK
.KKKKKYKKKKKK
..KnnnnnnnnK
''', W)

# ---------------- DON CLEMENTE CODICIA ----------------
CODICIA_CABEZA = grilla('''
...KKKKKKK
...KlllllK
...KlllllK
...KbbbbbK
.KKKKKKKKKKK
..KSSSSSSSK
..KSKSSSKSK
..KSSSSSSsK
.KZZZZKZZZZK
..KsSSSSKOOY
...KKKKKK
''', W)
CODICIA_TORSO = grilla('''
.KKEEEEEEEEKK
KEEEEEWWEEEEEK
KEEeEEWWEEeEEK
KEEeEYWWYEeEEK
KSEeEEYYEEeESK
KEEeEEEEEEeEEK
.KKeeeeeeeeKK
''', W)

# ---------------- PEDRO PRESTADO ----------------
PRESTADO_CABEZA = grilla('''
....KKKKK
...KSSSSSK
..KSSSSSSSK
..KZSSSSSSK
..KZKWKKKWKK
..KZSSSSSSsK
..KSSSSKSSsK
...KSKKKSsK
...KsSSSSsK
....KWWWWK
''', W)
PRESTADO_TORSO = grilla('''
..KWWWWWWWWK
.KFFWWBBWWFFK
.KFFfWBBWfFFK
.KFFfWWWWfFFK
.KSFfWWWWfFSKKK
.KKFFFFFFFFKGYK
..KffffffffKGGK
''', W)

# ---------------- VERA VERDAD ----------------
VERA_CABEZA = grilla('''
....KKKKKK
...KffffffK
.KKffffffffK
KffKfffTTTTK
KffKffTTTTTK
.KKKfTKTTKTK
...KfTTTTTtK
...KTTKKKTtK
....KtTTTtK
.....KOOOK
''', W)
VERA_TORSO = grilla('''
..KOOOWWOOOK
.KOOOOWWOOOOK
.KOOKllllKOOK
.KOOKlUUlKOOK
.KTOKllllKOTK
.KKOOOOOOOOKK
..KooooooooK
''', W)

# ---------------- GATO CARTESIANO ----------------
GATO_CABEZA = grilla('''
..KK.....KK
..KLK...KLK
.KLLLKKKLLLK
.KLLLLLLLLLK
.KKKKKKKKKKK
.KKEKKKKEKKK
.KLLLLWWWLLK
.KLLLWWKWWLK
KKLLWWWWWLKKK
..KLLWWWLLK
...KKBBKK
''', W)
GATO_TORSO = grilla('''
..KDDDWWDDDK
.KDDDDWWDDDDK
.KDDdDWWDdDDK
.KDDdDWWDdDDK
.KWDdDDDDdDWK
.KKDDDDDDDDKK
KLKddddddddK
''', W)

# ---------------- GUARDIA ----------------
GUARDIA_CABEZA = grilla('''
...KKKKKKK
..KlllllllK
.KKKKKKKKKKK
..KTTTTTTTK
..KTTKTTTKTK
..KTTTTTTtK
..KTTKKKTtK
...KtTTTtK
...KllllK
''', W)
GUARDIA_TORSO = grilla('''
..KLLLLLLLLK
.KLLLLLLLYLLK
.KLLlLLLLlLLK
.KLLlLLLLlLLK
.KTLlLLLLlLTKYY
.KKKKKKKKKKKK
..KllllllllK
''', W)

# ---------------- VECINOS ----------------
VECINO_CABEZA = grilla('''
....KKKKK
...KRRRRRK
..KRRRRRRRK
..KRRSSSSSK
..KRSKSSKSK
..KSSSSSSsK
...KSKKKSsK
...KsSSSsK
....KEEEK
''', W)
VECINO_TORSO = grilla('''
..KEEEEEEEEK
.KEEEEEEEEEEK
.KEEeEEEEeEEK
.KEEeEEEEeEEK
.KSEeEEEEeESK
.KKEEEEEEEEKK
..KeeeeeeeeK
''', W)
VECINA_CABEZA = grilla('''
...KKKKKK
..KffffffK
.KffffffffK
.KffTTTTTTK
.KfTKTTKTTK
.KfTTTTTTtK
..KfTKKTtK
...KtTTtK
....KVVK
''', W)
VECINA_TORSO = grilla('''
..KVVVVVVVVK
.KVVVVVVVVVVK
.KVVvVVVVvVVK
.KVVvVVVVvVVK
.KTVvVVVVvVTK
.KKVVVVVVVVKK
..KVVVVVVVVK
''', W)
FALDA = grilla('''
..KvvvvvvvvK
...KKKKKKKK
....KTK.KTK
...KKKK.KKKK
''', W)


# ---------------- CONCEJAL FERMÍN COIMAS ----------------
CONCEJAL_CABEZA = grilla('''
....KKKKKK
...KRRRRRRK
..KRRRRRRRRK
..KRRSSSSSSK
..KRSKSSSKSK
..KSSSSSSSsK
..KSSKKKKSsK
...KsSSSSsK
....KWBWK
''', W)
CONCEJAL_TORSO = grilla('''
..KLLLWBWLLLK
.KLLLLWBWLLLLK
.KLLlLWBWLlLLK
.KLLlLLBLLlLLK
.KSLlLLLLLlLSK
.KKLLLLLLLLLKK
..KllllllllK
''', W)

# ---------------- MARGA, la cocinera del comedor ----------------
COCINERA_CABEZA = grilla('''
...KKKKKK
..KWWWWWWK
..KWWWWWWK
...KKKKKKK
..KfTTTTTTK
..KfTKTTKTK
..KTTTTTTtK
...KTKKKTtK
....KtTTtK
''', W)
COCINERA_TORSO = grilla('''
..KEEEWWEEEK
.KEEEWWWWEEEK
.KEEWWWWWWEEK
.KEEWWWWWWEEK
.KTEWWWWWWETK
.KKEWWWWWWEKK
..KEWWWWWWEK
''', W)


# ---------------- LALO PEREYRA, el sereno del puerto (Acto 2) ----------------
LALO_CABEZA = grilla('''
....KKKKK
...KbBbBbK
..KbBbBbBbK
..KKKKKKKKK
..KTTTTTTTK
..KTKTTTKTK
..KTTTTTTtK
..KZZZZZZZK
...KtTTTtK
....KFFK
''', W)
LALO_TORSO = grilla('''
..KFFFFFFFFK
.KFFFFFFFFFFK
.KFFfFFFFfFFK
.KFFfFFFFfFFK
.KTFfFFFFfFTKYY
.KKFFFFFFFFKK
..KffffffffK
''', W)

# ---------------- RAMONA "MAMBA" RUIZ, jefa de seguridad de Codicia (Acto 2) ----------------
MAMBA_CABEZA = grilla('''
....KKKK
...KqqqqK
..KKqqqqKK
.KqqqqqqqqK
.KqSSSSSSqK
.KqKKKSKKKK
.KqSSSSSSsK
..KSSBBSSsK
...KsSSsK
....KWWK
''', W)
MAMBA_TORSO = grilla('''
..KIIIWWIIIK
.KIIIIWBIIIIK
.KIIiIWBIiIIK
.KIIiIIIIiIIK
.KSIiIIIIiISK
.KKIIIIIIIIKK
..KiiiiiiiiK
''', W)


def frames_npcs():
    return {
        'selecta':  {'quieto': respirar(SELECTA_CABEZA, SELECTA_TORSO, SELECTA_PIERNAS)},
        'indice':   {'quieto': respirar(INDICE_CABEZA, INDICE_TORSO, PIERNAS_PANTALON('n'))},
        'codicia':  {'quieto': respirar(CODICIA_CABEZA, CODICIA_TORSO, PIERNAS_PANTALON('e'))},
        'prestado': {'quieto': respirar(PRESTADO_CABEZA, PRESTADO_TORSO, PIERNAS_PANTALON('l'))},
        'vera':     {'quieto': respirar(VERA_CABEZA, VERA_TORSO, PIERNAS_PANTALON('P', 'F'))},
        'gato':     {'quieto': respirar(GATO_CABEZA, GATO_TORSO, PIERNAS_PANTALON('D'))},
        'guardia':  {'quieto': respirar(GUARDIA_CABEZA, GUARDIA_TORSO, PIERNAS_PANTALON('l'))},
        'vecino':   {'quieto': respirar(VECINO_CABEZA, VECINO_TORSO, PIERNAS_PANTALON('P', 'F'))},
        'vecina':   {'quieto': respirar(VECINA_CABEZA, VECINA_TORSO, FALDA)},
        'concejal': {'quieto': respirar(CONCEJAL_CABEZA, CONCEJAL_TORSO, PIERNAS_PANTALON('l'))},
        'cocinera': {'quieto': respirar(COCINERA_CABEZA, COCINERA_TORSO, FALDA)},
        'lalo':     {'quieto': respirar(LALO_CABEZA, LALO_TORSO, PIERNAS_PANTALON('l'))},
        'mamba':    {'quieto': respirar(MAMBA_CABEZA, MAMBA_TORSO, PIERNAS_PANTALON('I'))},
    }


# ---------------- BIT, la paloma (16x16) ----------------
BIT_QUIETO = grilla('''
................
.......KKK......
......KLLLK.....
......KLLKLKK...
......KLLLLOOK..
.......KVEKKK...
...KKKKKVELK....
..KllllLLLLLK...
.KlllllLLLLLK...
KlKllllLLLLK....
KK.KllllLLK.....
....KKKKKK......
.....KOK.KOK....
....KOOK.KOOK...
................
................
''', 16)
BIT_ALETEO = grilla('''
.KK.............
.KlK...KKK......
..KlK.KLLLK.....
..KllKKLLKLKK...
...KllKLLLLOOK..
...KllKKVEKKK...
....KlllKVELK...
..KKlllLLLLLK...
.KlllllLLLLLK...
KlKllllLLLLK....
KK.KllllLLK.....
....KKKKKK......
.....KOK.KOK....
....KOOK.KOOK...
................
................
''', 16)
BIT_VUELO = grilla('''
................
.......KKK......
......KLLLK.....
......KLLKLKK...
......KLLLLOOK..
.......KVEKKK...
KKKKKKKKVELK....
KlllllllLLLLK...
.KKllllLLLLLK...
...KKlllLLLK....
.....KKKKKK.....
................
................
................
................
................
''', 16)


def frames_bit():
    return {'quieto': [BIT_QUIETO, BIT_QUIETO], 'aleteo': [BIT_ALETEO, BIT_QUIETO], 'volar': [BIT_ALETEO, BIT_VUELO]}


if __name__ == '__main__':
    from pix import a_imagen, hoja, escalar
    imgs = []
    for nombre, anims in frames_npcs().items():
        imgs.append(a_imagen(anims['quieto'][0]))
    escalar(hoja(imgs), 8).save('_npcs_borrador.png')
    escalar(hoja([a_imagen(g) for g in [BIT_QUIETO, BIT_ALETEO, BIT_VUELO]]), 8).save('_bit_borrador.png')
    print('ok')
