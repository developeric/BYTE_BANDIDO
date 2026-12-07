// Creación de la partida y preguntas sobre su estado (nivel actual, desbloqueos, objetivo, precios).

import { niveles } from '../../levels'
import type { Nivel, Opcion, Paso } from '../../levels'
import { multiplicadorPrecio } from '../honor'
import { PRECIOS } from '../tienda'
import { META_BARRIO, PORCENTAJE_INVISIBLE } from './reglas'
import type { Partida, TonoPiel } from './tipos'

export function nuevaPartida(tono: TonoPiel): Partida {
  return {
    version: 1,
    tono,
    buzo: 'violeta',
    buzosComprados: ['violeta'],
    nivel: 0,
    paso: 0,
    completados: [],
    botin: 0,
    barrio: 0,
    honor: 0,
    sospecha: 0,
    elecciones: {},
    pistas: {},
    guantes: 0,
    perdonadoEnPaso: false,
    erroresPaso: 0,
    erroresNivel: 0,
    rejugando: false,
    robos: [],
    atrapadas: 0,
    sonido: true,
  }
}

export function buscarNivel(id: number): Nivel {
  const n = niveles.find((x) => x.id === id)
  if (!n) throw new Error(`No existe el nivel ${id}`)
  return n
}

export function nivelTerminado(p: Partida): boolean {
  return p.paso >= buscarNivel(p.nivel).pasos.length
}

export function pasoActual(p: Partida): Paso | null {
  const n = buscarNivel(p.nivel)
  return p.paso < n.pasos.length ? n.pasos[p.paso] : null
}

export function opcionElegida(p: Partida, nivelId = p.nivel): Opcion | null {
  const id = p.elecciones[String(nivelId)]
  if (!id) return null
  for (const paso of buscarNivel(nivelId).pasos) {
    if (paso.tipo === 'eleccion') {
      const o = paso.opciones.find((x) => x.id === id)
      if (o) return o
    }
  }
  return null
}

/** Reemplaza {variables} con los datos de la opción elegida en el nivel. */
export function rellenar(texto: string, p: Partida): string {
  const vars = opcionElegida(p)?.vars ?? {}
  return texto.replace(/\{(\w+)\}/g, (todo, clave: string) => (clave in vars ? String(vars[clave]) : todo))
}

/** El Golpe 0 (tutorial) siempre se puede jugar y no bloquea a los demás. */
export const ID_TUTORIAL = 0

/** Niveles disponibles: el tutorial, los completados y el primer golpe sin completar. */
export function nivelDesbloqueado(p: Partida, id: number): boolean {
  if (id === ID_TUTORIAL || p.completados.includes(id)) return true
  const primero = niveles.find((n) => n.id !== ID_TUTORIAL && !p.completados.includes(n.id))
  return primero?.id === id
}

export function porcentajeBarrio(p: Partida): number {
  return Math.max(0, Math.min(100, Math.round((p.barrio / META_BARRIO) * 100)))
}

export function formatoPlata(n: number): string {
  const signo = n < 0 ? '-' : ''
  return `${signo}$${Math.abs(Math.round(n)).toLocaleString('es-AR')}`
}

/** El objetivo del paso actual, listo para mostrar. */
export function objetivoActual(p: Partida): string {
  const paso = pasoActual(p)
  if (!paso) return 'Golpe terminado.'
  switch (paso.tipo) {
    case 'consulta':
    case 'codigo':
      return rellenar(paso.objetivo, p)
    case 'eleccion':
      return `${paso.pregunta} Abrí la app Objetivos del celular y elegí.`
    case 'pregunta':
      return `${paso.pregunta} Respondé en la pizarra.`
    case 'transferencia': {
      const o = opcionElegida(p)
      const regla =
        o?.etiqueta === 'sobra'
          ? `A ${o.nombre} le sobra la plata: para que no se dé cuenta, no te lleves más del ${PORCENTAJE_INVISIBLE} % del saldo.`
          : `A ${o?.nombre ?? 'esa persona'} le podés sacar hasta todo el saldo… pero lo necesita.`
      return `${rellenar(paso.objetivo, p)} ${regla}`
    }
  }
}

export function pistasDisponibles(p: Partida): string[] {
  const paso = pasoActual(p)
  if (!paso || paso.tipo === 'eleccion' || paso.tipo === 'pregunta') return []
  return paso.pistas.map((x) => rellenar(x, p))
}

export function pistasVistas(p: Partida): number {
  return p.pistas[`${p.nivel}-${p.paso}`] ?? 0
}

export function precioPista(p: Partida): number | null {
  const vistas = pistasVistas(p)
  if (pistasDisponibles(p).length === 0 || vistas >= 3) return null
  return Math.round(PRECIOS.pistas[vistas] * multiplicadorPrecio(p.honor))
}

export function precioTienda(p: Partida, base: number): number {
  return Math.round(base * multiplicadorPrecio(p.honor))
}

/** Siguiente nivel a jugar (el primero sin completar) o null si se terminó el acto. */
export function siguienteNivel(p: Partida): number | null {
  const n = niveles.find((x) => !p.completados.includes(x.id))
  return n ? n.id : null
}
