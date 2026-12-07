// ============================================================
//  SONIDOS 8 BITS: se generan con el navegador (Web Audio),
//  sin archivos. Ondas cuadradas como las consolas viejas.
// ============================================================

import type { Personaje } from './levels'

let ctx: AudioContext | null = null
let activo = true
let volumenGeneral = 0.8
let vocesActivas = true
let maestro: GainNode | null = null

export function activarSonido(si: boolean): void {
  activo = si
}

/** Volumen general de 0 a 100. */
export function ponerVolumen(v: number): void {
  volumenGeneral = Math.min(100, Math.max(0, v)) / 100
  if (maestro) maestro.gain.value = volumenGeneral
}

/** Prender o apagar solo los bips de cuando hablan los personajes. */
export function activarVoces(si: boolean): void {
  vocesActivas = si
}

/** Todo el sonido pasa por acá para que respete el volumen general. */
function salida(c: AudioContext): AudioNode {
  if (!maestro) {
    maestro = c.createGain()
    maestro.gain.value = volumenGeneral
    maestro.connect(c.destination)
  }
  return maestro
}

function contexto(): AudioContext | null {
  if (!activo || typeof window === 'undefined' || !('AudioContext' in window)) return null
  if (!ctx) ctx = new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function nota(frecuencia: number, inicio: number, duracion: number, tipo: OscillatorType = 'square', volumen = 0.05): void {
  const c = contexto()
  if (!c) return
  const osc = c.createOscillator()
  const gan = c.createGain()
  osc.type = tipo
  osc.frequency.value = frecuencia
  const t = c.currentTime + inicio
  gan.gain.setValueAtTime(volumen, t)
  gan.gain.exponentialRampToValueAtTime(0.0001, t + duracion)
  osc.connect(gan).connect(salida(c))
  osc.start(t)
  osc.stop(t + duracion + 0.02)
}

/** Un sonido que cambia de tono de forma continua (para el motor de la moto). */
function barrido(desde: number, hasta: number, inicio: number, duracion: number, tipo: OscillatorType, volumen: number): void {
  const c = contexto()
  if (!c) return
  const osc = c.createOscillator()
  const gan = c.createGain()
  osc.type = tipo
  const t = c.currentTime + inicio
  osc.frequency.setValueAtTime(desde, t)
  osc.frequency.linearRampToValueAtTime(hasta, t + duracion)
  gan.gain.setValueAtTime(0.0001, t)
  gan.gain.linearRampToValueAtTime(volumen, t + 0.05)
  gan.gain.setValueAtTime(volumen, t + duracion - 0.1)
  gan.gain.linearRampToValueAtTime(0.0001, t + duracion)
  osc.connect(gan).connect(salida(c))
  osc.start(t)
  osc.stop(t + duracion + 0.02)
}

/** "Voz" de cada personaje: el tono y el tipo de onda de sus bips al hablar. */
const VOCES: Record<Personaje, { frecuencia: number; tipo: OscillatorType; variacion: number }> = {
  skitch: { frecuencia: 520, tipo: 'square', variacion: 60 },
  selecta: { frecuencia: 380, tipo: 'triangle', variacion: 40 },
  bit: { frecuencia: 1300, tipo: 'square', variacion: 250 },
  prestado: { frecuencia: 260, tipo: 'sawtooth', variacion: 30 },
  coimas: { frecuencia: 300, tipo: 'sawtooth', variacion: 40 },
  marga: { frecuencia: 460, tipo: 'triangle', variacion: 50 },
  rosa: { frecuencia: 430, tipo: 'triangle', variacion: 30 },
  tito: { frecuencia: 340, tipo: 'square', variacion: 40 },
  vera: { frecuencia: 600, tipo: 'triangle', variacion: 70 },
  indice: { frecuencia: 220, tipo: 'square', variacion: 25 },
  guardia: { frecuencia: 200, tipo: 'triangle', variacion: 20 },
  developeric: { frecuencia: 470, tipo: 'square', variacion: 90 },
  narrador: { frecuencia: 900, tipo: 'sine', variacion: 0 },
  gato: { frecuencia: 560, tipo: 'sawtooth', variacion: 120 },
  codicia: { frecuencia: 180, tipo: 'sawtooth', variacion: 20 },
  lalo: { frecuencia: 280, tipo: 'triangle', variacion: 35 },
  mamba: { frecuencia: 330, tipo: 'square', variacion: 15 },
}

export const sonido = {
  /** Tecla de la notebook. */
  tecla: () => nota(1100 + Math.random() * 300, 0, 0.018, 'square', 0.012),
  borrar: () => nota(700, 0, 0.025, 'square', 0.012),
  enter: () => {
    nota(900, 0, 0.03, 'square', 0.02)
    nota(600, 0.03, 0.04, 'square', 0.02)
  },
  /** Un bip de voz por cada letra que aparece en el diálogo. */
  voz: (quien: Personaje, letra: string) => {
    if (!vocesActivas) return
    const v = VOCES[quien]
    const desplazamiento = ((letra.toLowerCase().charCodeAt(0) % 7) - 3) * (v.variacion / 3)
    nota(v.frecuencia + desplazamiento, 0, quien === 'narrador' ? 0.02 : 0.045, v.tipo, quien === 'narrador' ? 0.008 : 0.028)
  },
  dialogo: () => nota(660, 0, 0.03, 'square', 0.02),
  acierto: () => {
    nota(784, 0, 0.08)
    nota(1047, 0.08, 0.14)
  },
  error: () => {
    nota(196, 0, 0.12, 'sawtooth', 0.05)
    nota(147, 0.1, 0.18, 'sawtooth', 0.05)
  },
  moneda: () => {
    nota(988, 0, 0.06)
    nota(1319, 0.06, 0.2)
  },
  nivel: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.1, 0.16)),
  sirena: () => {
    for (let i = 0; i < 4; i++) {
      nota(880, i * 0.3, 0.15, 'square', 0.04)
      nota(660, i * 0.3 + 0.15, 0.15, 'square', 0.04)
    }
  },
  clic: () => nota(440, 0, 0.03, 'square', 0.03),
  /** Jingle de la presentación de Developeric Games. */
  presentacion: () => {
    ;[392, 523, 659, 784].forEach((f, i) => nota(f, 0.2 + i * 0.12, 0.14, 'square', 0.035))
    nota(1047, 0.75, 0.45, 'triangle', 0.05)
  },
  /** La moto de Developeric llegando: arranca, acelera en el willy y frena. */
  motoLlega: () => {
    barrido(70, 110, 0, 0.5, 'sawtooth', 0.035)
    barrido(110, 190, 0.5, 1.1, 'sawtooth', 0.04)
    barrido(190, 60, 1.6, 0.7, 'sawtooth', 0.03)
  },
  /** La moto yéndose. */
  motoSeVa: () => {
    barrido(70, 150, 0.2, 0.5, 'sawtooth', 0.035)
    barrido(150, 220, 0.7, 0.9, 'sawtooth', 0.04)
  },
  /** El logo de la presentación se desarma en código (lluvia de bips agudos). */
  desarmarCodigo: () => {
    for (let i = 0; i < 22; i++) nota(700 + ((i * 263) % 900), i * 0.055, 0.025, 'square', 0.014)
    barrido(600, 90, 0.1, 1.2, 'triangle', 0.025)
  },
  /** Algo pasa fuera de cámara: un golpe sordo en la oscuridad. */
  apagon: () => {
    barrido(220, 40, 0.35, 0.5, 'sawtooth', 0.05)
    nota(55, 0.4, 0.6, 'triangle', 0.08)
  },
  /** Developeric tecleando en su notebook. */
  tecleo: () => {
    for (let i = 0; i < 6; i++) nota(1000 + ((i * 137) % 400), i * 0.06, 0.018, 'square', 0.012)
  },
}
