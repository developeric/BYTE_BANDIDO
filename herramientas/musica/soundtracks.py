"""
Los 5 temas candidatos para BYTE BANDIDO (chiptune estilo NES, compuestos para el juego).
Uso: python3 soundtracks.py  →  genera los WAV/MP3 en la carpeta salida/
"""
import os
import subprocess
from chip import Cancion, arpegio, guardar, seq

AQUI = os.path.dirname(os.path.abspath(__file__))


def bajo(raices, patron, oct_baja=2, inicio=0.0):
    """Arma una línea de bajo repitiendo un patrón por compás. patron: lista de (grado, duración)
    con grados: 'R' raíz, 'O' octava, 'Q' quinta, 'r' silencio."""
    texto = []
    for raiz in raices:
        for g, d in patron:
            if g == 'r':
                texto.append(f'r:{d}')
                continue
            nombre = raiz
            from chip import midi as _m
            m = _m(f'{nombre}{oct_baja}')
            m += {'R': 0, 'O': 12, 'Q': 7, 'q': -5, 'T': 3, 'S': 10}[g]
            nombres = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
            texto.append(f'{nombres[m % 12]}{m // 12 - 1}:{d}')
    return seq(' '.join(texto), inicio)[0]


# ---------------------------------------------------------------- 1
def callejon():
    """1. Callejón de medianoche: sigiloso, de puntillas (La menor, 100 bpm)."""
    A = ('E5:.5 r:.5 r:.5 A4:.25 C5:.25 E5:.5 D#5:.5 E5:.5 r:.5 '
         'F5:.75 E5:.25 D5:.5 C5:.5 B4:1 r:1 '
         'A4:.5 r:.5 D5:.5 F5:.5 A5:.75 G#5:.25 A5:.5 r:.5 '
         'G#5:.5 F5:.5 E5:.5 D5:.5 B4:1 G#4:1 '
         'E5:.5 r:.5 r:.5 A4:.25 C5:.25 E5:.5 D#5:.5 E5:.5 r:.5 '
         'F5:.75 E5:.25 D5:.5 C5:.5 A4:1 r:1 '
         'C5:.5 r:.5 F5:.5 A5:.5 C6:.75 B5:.25 A5:.5 r:.5 '
         'G#5:1 B5:1 E6:1 r:1 ')
    B = ('A5:1.5 G5:.5 F5:1 E5:1 D5:1.5 E5:.5 F5:1 G5:1 E5:2 B4:1 G5:1 A5:3 r:1 '
         'F5:1 E5:1 D5:1 A4:1 B4:1 C5:1 D5:1 G#5:1 A5:2 E5:1 C5:1 B4:2 G#4:1 E4:1 ')
    c = Cancion(100, 96)
    acA = ['A', 'A', 'D', 'E', 'A', 'A', 'F', 'E']
    acB = ['F', 'G', 'E', 'A', 'D', 'E', 'A', 'E']
    pat = [('R', .5), ('r', .5), ('R', .5), ('O', .5), ('r', .5), ('Q', .5), ('O', .5), ('Q', .5)]
    c.tono(bajo(acA + acA + acB, pat), onda='triangulo', vol=0.42, legato=0.55)
    m1, t = seq(A)
    c.tono(m1, ancho=0.25, vol=0.16, legato=0.6)
    m2, _ = seq(A, 32)
    c.tono(m2, ancho=0.125, vol=0.15, legato=0.6)
    c.tono(m2, ancho=0.5, vol=0.06, legato=0.5, transponer=-12)
    m3, _ = seq(B, 64)
    c.tono(m3, ancho=0.25, vol=0.16, legato=0.85, vibrato=0.006)
    acordesB = ['F3 A3 C4', 'G3 B3 D4', 'E3 G3 B3', 'A3 C4 E4', 'D3 F3 A3', 'E3 G#3 B3', 'A3 C4 E4', 'E3 G#3 B3']
    c.tono(arpegio(acordesB, [0, 1, 2, 1], paso=0.5, inicio=64), ancho=0.125, vol=0.07, legato=0.5)
    c.bateria('................ ..h...h...h...h.', 4, inicio=0, vol=0.10)
    c.bateria('k.......k.....h. ..h...h.k.h...s.', 4, inicio=32, vol=0.16)
    c.bateria('k...s...k.k.s... k...s...k...s.hh', 4, inicio=64, vol=0.16)
    c.eco(0.75, 0.18)
    return c


