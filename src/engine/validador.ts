// ============================================================
//  VALIDADOR
//  Decide si la consulta del jugador resuelve el nivel.
//
//  Regla de oro del guión: se comparan los RESULTADOS, no el
//  texto. Estas dos consultas son igual de correctas:
//      SELECT direccion, valor FROM casas;
//      select valor,direccion from   casas
//  porque devuelven los mismos datos.
// ============================================================

import type { SqlJsStatic, SqlValue } from 'sql.js'
import { crearBaseLimpia, ejecutarConsulta } from '../db/motor'
import type { ResultadoConsulta } from '../db/motor'

export type TipoVeredicto = 'correcto' | 'vacia' | 'error_sintaxis' | 'incorrecto'

export interface Veredicto {
  tipo: TipoVeredicto
  /** Mensaje en español, listo para mostrarle al jugador. */
  mensaje: string
  /** Lo que devolvió la consulta del jugador (null si falló o estaba vacía). */
  resultado: ResultadoConsulta | null
}

/** Por qué dos resultados no coinciden (null = coinciden). */
export type Diferencia = 'columnas' | 'faltan_filas' | 'sobran_filas' | 'contenido' | 'orden' | null

// ---------- Comparación de resultados ----------

/** Convierte un valor en un texto único para poder compararlo (distingue 1 de '1'). */
function claveValor(valor: SqlValue): string {
  if (valor === null) return 'null'
  if (typeof valor === 'number') return `n:${valor}`
  if (typeof valor === 'string') return `s:${valor}`
  return `b:${Array.from(valor).join(',')}`
}

/**
 * Deja un resultado en una forma "canónica": columnas en minúsculas y ordenadas
 * por nombre, y cada fila ya convertida a una clave de texto.
 * Así el orden de las columnas no importa (SELECT a, b  =  SELECT b, a).
 */
function normalizar(resultado: ResultadoConsulta): { columnas: string[]; claves: string[] } {
  const orden = resultado.columnas
    .map((nombre, indice) => ({ nombre: nombre.trim().toLowerCase(), indice }))
    .sort((a, b) => (a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : a.indice - b.indice))

  return {
    columnas: orden.map((c) => c.nombre),
    claves: resultado.filas.map((fila) => JSON.stringify(orden.map((c) => claveValor(fila[c.indice])))),
  }
}

/**
 * Compara el resultado del jugador con el de la solución.
 * - Las columnas deben tener los mismos nombres (en cualquier orden).
 * - Las filas deben ser las mismas (con repeticiones incluidas).
 * - El orden de las filas solo importa si `ordenImporta` es true.
 */
export function compararResultados(jugador: ResultadoConsulta, solucion: ResultadoConsulta, ordenImporta: boolean): Diferencia {
  const a = normalizar(jugador)
  const b = normalizar(solucion)

  if (a.columnas.length !== b.columnas.length || a.columnas.some((nombre, i) => nombre !== b.columnas[i])) {
    return 'columnas'
  }
  if (a.claves.length < b.claves.length) return 'faltan_filas'
  if (a.claves.length > b.claves.length) return 'sobran_filas'

  const mismasFilasEnElMismoOrden = a.claves.every((clave, i) => clave === b.claves[i])
  if (ordenImporta && mismasFilasEnElMismoOrden) return null

  const aOrdenado = [...a.claves].sort()
  const bOrdenado = [...b.claves].sort()
  const mismasFilas = aOrdenado.every((clave, i) => clave === bOrdenado[i])

  if (!mismasFilas) return 'contenido'
  return ordenImporta ? 'orden' : null
}

const MENSAJES_DIFERENCIA: Record<Exclude<Diferencia, null>, string> = {
  columnas: 'Las columnas de tu resultado no son las que pide el golpe. Releé el objetivo.',
  faltan_filas: 'Te faltan filas: tu consulta trajo menos de las que necesita el golpe.',
  sobran_filas: 'Te sobran filas: tu consulta trajo más de las que necesita el golpe.',
  contenido: 'Trajiste la cantidad correcta de filas, pero no son las que busca el golpe.',
  orden: 'Las filas son las correctas, pero el orden no es el que pide el golpe.',
}

// ---------- Errores de SQLite explicados en español ----------

