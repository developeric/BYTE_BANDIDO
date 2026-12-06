import { beforeAll, describe, expect, it } from 'vitest'
import type { SqlJsStatic } from 'sql.js'
import { iniciarSql } from '../db/motor'
import { compararResultados, explicarError, primerValor, validarConsulta } from './validador'

let SQL: SqlJsStatic
beforeAll(async () => {
  SQL = await iniciarSql()
})

const esp = (solucion: string, ordenImporta = false) => ({ solucion, ordenImporta })

describe('validarConsulta', () => {
  it('acepta respuestas correctas escritas distinto', () => {
    expect(validarConsulta(SQL, esp('SELECT * FROM vecinos'), 'select   *\n from vecinos').tipo).toBe('correcto')
    expect(validarConsulta(SQL, esp('SELECT direccion, valor FROM casas'), 'SELECT valor, direccion FROM casas;').tipo).toBe('correcto')
    expect(validarConsulta(SQL, esp("SELECT * FROM vecinos WHERE apellido = 'Prestado'"), 'SELECT * FROM vecinos WHERE id = 2').tipo).toBe('correcto')
  })

  it('rechaza con el motivo correcto', () => {
    const e = esp('SELECT * FROM vecinos')
    expect(validarConsulta(SQL, e, '').tipo).toBe('vacia')
    expect(validarConsulta(SQL, e, 'SELEC * FROM vecinos').tipo).toBe('error_sintaxis')
    expect(validarConsulta(SQL, e, 'SELECT * FROM vecino').mensaje).toMatch(/tabla "vecino" no existe/)
    expect(validarConsulta(SQL, e, 'SELECT nombre FROM vecinos').mensaje).toMatch(/columnas/)
    expect(validarConsulta(SQL, e, 'SELECT * FROM vecinos LIMIT 2').mensaje).toMatch(/faltan filas/i)
    expect(validarConsulta(SQL, esp("SELECT * FROM vecinos WHERE id = 1"), 'SELECT * FROM vecinos WHERE id = 2').mensaje).toMatch(/no son las que busca/)
    expect(validarConsulta(SQL, esp('SELECT * FROM cuentas ORDER BY saldo DESC', true), 'SELECT * FROM cuentas ORDER BY saldo').mensaje).toMatch(/orden/)
    expect(validarConsulta(SQL, e, 'DELETE FROM eventos').mensaje).toMatch(/ninguna tabla/)
  })

  it('niveles que modifican datos (verificacion)', () => {
    const e = { solucion: 'UPDATE casas SET tiene_alarma = 0 WHERE id = 1', ordenImporta: true, verificacion: 'SELECT id, tiene_alarma FROM casas ORDER BY id' }
    expect(validarConsulta(SQL, e, 'update casas set tiene_alarma = 0 where id = 1').tipo).toBe('correcto')
    expect(validarConsulta(SQL, e, 'UPDATE casas SET tiene_alarma = 0').tipo).toBe('incorrecto')
    expect(validarConsulta(SQL, e, 'DROP TABLE cajas_fuertes; DROP TABLE guardias; DROP TABLE casas').tipo).toBe('incorrecto')
  })

  it('primerValor', () => {
    expect(primerValor(SQL, 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 14')).toBe('2048')
    expect(primerValor(SQL, 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 999')).toBeNull()
  })
})

describe('compararResultados', () => {
  const r = (columnas: string[], filas: (number | string | null)[][]) => ({ columnas, filas })
  it('reglas básicas', () => {
    expect(compararResultados(r(['B', 'a'], [[2, 1]]), r(['a', 'b'], [[1, 2]]), false)).toBeNull()
    expect(compararResultados(r(['a'], [[1]]), r(['a'], [['1']]), false)).toBe('contenido')
    expect(compararResultados(r(['a'], [[2], [1]]), r(['a'], [[1], [2]]), true)).toBe('orden')
    expect(compararResultados(r(['a'], [[1], [1], [2]]), r(['a'], [[1], [2], [2]]), false)).toBe('contenido')
  })
  it('explicarError conserva el original', () => {
    expect(explicarError('algo raro')).toContain('(algo raro)')
  })
})