# ---------------------------------------------------------------- 2
def puerto():
    """2. Puerto Registro de noche: melancólico, con lluvia (Re menor, 76 bpm)."""
    c = Cancion(76, 64)
    acordes = ['D3 F3 A3 D4', 'A#2 D3 F3 A#3', 'F3 A3 C4 F4', 'C3 E3 G3 C4',
               'D3 F3 A3 D4', 'A#2 D3 F3 A#3', 'G3 A#3 D4 G4', 'A2 C#3 E3 A3',
               'A#2 D3 F3 A#3', 'C3 E3 G3 C4', 'A2 C3 E3 A3', 'D3 F3 A3 D4',
               'G3 A#3 D4 G4', 'A#2 D3 F3 A#3', 'A2 C#3 E3 A3', 'A2 C#3 E3 A3']
    c.tono(arpegio(acordes, [0, 1, 2, 3, 2, 1], paso=0.5), ancho=0.125, vol=0.11, legato=0.7, caida=0.2, sostener=0.4)
    raices = [a.split()[0][:-1] for a in acordes]
    c.tono(bajo(raices, [('R', 3), ('Q', 1)], oct_baja=2), onda='triangulo', vol=0.45, legato=0.95)
    mel = ('A4:2 D5:1 E5:1 F5:3 E5:1 D5:2 A#4:1 G4:1 A4:4 '
           'F5:2 D5:1 A#4:1 E5:2 C5:1 G4:1 A4:1 C5:1 E5:1 A5:1 F5:4 '
           'G5:2 F5:1 D5:1 F5:2 D5:1 A#4:1 C#5:2 E5:2 A4:4')
    m, _ = seq(mel, 16)
    c.tono(m, ancho=0.5, vol=0.12, legato=0.95, ataque=0.04, vibrato=0.008)
    c.tono(m, ancho=0.25, vol=0.04, legato=0.9, transponer=12)
    # lluvia: hi-hats suaves y desparejos
    c.bateria('h..h.h..h.h..h.. .h..h..hh..h..h.', 8, vol=0.05)
    c.eco(1.5, 0.35)
    return c


# ---------------------------------------------------------------- 3
def robin_hood():
    """3. Robin Hood del Puerto: el golpe en marcha, heroico y rápido (Mi menor, 144 bpm)."""
    A = ('E5:1.5 B4:.5 E5:1 G5:1 F#5:.5 G5:.5 F#5:.5 E5:.5 C5:2 D5:1.5 B4:.5 D5:1 G5:1 A5:3 F#5:1 '
         'G5:1.5 F#5:.5 E5:1 B4:1 C5:.5 D5:.5 E5:.5 G5:.5 E5:2 F#5:1 A5:1 D6:1 C6:.5 A5:.5 B5:4 ')
    B = ('G5:1 E5:1 C5:1 E5:1 F#5:1 D5:1 A4:1 D5:1 E5:.5 F#5:.5 G5:.5 A5:.5 B5:2 B5:.5 A5:.5 G5:.5 F#5:.5 E5:2 '
         'E5:1 G5:1 C6:2 D6:1 C6:.5 B5:.5 A5:2 B5:1 D6:1 G6:2 F#6:2 D#6:1 B5:1 ')
    c = Cancion(144, 128)
    acA = ['E', 'C', 'G', 'D', 'E', 'C', 'D', 'B']
    acB = ['C', 'D', 'E', 'E', 'C', 'D', 'G', 'B']
    raices = acA + acB + acA + acB
    c.tono(bajo(raices, [('R', .5), ('O', .5)] * 4), onda='triangulo', vol=0.42, legato=0.8)
    for i, parte in enumerate([A, B, A, B]):
        m, _ = seq(parte, 32 * i)
        c.tono(m, ancho=0.25 if i < 2 else 0.125, vol=0.15, legato=0.85, vibrato=0.005)
        if i >= 2:  # segunda vuelta con armonía
            c.tono(m, ancho=0.5, vol=0.06, legato=0.85, transponer=-5)
    tri = {'E': 'E4 G4 B4', 'C': 'C4 E4 G4', 'G': 'G3 B3 D4', 'D': 'D4 F#4 A4', 'B': 'B3 D#4 F#4'}
    c.tono(arpegio([tri[r] for r in raices], [0, 1, 2, 1], paso=0.25), ancho=0.125, vol=0.045, legato=0.6)
    c.bateria('k.h.s.h.k.k.s.hh', 32, vol=0.17)
    c.eco(0.5, 0.12)
    return c


