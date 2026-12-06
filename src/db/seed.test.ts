import { beforeAll, describe, expect, it } from 'vitest'
import type { SqlJsStatic } from 'sql.js'
import { crearBaseLimpia, ejecutarConsulta, iniciarSql } from './motor'
import { CASA_COIMAS, CASA_PRESTADO, generarCajasFuertes, generarCasas, generarCuentas, generarEventos, generarGuardias, generarVecinos, ID } from './seed'

let SQL: SqlJsStatic
beforeAll(async () => {
  SQL = await iniciarSql()
})

function q(sql: string) {
  const db = crearBaseLimpia(SQL)
  try {
    return ejecutarConsulta(db, sql)
  } finally {
    db.close()
  }
}

describe('seed: generadores', () => {
  const vecinos = generarVecinos()
  const casas = generarCasas(vecinos)
  const cuentas = generarCuentas(vecinos)

  it('60 vecinos, ids 1..60, sin personas ni teléfonos repetidos', () => {
    expect(vecinos.map((v) => v.id)).toEqual(Array.from({ length: 60 }, (_, i) => i + 1))
    expect(new Set(vecinos.map((v) => `${v.nombre} ${v.apellido}`)).size).toBe(60)
    expect(new Set(vecinos.map((v) => v.telefono)).size).toBe(60)
  })

  it('personajes con id fijo', () => {
    const por = (id: number) => vecinos.find((v) => v.id === id)!
    expect(por(ID.codicia)).toMatchObject({ nombre: 'Clemente', apellido: 'Codicia' })
    expect(por(ID.prestado)).toMatchObject({ nombre: 'Pedro', apellido: 'Prestado' })
    expect(por(ID.skitch)).toMatchObject({ nombre: 'Skitch' })
    expect(por(ID.coimas)).toMatchObject({ apellido: 'Coimas' })
    expect(por(ID.marga)).toMatchObject({ nombre: 'Marga' })
  })

  it('es determinista', () => {
    expect(generarVecinos()).toEqual(vecinos)
    expect(generarCasas(vecinos)).toEqual(casas)
    expect(generarCuentas(vecinos)).toEqual(cuentas)
    expect(generarGuardias()).toEqual(generarGuardias())
  })

  it('80 casas con dirección y valor únicos; la mansión Prestado es la más cara', () => {
    expect(casas).toHaveLength(80)
    expect(new Set(casas.map((c) => c.direccion)).size).toBe(80)
    expect(new Set(casas.map((c) => c.valor)).size).toBe(80)
    expect(casas.find((c) => c.id === CASA_PRESTADO)!.valor).toBe(Math.max(...casas.map((c) => c.valor)))
    expect(casas.find((c) => c.id === CASA_COIMAS)!.duenio_id).toBe(ID.coimas)
  })

  it('una cuenta por vecino, id de cuenta = id de vecino, saldos únicos', () => {
    expect(cuentas).toHaveLength(60)
    expect(cuentas.every((c) => c.id === c.vecino_id)).toBe(true)
    expect(new Set(cuentas.map((c) => c.saldo)).size).toBe(60)
  })

  it('cajas fuertes apuntan a casas existentes y los códigos no se repiten', () => {
    const ids = new Set(casas.map((c) => c.id))
    const cajas = generarCajasFuertes()
    expect(cajas.every((c) => ids.has(c.casa_id))).toBe(true)
    const codigos = cajas.map((c) => c.codigo).filter((c) => c !== null)
    expect(new Set(codigos).size).toBe(codigos.length)
  })

  it('eventos con hora válida', () => {
    expect(generarEventos().every((e) => e.hora >= 0 && e.hora <= 23)).toBe(true)
  })
})

describe('seed: base cargada (pistas de la historia)', () => {
  it('14 tablas; 6 con datos y sin claves foráneas rotas', () => {
    expect(q("SELECT name FROM sqlite_master WHERE type='table'").filas).toHaveLength(14)
    for (const [t, n] of [['vecinos', 60], ['casas', 80], ['guardias', 25], ['cuentas', 60], ['eventos', 12], ['cajas_fuertes', 14]] as const) {
      expect(q(`SELECT COUNT(*) FROM ${t}`).filas[0][0]).toBe(n)
    }
    expect(q('PRAGMA foreign_key_check').filas).toHaveLength(0)
  })

  it('las 3 cuentas más grandes: Codicia, Coimas y el comedor', () => {
    expect(q('SELECT vecino_id FROM cuentas ORDER BY saldo DESC LIMIT 3').filas.map((f) => f[0])).toEqual([ID.codicia, ID.coimas, ID.marga])
  })

  it("LIKE 'Cod%' encuentra 3 vecinos pero = 'Codicia' solo 2", () => {
    expect(q("SELECT * FROM vecinos WHERE apellido LIKE 'Cod%'").filas).toHaveLength(3)
    expect(q("SELECT * FROM vecinos WHERE apellido = 'Codicia'").filas).toHaveLength(2)
  })

  it('un solo Prestado y un solo guardia de noche en su mansión', () => {
    expect(q("SELECT * FROM vecinos WHERE apellido = 'Prestado'").filas).toHaveLength(1)
    expect(q("SELECT nombre, apellido FROM guardias WHERE casa_id = 13 AND turno = 'noche'").filas).toEqual([['Ramón', 'Ramírez']])
  })

  it('dos cajas sin código y 3 eventos nocturnos en Centro/Puerto', () => {
    expect(q('SELECT * FROM cajas_fuertes WHERE codigo IS NULL').filas).toHaveLength(2)
    expect(q("SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto')").filas).toHaveLength(3)
  })

  it('cada base limpia es independiente', () => {
    const a = crearBaseLimpia(SQL)
    ejecutarConsulta(a, 'DELETE FROM cajas_fuertes')
    const b = crearBaseLimpia(SQL)
    expect(ejecutarConsulta(a, 'SELECT COUNT(*) FROM cajas_fuertes').filas[0][0]).toBe(0)
    expect(ejecutarConsulta(b, 'SELECT COUNT(*) FROM cajas_fuertes').filas[0][0]).toBe(14)
    a.close()
    b.close()
  })

  it('respeta las claves foráneas', () => {
    const db = crearBaseLimpia(SQL)
    expect(() => ejecutarConsulta(db, 'DELETE FROM vecinos WHERE id = 1')).toThrow(/FOREIGN KEY/i)
    db.close()
  })
})
