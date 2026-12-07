import { describe, expect, it } from 'vitest'
import { AJUSTES_INICIALES, guardarAjustes, leerAjustes, msPorLetra } from './ajustes'

function almacen(inicial: Record<string, string> = {}) {
  const datos = { ...inicial }
  return {
    datos,
    getItem: (k: string) => datos[k] ?? null,
    setItem: (k: string, v: string) => void (datos[k] = v),
    removeItem: (k: string) => void delete datos[k],
  }
}

describe('ajustes', () => {
  it('sin nada guardado usa los valores iniciales', () => {
    expect(leerAjustes(almacen())).toEqual(AJUSTES_INICIALES)
  })
  it('guarda y vuelve a leer lo mismo', () => {
    const a = almacen()
    const nuevos = { sonido: false, volumen: 35, volumenMusica: 20, musica: false, voces: false, velocidadTexto: 'rapida' as const, letraGrande: true, saltarPresentacion: true }
    guardarAjustes(a, nuevos)
    expect(leerAjustes(a)).toEqual(nuevos)
  })
  it('ignora datos rotos o fuera de rango sin romper el juego', () => {
    expect(leerAjustes(almacen({ 'byte-bandido-ajustes': '{no es json' }))).toEqual(AJUSTES_INICIALES)
    const a = leerAjustes(almacen({ 'byte-bandido-ajustes': JSON.stringify({ volumen: 900, velocidadTexto: 'turbo', voces: 'si', sonido: false }) }))
    expect(a.volumen).toBe(100)
    expect(a.velocidadTexto).toBe('normal')
    expect(a.voces).toBe(true)
    expect(a.sonido).toBe(false)
  })
  it('la velocidad instantánea no espera entre letras', () => {
    expect(msPorLetra('instantanea')).toBe(0)
    expect(msPorLetra('lenta')).toBeGreaterThan(msPorLetra('normal'))
    expect(msPorLetra('normal')).toBeGreaterThan(msPorLetra('rapida'))
  })
})