/** Traduce los errores más comunes de SQLite a algo que entienda un principiante. */
export function explicarError(mensajeOriginal: string): string {
  const tabla = /no such table: (.+)/i.exec(mensajeOriginal)
  if (tabla) return `La tabla "${tabla[1]}" no existe. Revisá cómo se escribe en el esquema. (${mensajeOriginal})`

  const columna = /no such column: (.+)/i.exec(mensajeOriginal)
  if (columna) return `La columna "${columna[1]}" no existe en esa tabla. Revisá el esquema. (${mensajeOriginal})`

  if (/syntax error/i.test(mensajeOriginal) || /incomplete input/i.test(mensajeOriginal)) {
    return `Hay un error de escritura: revisá las comas, las comillas y que las palabras estén bien puestas. (${mensajeOriginal})`
  }
  return `Tu consulta tiene un error. (${mensajeOriginal})`
}

function textoDelError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

// ---------- Validación de una consulta ----------

/** Lo que se espera de una consulta: la solución escondida y cómo compararla. */
export interface Esperado {
  solucion: string
  ordenImporta: boolean
  /** Para consultas que modifican datos: SELECT que revisa cómo quedó la base. */
  verificacion?: string
}

/**
 * Corre la consulta del jugador y la solución, cada una sobre una copia
 * limpia de la base, y las compara.
 */
export function validarConsulta(SQL: SqlJsStatic, esperado: Esperado, consultaJugador: string): Veredicto {
  if (consultaJugador.trim() === '') {
    return { tipo: 'vacia', mensaje: 'Escribí una consulta antes de ejecutar.', resultado: null }
  }

  const dbJugador = crearBaseLimpia(SQL)
  const dbSolucion = crearBaseLimpia(SQL)
  try {
    // Si la solución falla, es un error del juego (no del jugador): que se note.
    const esperadoRes = ejecutarConsulta(dbSolucion, esperado.solucion)

    let obtenido: ResultadoConsulta
    try {
      obtenido = ejecutarConsulta(dbJugador, consultaJugador)
    } catch (error) {
      return { tipo: 'error_sintaxis', mensaje: explicarError(textoDelError(error)), resultado: null }
    }

    if (esperado.verificacion) {
      const esperadoFinal = ejecutarConsulta(dbSolucion, esperado.verificacion)
      let obtenidoFinal: ResultadoConsulta
      try {
        obtenidoFinal = ejecutarConsulta(dbJugador, esperado.verificacion)
      } catch {
        return { tipo: 'incorrecto', mensaje: 'Tu consulta dejó la base en un estado que no permite revisar el golpe.', resultado: obtenido }
      }
      const diferencia = compararResultados(obtenidoFinal, esperadoFinal, esperado.ordenImporta)
      return diferencia === null
        ? { tipo: 'correcto', mensaje: '¡Golpe limpio! La base quedó justo como se necesitaba.', resultado: obtenido }
        : { tipo: 'incorrecto', mensaje: 'La base no quedó como pide el golpe. Revisá tu consulta.', resultado: obtenido }
    }

    if (obtenido.columnas.length === 0) {
      return { tipo: 'incorrecto', mensaje: 'Tu consulta no devolvió ninguna tabla. Para mirar datos se empieza con SELECT.', resultado: obtenido }
    }

    const diferencia = compararResultados(obtenido, esperadoRes, esperado.ordenImporta)
    return diferencia === null
      ? { tipo: 'correcto', mensaje: '¡Golpe limpio! Tu consulta devuelve justo lo que se necesitaba.', resultado: obtenido }
      : { tipo: 'incorrecto', mensaje: MENSAJES_DIFERENCIA[diferencia], resultado: obtenido }
  } finally {
    dbJugador.close()
    dbSolucion.close()
  }
}

/** Ejecuta una consulta libre (para explorar) sobre una copia limpia. Lanza error si el SQL está mal. */
export function consultaLibre(SQL: SqlJsStatic, sql: string): ResultadoConsulta {
  const db = crearBaseLimpia(SQL)
  try {
    return ejecutarConsulta(db, sql)
  } finally {
    db.close()
  }
}

/** Primer valor de la primera fila (por ejemplo, un código o un saldo). null si no hay filas. */
export function primerValor(SQL: SqlJsStatic, sql: string): SqlValue {
  const r = consultaLibre(SQL, sql)
  return r.filas.length > 0 ? r.filas[0][0] : null
}

export { textoDelError }
