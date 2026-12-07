// ============================================================
//  MÚSICA DEL JUEGO
//  Los temas son MP3 en public/musica (se generan con
//  herramientas/musica). Suenan con Web Audio para que el loop
//  empalme sin cortes. El tema "La Torre de Codicia" es solo del
//  menú; en el juego rotan los otros cinco (cada uno da 2 vueltas
//  y pasa al siguiente). Los navegadores no dejan sonar nada hasta
//  que el jugador toca algo: por eso la música arranca con el
//  primer clic o tecla.
// ============================================================

import { create } from 'zustand'

export interface Tema {
  id: string
  titulo: string
  archivo: string
  /** Duración exacta de una vuelta (para que el loop empalme). */
  segundos: number
}

const T = (id: string, titulo: string, segundos: number): Tema => ({ id, titulo, archivo: `musica/${id}.mp3`, segundos })

export const TEMA_MENU = T('la-torre-de-codicia', 'La Torre de Codicia', 1_824_827 / 44_100)
export const TEMAS_JUEGO: readonly Tema[] = [
  T('puerto-registro-de-noche', 'Puerto Registro de noche', 2_228_210 / 44_100),
  T('hacker-en-la-notebook', 'Hacker en la notebook', 45),
  T('red-oscura', 'Red oscura', 1_924_363 / 44_100),
  T('contrasena', 'Contraseña', 58.775_510_204_081_63),
  T('servidor-a-medianoche', 'Servidor a medianoche', 48),
]

export type ListaMusica = 'menu' | 'juego'
/** En el menú se puede pasar a los temas del juego; en el juego no suena el del menú. */
const LISTAS: Record<ListaMusica, readonly Tema[]> = { menu: [TEMA_MENU, ...TEMAS_JUEGO], juego: TEMAS_JUEGO }
/** Cuántas vueltas da un tema del juego antes de pasar al siguiente. */
const VUELTAS = 2
const FUNDIDO = 0.8

// ---------------- Motor (Web Audio) ----------------

let ctx: AudioContext | null = null
let maestro: GainNode | null = null
let actual: { fuente: AudioBufferSourceNode; ganancia: GainNode; desde: number; tema: Tema } | null = null
const buffers = new Map<string, Promise<AudioBuffer>>()
let volumenFinal = 0.48

function base(): string {
  return import.meta.env.BASE_URL ?? './'
}

function cargar(tema: Tema): Promise<AudioBuffer> {
  let p = buffers.get(tema.id)
  if (!p && ctx) {
    const c = ctx
    p = fetch(`${base()}${tema.archivo}`)
      .then((r) => {
        if (!r.ok) throw new Error(`No se encontró ${tema.archivo}`)
        return r.arrayBuffer()
      })
      .then((datos) => c.decodeAudioData(datos))
    p.catch(() => buffers.delete(tema.id))
    buffers.set(tema.id, p)
  }
  return p ?? Promise.reject(new Error('Sin audio'))
}

async function sonar(tema: Tema): Promise<void> {
  if (!ctx || !maestro) return
  const c = ctx
  let buffer: AudioBuffer
  try {
    buffer = await cargar(tema)
  } catch {
    return
  }
  // Si mientras cargaba se pidió otro tema, este ya no va.
  if (useMusica.getState().tema.id !== tema.id) return
  const viejo = actual
  if (viejo) {
    viejo.ganancia.gain.cancelScheduledValues(c.currentTime)
    viejo.ganancia.gain.setValueAtTime(viejo.ganancia.gain.value, c.currentTime)
    viejo.ganancia.gain.linearRampToValueAtTime(0, c.currentTime + FUNDIDO)
    viejo.fuente.stop(c.currentTime + FUNDIDO + 0.05)
  }
  const fuente = c.createBufferSource()
  fuente.buffer = buffer
  fuente.loop = true
  fuente.loopStart = 0
  fuente.loopEnd = Math.min(tema.segundos, buffer.duration)
  const ganancia = c.createGain()
  ganancia.gain.setValueAtTime(0, c.currentTime)
  ganancia.gain.linearRampToValueAtTime(1, c.currentTime + FUNDIDO)
  fuente.connect(ganancia).connect(maestro)
  fuente.start()
  actual = { fuente, ganancia, desde: c.currentTime, tema }
  // Precarga el siguiente para que el cambio sea instantáneo
  const { lista, indice } = useMusica.getState()
  const sig = LISTAS[lista][(indice + 1) % LISTAS[lista].length]
  void cargar(sig).catch(() => undefined)
}

