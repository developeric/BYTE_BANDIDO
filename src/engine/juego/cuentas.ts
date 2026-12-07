// Cuentas bancarias: cuánto se le puede robar a cada opción.

import type { SqlJsStatic } from 'sql.js'
import type { Opcion } from '../../levels'
import { consultaLibre } from '../validador'
import { PORCENTAJE_INVISIBLE } from './reglas'

export interface CuentaInfo {
  id: number
  vecino_id: number
  saldo: number
}

export function cuentaPorId(SQL: SqlJsStatic, id: number): CuentaInfo | null {
  const r = consultaLibre(SQL, `SELECT id, vecino_id, saldo FROM cuentas WHERE id = ${Math.trunc(id)}`)
  if (r.filas.length === 0) return null
  const [cid, vid, saldo] = r.filas[0]
  return { id: Number(cid), vecino_id: Number(vid), saldo: Number(saldo) }
}

function cuentaDeVecino(SQL: SqlJsStatic, vecinoId: number): CuentaInfo | null {
  const r = consultaLibre(SQL, `SELECT id, vecino_id, saldo FROM cuentas WHERE vecino_id = ${Math.trunc(vecinoId)} ORDER BY id LIMIT 1`)
  if (r.filas.length === 0) return null
  const [cid, vid, saldo] = r.filas[0]
  return { id: Number(cid), vecino_id: Number(vid), saldo: Number(saldo) }
}

/** Máximo que se le puede robar a la opción elegida sin problemas. */
export function limiteTransferencia(SQL: SqlJsStatic, opcion: Opcion): { cuenta: CuentaInfo; limite: number } | null {
  // Desde el Acto 2 hay cuentas de empresas: la opción puede indicar la cuenta exacta.
  const cuentaId = Number(opcion.vars?.cuenta_id)
  const vecinoId = Number(opcion.vars?.vecino_id)
  let cuenta: CuentaInfo | null = null
  if (Number.isFinite(cuentaId)) cuenta = cuentaPorId(SQL, cuentaId)
  else if (Number.isFinite(vecinoId)) cuenta = cuentaDeVecino(SQL, vecinoId)
  if (!cuenta) return null
  const limite = opcion.etiqueta === 'sobra' ? Math.floor((cuenta.saldo * PORCENTAJE_INVISIBLE) / 100) : cuenta.saldo
  return { cuenta, limite }
}
