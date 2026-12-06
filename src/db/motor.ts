// ============================================================
//  MOTOR SQL
//  Aquí vive todo lo que "habla" con sql.js (SQLite dentro del
//  navegador). El resto del juego NO toca sql.js directamente:
//  siempre pasa por estas funciones.
// ============================================================

import initSqlJs from 'sql.js'
import type { Database, SqlJsStatic, SqlValue } from 'sql.js'
import esquemaSql from './schema.sql?raw'
import { cargarDatos } from './seed'

/** Lo que devuelve una consulta: nombres de columnas + filas de valores. */
export interface ResultadoConsulta {
  columnas: string[]
  filas: SqlValue[][]
}

export interface TablaDescrita {
  tabla: string
  columnas: { nombre: string; tipo: string }[]
}

let promesaSql: Promise<SqlJsStatic> | null = null

/**
 * Enciende SQLite (se hace una sola vez; las siguientes llamadas reutilizan
 * el mismo motor).
 * `ubicarArchivo` le dice a sql.js dónde está su archivo .wasm. En el navegador
 * hay que indicarlo; en los tests (Node) no hace falta.
 */
export function iniciarSql(ubicarArchivo?: (nombreArchivo: string) => string): Promise<SqlJsStatic> {
  if (!promesaSql) {
    const intento = initSqlJs(ubicarArchivo ? { locateFile: ubicarArchivo } : undefined)
    promesaSql = intento
    // Si falló, permitimos reintentar en la próxima llamada.
    intento.catch(() => {
      promesaSql = null
    })
  }
  return promesaSql
}

/**
 * Respaldo sin WebAssembly: la misma SQLite traducida a JavaScript puro.
 * Es más lenta, pero funciona en páginas que no permiten WebAssembly.
 * Solo se descarga si hace falta.
 */
export async function iniciarSqlSinWasm(): Promise<SqlJsStatic> {
  const modulo = (await import('sql.js/dist/sql-asm.js')) as unknown as { default: typeof initSqlJs }
  const SQL = await modulo.default()
  promesaSql = Promise.resolve(SQL)
  return SQL
}

/**
 * Crea una base NUEVA con las tablas y los datos de Puerto Registro.
 * Cada consulta se prueba sobre una copia limpia, así que lo que haga el
 * jugador nunca ensucia la base original.
 * Quien la pida debe cerrarla con db.close() cuando termine.
 */
const plantillas = new WeakMap<SqlJsStatic, Uint8Array>()

export function crearBaseLimpia(SQL: SqlJsStatic): Database {
  // La primera vez se arma la base completa y se guarda una copia en memoria
  // (bytes). Las siguientes veces se clona esa copia: es mucho más rápido.
  let bytes = plantillas.get(SQL)
  if (!bytes) {
    const original = new SQL.Database()
    try {
      original.run(esquemaSql)
      cargarDatos(original)
      bytes = original.export()
    } finally {
      original.close()
    }
    plantillas.set(SQL, bytes)
  }
  const db = new SQL.Database(bytes)
  db.run('PRAGMA foreign_keys = ON')
  return db
}

/**
 * Ejecuta el SQL del jugador. Si hay varias sentencias separadas por `;`,
 * se ejecutan todas y se devuelve el resultado de la última que muestra una tabla.
 * Si el SQL tiene un error, lanza una excepción con el mensaje de SQLite.
 * Devuelve las columnas incluso cuando no hay ninguna fila.
 */
export function ejecutarConsulta(db: Database, sql: string): ResultadoConsulta {
  let ultimo: ResultadoConsulta = { columnas: [], filas: [] }
  for (const sentencia of db.iterateStatements(sql)) {
    const columnas = sentencia.getColumnNames()
    const filas: SqlValue[][] = []
    while (sentencia.step()) {
      filas.push(sentencia.get())
    }
    if (columnas.length > 0) {
      ultimo = { columnas, filas }
    }
  }
  return ultimo
}

/** Lista las columnas de las tablas indicadas (para mostrarle el "esquema" al jugador). */
export function describirTablas(SQL: SqlJsStatic, tablas: readonly string[]): TablaDescrita[] {
  const db = crearBaseLimpia(SQL)
  try {
    return tablas.map((tabla) => {
      const info = ejecutarConsulta(db, `PRAGMA table_info("${tabla}")`)
      const iNombre = info.columnas.indexOf('name')
      const iTipo = info.columnas.indexOf('type')
      return {
        tabla,
        columnas: info.filas.map((fila) => ({ nombre: String(fila[iNombre]), tipo: String(fila[iTipo]) })),
      }
    })
  } finally {
    db.close()
  }
}