/** Cada segundo: en el juego, cuando el tema dio sus vueltas, pasa al siguiente. */
function vigilar(): void {
  window.setInterval(() => {
    const e = useMusica.getState()
    if (!ctx || !actual || e.lista !== 'juego' || !e.sonando) return
    if (ctx.currentTime - actual.desde >= actual.tema.segundos * VUELTAS - FUNDIDO) e.siguiente()
  }, 1000)
}

function aplicarVolumen(): void {
  if (!ctx || !maestro) return
  maestro.gain.setTargetAtTime(volumenFinal, ctx.currentTime, 0.05)
}

// ---------------- Estado para la interfaz ----------------

interface EstadoMusica {
  lista: ListaMusica
  indice: number
  tema: Tema
  /** El jugador quiere que suene (botón play/pausa). */
  sonando: boolean
  /** El navegador ya dejó reproducir audio (hubo un clic o tecla). */
  habilitada: boolean
  ponerLista: (l: ListaMusica) => void
  siguiente: () => void
  anterior: () => void
  alternar: () => void
  habilitar: () => void
  /** Volumen real de la música: general × música (0 si el sonido está apagado). */
  volumen: (sonido: boolean, general: number, musica: number) => void
  /** Al cargar los ajustes: si el jugador la había pausado, arranca pausada. */
  preferencia: (suena: boolean) => void
}

function irA(lista: ListaMusica, indice: number): void {
  const temas = LISTAS[lista]
  const i = ((indice % temas.length) + temas.length) % temas.length
  useMusica.setState({ lista, indice: i, tema: temas[i] })
  if (useMusica.getState().habilitada && useMusica.getState().sonando) void sonar(temas[i])
}

/** Recuerda el último tema del juego para volver a él después de pasar por el menú. */
let ultimoDelJuego = 0

export const useMusica = create<EstadoMusica>((set, get) => ({
  lista: 'menu',
  indice: 0,
  tema: TEMA_MENU,
  sonando: true,
  habilitada: false,
  ponerLista: (l) => {
    if (get().lista === l) return
    if (get().lista === 'juego') ultimoDelJuego = get().indice
    irA(l, l === 'juego' ? ultimoDelJuego : 0)
  },
  siguiente: () => irA(get().lista, get().indice + 1),
  anterior: () => irA(get().lista, get().indice - 1),
  alternar: () => {
    const sonando = !get().sonando
    set({ sonando })
    if (!ctx) return
    if (sonando) {
      void ctx.resume()
      if (!actual || actual.tema.id !== get().tema.id) void sonar(get().tema)
    } else {
      void ctx.suspend()
    }
  },
  habilitar: () => {
    if (get().habilitada || typeof window === 'undefined' || !('AudioContext' in window)) return
    ctx = new AudioContext()
    maestro = ctx.createGain()
    maestro.gain.value = volumenFinal
    maestro.connect(ctx.destination)
    vigilar()
    set({ habilitada: true })
    if (get().sonando) void sonar(get().tema)
    else void ctx.suspend()
  },
  volumen: (sonido, general, musica) => {
    volumenFinal = sonido ? (general / 100) * (musica / 100) : 0
    aplicarVolumen()
  },
  preferencia: (suena) => {
    set({ sonando: suena })
    if (ctx && !suena) void ctx.suspend()
  },
}))

/** La música arranca con el primer clic o tecla del jugador (regla de los navegadores). */
export function escucharPrimerToque(): () => void {
  const habilitar = () => useMusica.getState().habilitar()
  window.addEventListener('pointerdown', habilitar, { once: true })
  window.addEventListener('keydown', habilitar, { once: true })
  return () => {
    window.removeEventListener('pointerdown', habilitar)
    window.removeEventListener('keydown', habilitar)
  }
}
