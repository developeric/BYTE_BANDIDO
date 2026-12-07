// ============================================================
//  SEED: los datos inventados de Puerto Registro.
//
//  "Seed" (semilla) = un script que llena la base siempre con
//  LOS MISMOS datos. Lo importante para la historia está escrito
//  a mano (personajes, cuentas, cajas fuertes, eventos) y el resto
//  de la ciudad se genera con un azar de semilla fija: parece azar
//  pero sale siempre igual. Así la respuesta de cada nivel no cambia.
//
//  Tablas con datos (Acto 1): vecinos, casas, guardias, cuentas,
//  eventos, cajas_fuertes (acto1.ts). El Acto 2 (acto2.ts) suma vecinos y
//  cuentas, y llena empresas, movimientos, empleados, contratos y
//  agenda. Las tablas del Acto 3 todavía están vacías.
// ============================================================

import type { Database } from 'sql.js'
import { generarCajasFuertes, generarCasas, generarCuentas, generarEventos, generarGuardias, generarVecinos } from './acto1'
import { AGENDA, CONTRATOS, CUENTAS_ACTO2, EMPLEADOS, EMPRESAS, MOVIMIENTOS, VECINOS_ACTO2 } from './acto2'

export * from './azar'
export * from './tipos'
export * from './acto1'
export * from './acto2'

// ---------- Carga en la base ----------

function insertar(db: Database, tabla: string, filas: ReadonlyArray<object>): void {
  if (filas.length === 0) return
  const columnas = Object.keys(filas[0])
  const sql = `INSERT INTO ${tabla} (${columnas.join(', ')}) VALUES (${columnas.map(() => '?').join(', ')})`
  const sentencia = db.prepare(sql)
  try {
    for (const fila of filas) {
      sentencia.run(columnas.map((c) => (fila as Record<string, string | number | null>)[c]))
    }
  } finally {
    sentencia.free()
  }
}

/** Llena las tablas del Acto 1 en una base que ya tiene las tablas creadas. */
export function cargarDatos(db: Database): void {
  const vecinos = generarVecinos()
  db.run('BEGIN')
  try {
    insertar(db, 'vecinos', vecinos)
    insertar(db, 'casas', generarCasas(vecinos))
    insertar(db, 'guardias', generarGuardias())
    insertar(db, 'cuentas', generarCuentas(vecinos))
    insertar(db, 'eventos', generarEventos())
    insertar(db, 'cajas_fuertes', generarCajasFuertes())
    // Acto 2: el imperio de Codicia
    insertar(db, 'vecinos', VECINOS_ACTO2)
    insertar(db, 'cuentas', CUENTAS_ACTO2)
    insertar(db, 'empresas', EMPRESAS)
    insertar(db, 'empleados', EMPLEADOS)
    insertar(db, 'contratos', CONTRATOS)
    insertar(db, 'movimientos', MOVIMIENTOS)
    insertar(db, 'agenda', AGENDA)
    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  }
}
