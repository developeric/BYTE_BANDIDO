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
  it('14 tablas; 11 con datos (Actos 1 y 2) y sin claves foráneas rotas', () => {
    expect(q("SELECT name FROM sqlite_master WHERE type='table'").filas).toHaveLength(14)
    const filas = [['vecinos', 68], ['casas', 80], ['guardias', 25], ['cuentas', 77], ['eventos', 12], ['cajas_fuertes', 14],
      ['empresas', 10], ['empleados', 18], ['contratos', 11], ['movimientos', 24], ['agenda', 12]] as const
    for (const [t, n] of filas) {
      expect(q(`SELECT COUNT(*) FROM ${t}`).filas[0][0]).toBe(n)
    }
    expect(q('PRAGMA foreign_key_check').filas).toHaveLength(0)
  })

  it('Acto 2: los datos nuevos no cambian las respuestas del Acto 1', () => {
    // Ningún saldo nuevo supera al de Bruno Codicia (el 5.º más rico) y no hay saldos repetidos.
    expect(q('SELECT vecino_id FROM cuentas ORDER BY saldo DESC LIMIT 5').filas.map((f) => f[0])).toEqual([ID.codicia, ID.coimas, ID.marga, ID.prestado, ID.bruno])
    expect(q('SELECT COUNT(DISTINCT saldo) FROM cuentas').filas[0][0]).toBe(77)
    // Las personas que usa el Acto 1 siguen teniendo una sola cuenta.
    for (const v of [2, 5, 6, 10, 11]) expect(q(`SELECT COUNT(*) FROM cuentas WHERE vecino_id = ${v}`).filas[0][0]).toBe(1)
    expect(q("SELECT COUNT(*) FROM vecinos WHERE apellido LIKE 'Cod%'").filas[0][0]).toBe(3)
  })

  it('Acto 2: empresas fantasma, testaferros, la carnada y el traidor', () => {
    expect(q('SELECT nombre FROM empresas e WHERE NOT EXISTS (SELECT 1 FROM empleados x WHERE x.empresa_id = e.id) ORDER BY id').filas.map((f) => f[0])).toEqual([
      'Consultora Humo',
      'Limpiezas Brillo Total',
      'Inversiones Nube',
    ])
    expect(q('SELECT e.apellido FROM empleados e JOIN empleados j ON e.jefe_id = j.id WHERE j.id = 1 ORDER BY e.id').filas.map((f) => f[0])).toEqual(['Codicia', 'Firma', 'Sello', 'Fachada', 'Ruiz'])
    expect(q("SELECT cuenta_origen FROM movimientos WHERE concepto LIKE 'Entrega%'").filas).toEqual([[70]])
    expect(q("SELECT v.apellido FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id WHERE m.concepto = 'Datos de la guarida'").filas).toEqual([['Cartesiano']])
    expect(q("SELECT COUNT(*) FROM vecinos WHERE ocupacion = 'Concejal'").filas[0][0]).toBe(3)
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