# ---------------------------------------------------------------- 4
def torre():
    """4. La Torre de Codicia: tensión, el villano te mira (Do menor frigio, 116 bpm)."""
    c = Cancion(116, 80)
    # ostinato del bajo: el "latido" de la torre
    ost = 'C2:.5 C2:.5 C3:.5 C2:.5 C#2:.5 C2:.5 G2:.5 F#2:.5 '
    raices = ['C', 'C', 'G#', 'G', 'C', 'C#', 'B', 'G']
    texto = ''
    for r in ['C'] * 4 + raices + raices:
        base = {'C': 0, 'C#': 1, 'G#': -4, 'G': -5, 'B': -1}[r]
        texto += ost
    m_bajo, _ = seq(texto)
    trans = [0] * 4 + [{'C': 0, 'C#': 1, 'G#': -4, 'G': -5, 'B': -1}[r] for r in raices] * 2
    for i, tr in enumerate(trans):
        c.tono([(b, d, n) for (b, d, n) in m_bajo if 4 * i <= b < 4 * (i + 1)], onda='triangulo', vol=0.45, legato=0.7, transponer=tr)
    mel = ('C5:2 D#5:1 D5:1 C5:1 G4:1 G#4:2 D#5:2 F5:1 D#5:1 D5:2 B4:2 '
           'G5:2 G#5:1 G5:1 F5:1 G#5:1 C#6:2 D6:1 B5:1 G#5:1 F5:1 G5:2 F#5:1 G5:1 ')
    m1, _ = seq(mel, 16)
    c.tono(m1, ancho=0.5, vol=0.13, legato=0.92, ataque=0.02, vibrato=0.01)
    m2, _ = seq(mel, 48)
    c.tono(m2, ancho=0.25, vol=0.13, legato=0.92, vibrato=0.01, transponer=12)
    c.tono(m2, ancho=0.5, vol=0.07, legato=0.92, transponer=-12)
    # acordes cortantes en la segunda mitad
    acordes = {'C': 'C4 D#4 G4', 'G#': 'G#3 C4 D#4', 'G': 'G3 B3 D4', 'C#': 'C#4 F4 G#4', 'B': 'B3 D4 F4'}
    c.tono(arpegio([acordes[r] for r in raices], [0, 2, 1, 2], paso=0.25, inicio=48), ancho=0.125, vol=0.05, legato=0.4)
    c.bateria('k.....k.........', 12, vol=0.2)
    c.bateria('k.h.h.k.s.h.h.hh', 8, inicio=48, vol=0.17)
    c.eco(0.75, 0.2)
    return c


# ---------------------------------------------------------------- 5
def hacker():
    """5. Hacker en la notebook: arpegios de computadora y ritmo (Do menor, 128 bpm)."""
    c = Cancion(128, 96)
    progresion = ['C4 D#4 G4 C5', 'G#3 C4 D#4 G#4', 'D#4 G4 A#4 D#5', 'A#3 D4 F4 A#4']
    acordes = progresion * 6
    c.tono(arpegio(acordes, [0, 1, 2, 3, 2, 1, 2, 3], paso=0.25), ancho=0.125, vol=0.08, legato=0.55)
    raices = ['C', 'G#', 'D#', 'A#'] * 6
    c.tono(bajo(raices, [('R', .5), ('O', .5), ('r', .5), ('R', .5), ('O', .5), ('R', .5), ('Q', .5), ('O', .5)], oct_baja=2),
           onda='pulso', ancho=0.5, vol=0.12, legato=0.7)
    c.tono(bajo(raices, [('R', 4)], oct_baja=1), onda='triangulo', vol=0.35, legato=0.98)
    mel = ('G5:1 D#5:.5 C5:.5 D5:1 D#5:1 C5:2 G#4:1 A#4:1 G4:1 A#4:1 D#5:1 G5:1 F5:2 D5:1 A#4:1 '
           'G5:.5 G5:.5 G#5:.5 G5:.5 D#5:1 C5:1 G#5:1.5 G5:.5 F5:1 D#5:1 G5:1 A#5:1 D#6:1 D6:1 D6:2 A#5:2 ')
    m1, _ = seq(mel, 16)
    c.tono(m1, ancho=0.25, vol=0.15, legato=0.8)
    m2, _ = seq(mel, 64)
    c.tono(m2, ancho=0.25, vol=0.14, legato=0.8, transponer=12)
    c.tono(m2, ancho=0.5, vol=0.08, legato=0.8)
    c.bateria('k...h...k...h...', 4, vol=0.15)
    c.bateria('k.h.s.h.k.k.s.h.', 8, inicio=16, vol=0.17)
    c.bateria('k...............', 4, inicio=48, vol=0.15)
    c.bateria('k.h.s.h.k.k.s.hh', 8, inicio=64, vol=0.17)
    c.eco(0.75, 0.22)
    return c


TEMAS = [
    ('1-callejon-de-medianoche', callejon),
    ('2-puerto-registro-de-noche', puerto),
    ('3-robin-hood-del-puerto', robin_hood),
    ('4-la-torre-de-codicia', torre),
    ('5-hacker-en-la-notebook', hacker),
]

if __name__ == '__main__':
    salida = os.path.join(AQUI, 'salida')
    os.makedirs(salida, exist_ok=True)
    for nombre, fn in TEMAS:
        c = fn()
        x = c.audio()
        wav = os.path.join(salida, nombre + '.wav')
        guardar(nombre, x, wav)
        # dos vueltas para escucharlo (así se nota que el loop empalma)
        mp3 = os.path.join(salida, nombre + '.mp3')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-stream_loop', '1', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '160k', mp3], check=True)
        print(nombre, f'{len(x) / 44100:.1f} s por vuelta')
