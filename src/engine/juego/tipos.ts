// Tipos de la partida y de lo que devuelve cada acción.

import type { LineaDialogo } from '../../levels'
import type { ResultadoConsulta } from '../../db/motor'
import type { Buzo } from '../tienda'

export type TonoPiel = 'claro' | 'oscuro'

export interface Robo {
  nivel: number
  victima: string
  monto: number
  /** necesita / sobra (robo bancario), caja (caja fuerte), dilema (decisión). */
  tipo: 'necesita' | 'sobra' | 'caja' | 'dilema'
  honor: number
}

export interface Partida {
  version: 1
  tono: TonoPiel
  buzo: Buzo
  buzosComprados: Buzo[]
  /** Id del nivel en curso. */
  nivel: number
  /** Índice del paso en curso dentro del nivel. Si es igual a la cantidad de pasos, el nivel terminó. */
  paso: number
  completados: number[]
  botin: number
  barrio: number
  honor: number
  sospecha: number
  /** Opción elegida en cada nivel (clave: id del nivel). */
  elecciones: Record<string, string>
  /** Cuántas pistas se compraron en cada paso (clave: "nivel-paso"). */
  pistas: Record<string, number>
  /** Niveles que quedan con guantes silenciosos. */
  guantes: number
  perdonadoEnPaso: boolean
  erroresPaso: number
  erroresNivel: number
  /** true si se está repitiendo un nivel ya ganado: no suma plata ni honor. */
  rejugando: boolean
  robos: Robo[]
  atrapadas: number
  sonido: boolean
  /** Lo que el jugador anotó en la app Notas del celular (las partidas viejas no lo tienen). */
  notas?: Nota[]
}

export interface Nota {
  id: number
  texto: string
  /** Golpe en el que se escribió. */
  golpe: number
}

export type LineaTerminal =
  | { tipo: 'entrada'; texto: string }
  | { tipo: 'texto'; texto: string }
  | { tipo: 'ok'; texto: string }
  | { tipo: 'error'; texto: string }
  | { tipo: 'tabla'; resultado: ResultadoConsulta }

export type Efecto = 'acierto' | 'error' | 'atrapado' | 'dinero' | 'paso' | 'nivel' | 'limpiar' | 'teclado' | 'pista' | 'apagon'

export interface ResumenNivel {
  nivel: number
  titulo: string
  botinFijo: number
  bonus: number
  sinErrores: boolean
  rejugando: boolean
  /** El golpe terminó con Skitch atrapado (trampa de la historia). */
  trampa?: boolean
}

export interface Resultado {
  partida: Partida
  salida: LineaTerminal[]
  dialogo: LineaDialogo[]
  efectos: Efecto[]
  resumen?: ResumenNivel
  /** Pista recién comprada (la trae Developeric). */
  pista?: { numero: number; texto: string }
  /** Dato importante recién descubierto: el celular sugiere guardarlo en Notas. */
  notaSugerida?: string
}
