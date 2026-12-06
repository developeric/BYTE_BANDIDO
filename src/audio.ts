// ============================================================
//  SONIDOS 8 BITS: se generan con el navegador (Web Audio),
//  sin archivos. Ondas cuadradas como las consolas viejas.
// ============================================================

let ctx: AudioContext | null = null
let activo = true

export function activarSonido(si: boolean): void {
  activo = si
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
  osc.connect(gan).connect(c.destination)
  osc.start(t)
  osc.stop(t + duracion + 0.02)
}

export const sonido = {
  tecla: () => nota(1200, 0, 0.02, 'square', 0.015),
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
}
