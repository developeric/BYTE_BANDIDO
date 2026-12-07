// ============================================================
//  AJUSTES DEL JUEGO (valen para todas las partidas)
//  Se guardan en el navegador (localStorage).
// ============================================================

import type { Almacen } from './engine/guardado'

export type VelocidadTexto = 'lenta' | 'normal' | 'rapida' | 'instantanea'

export interface Ajustes {
  sonido: boolean
  /** Volumen general, de 0 a 100. */
  volumen: number
  /** Volumen de la música (aparte de los efectos), de 0 a 100. */
  volumenMusica: number
  /** La música está sonando (el botón de play/pausa de arriba a la derecha). */
  musica: boolean
  /** Bips de cuando hablan los personajes. */
  voces: boolean
  velocidadTexto: VelocidadTexto
  letraGrande: boolean
  saltarPresentacion: boolean
}

export const AJUSTES_INICIALES: Ajustes = {
  sonido: true,
  volumen: 80,
  volumenMusica: 60,
  musica: true,
  voces: true,
  velocidadTexto: 'normal',
  letraGrande: false,
  saltarPresentacion: false,
}

export const VELOCIDADES: { id: VelocidadTexto; nombre: string; msPorLetra: number }[] = [
  { id: 'lenta', nombre: 'Lenta', msPorLetra: 45 },
  { id: 'normal', nombre: 'Normal', msPorLetra: 22 },
  { id: 'rapida', nombre: 'Rápida', msPorLetra: 9 },
  { id: 'instantanea', nombre: 'Instantánea', msPorLetra: 0 },
]

export function msPorLetra(v: VelocidadTexto): number {
  return VELOCIDADES.find((x) => x.id === v)?.msPorLetra ?? 22
}

const CLAVE = 'byte-bandido-ajustes'

/** Lee los ajustes; si falta algo o está roto, usa el valor inicial (nunca rompe el juego). */
export function leerAjustes(almacen: Almacen): Ajustes {
  try {
    const x = JSON.parse(almacen.getItem(CLAVE) ?? '{}') as Record<string, unknown>
    const a = { ...AJUSTES_INICIALES }
    for (const k of ['sonido', 'voces', 'letraGrande', 'saltarPresentacion', 'musica'] as const) if (typeof x[k] === 'boolean') a[k] = x[k]
    for (const k of ['volumen', 'volumenMusica'] as const) {
      const v = x[k]
      if (typeof v === 'number' && Number.isFinite(v)) a[k] = Math.min(100, Math.max(0, Math.round(v)))
    }
    if (VELOCIDADES.some((v) => v.id === x.velocidadTexto)) a.velocidadTexto = x.velocidadTexto as VelocidadTexto
    return a
  } catch {
    return { ...AJUSTES_INICIALES }
  }
}

export function guardarAjustes(almacen: Almacen, a: Ajustes): void {
  almacen.setItem(CLAVE, JSON.stringify(a))
}
