"""
Mini sintetizador estilo NES (chiptune) para la música de BYTE BANDIDO.
Canales como la consola: dos pulsos (onda cuadrada con ancho variable),
un triángulo (bajos) y ruido (batería). Todo se escribe con texto:

    'A4:1 C5:.5 r:.5'  →  La4 una negra, Do5 una corchea, silencio de corchea

Necesita numpy. Para exportar a MP3/OGG, ffmpeg.
"""
import numpy as np

SR = 44100
NOTAS = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6,
         'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def midi(n):
    """'A4' → 69"""
    nombre, octava = n[:-1], int(n[-1])
    return 12 * (octava + 1) + NOTAS[nombre]


def frec(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def seq(texto, inicio=0.0):
    """Texto de notas → lista de (beat_inicio, duración, midi o None)."""
    t = inicio
    out = []
    for tok in texto.split():
        n, d = tok.split(':')
        d = float(d)
        out.append((t, d, None if n == 'r' else midi(n)))
        t += d
    return out, t


class Cancion:
    def __init__(self, bpm, beats):
        self.bpm = bpm
        self.seg_por_beat = 60.0 / bpm
        self.n = int(beats * self.seg_por_beat * SR) + SR  # 1 s de cola
        self.largo_loop = int(beats * self.seg_por_beat * SR)
        self.mezcla = np.zeros(self.n)

    def _pos(self, beat):
        return int(beat * self.seg_por_beat * SR)

    def tono(self, notas, onda='pulso', ancho=0.5, vol=0.2, ataque=0.005, caida=0.08, sostener=0.7,
             legato=0.9, vibrato=0.0, desliz=0.0, transponer=0):
        for (b, d, m) in notas:
            if m is None:
                continue
            m += transponer
            ini = self._pos(b)
            largo = max(1, int(d * legato * self.seg_por_beat * SR))
            t = np.arange(largo) / SR
            f = frec(m) * (1 + vibrato * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 3, 0, 1))
            if desliz:
                f = f * (2 ** (desliz * np.exp(-t * 30) / 12))
            fase = np.cumsum(f) / SR % 1.0
            if onda == 'pulso':
                w = np.where(fase < ancho, 1.0, -1.0)
            elif onda == 'triangulo':
                # triángulo "escalonado" de 16 niveles como el de la NES
                tri = 1 - 4 * np.abs(fase - 0.5)
                w = np.round(tri * 7.5) / 7.5
            elif onda == 'sierra':
                w = 2 * fase - 1
            elif onda == 'seno':  # sub-grave redondo, para los temas suaves
                w = np.sin(2 * np.pi * fase)
            env = np.ones(largo)
            a = max(1, int(ataque * SR))
            env[:a] = np.linspace(0, 1, a)
            c = int(caida * SR)
            if c > 0 and a + c < largo:
                env[a:a + c] = np.linspace(1, sostener, c)
                env[a + c:] = sostener
            r = min(largo, int(0.012 * SR))
            env[-r:] *= np.linspace(1, 0, r)
            fin = min(self.n, ini + largo)
            self.mezcla[ini:fin] += (w * env * vol)[:fin - ini]

    def bateria(self, patron, compases, inicio=0.0, paso=0.25, vol=0.25):
        """patron: texto de 16 pasos por compás, con k (bombo), s (caja), h (hi-hat), o (hat abierto), . silencio"""
        rng = np.random.default_rng(7)
        for c in range(compases):
            for i, x in enumerate(patron.replace(' ', '')):
                b = inicio + c * len(patron.replace(' ', '')) * paso + i * paso
                ini = self._pos(b)
                if x == 'k':
                    largo = int(0.16 * SR)
                    t = np.arange(largo) / SR
                    f = 140 * np.exp(-t * 25) + 45
                    w = np.where((np.cumsum(f) / SR % 1) < 0.5, 1.0, -1.0) * np.exp(-t * 18)
                    w = w * 1.0
                elif x == 's':
                    largo = int(0.14 * SR)
                    t = np.arange(largo) / SR
                    w = rng.uniform(-1, 1, largo) * np.exp(-t * 22) * 0.8
                    w += np.where((t * 190 % 1) < 0.5, 1, -1) * np.exp(-t * 40) * 0.4
                elif x in 'ho':
                    largo = int((0.03 if x == 'h' else 0.12) * SR)
                    t = np.arange(largo) / SR
                    ruido = rng.uniform(-1, 1, largo)
                    ruido = ruido - np.convolve(ruido, np.ones(4) / 4, 'same')  # más agudo
                    w = ruido * np.exp(-t * (90 if x == 'h' else 25)) * 0.6
                else:
                    continue
                fin = min(self.n, ini + largo)
                self.mezcla[ini:fin] += (w * vol)[:fin - ini]

    def eco(self, retardo_beats=0.75, cantidad=0.25):
        d = self._pos(retardo_beats)
        salida = self.mezcla.copy()
        salida[d:] += self.mezcla[:-d] * cantidad
        salida[2 * d:] += self.mezcla[:-2 * d] * cantidad * 0.5
        self.mezcla = salida

    def suavizar(self, corte=3000, graves_db=4.0):
        """Le saca brillo a los agudos (filtro pasa-bajos) y realza los graves."""
        from scipy.signal import butter, sosfilt
        sos = butter(4, corte, 'low', fs=SR, output='sos')
        x = sosfilt(sos, self.mezcla)
        if graves_db:
            sub = sosfilt(butter(2, 160, 'low', fs=SR, output='sos'), x)
            x = x + sub * (10 ** (graves_db / 20) - 1)
        self.mezcla = x

    def audio(self, loop=True):
        x = self.mezcla
        if loop:
            # lo que sobra después del final (ecos, colas) se suma al principio: el loop no se corta
            cuerpo = x[:self.largo_loop].copy()
            cola = x[self.largo_loop:]
            cuerpo[:len(cola)] += cola
            x = cuerpo
        # todos los temas con el mismo volumen percibido, y un poco de saturación "a consola"
        x = x / max(1e-9, np.sqrt(np.mean(x ** 2))) * 0.2
        x = np.tanh(x * 1.6) / 1.6
        x = x / max(1e-9, np.max(np.abs(x))) * 0.89 if np.max(np.abs(x)) > 0.89 else x
        return x


def arpegio(acordes, figura, paso=0.25, beats_por_acorde=4, inicio=0.0):
    """acordes: lista de listas de notas ('A3 C4 E4'); figura: índices, p. ej. [0,1,2,1]"""
    texto = []
    for acorde in acordes:
        notas = acorde.split()
        for i in range(int(beats_por_acorde / paso)):
            texto.append(f'{notas[figura[i % len(figura)] % len(notas)]}:{paso}')
    return seq(' '.join(texto), inicio)[0]


def guardar(nombre, x, ruta_wav):
    import wave
    datos = (x * 32767).astype(np.int16)
    with wave.open(ruta_wav, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(datos.tobytes())
