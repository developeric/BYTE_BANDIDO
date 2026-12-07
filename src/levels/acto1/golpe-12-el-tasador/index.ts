import type { Nivel } from '../../tipos'

// Golpe 12 · El tasador
export const golpe12: Nivel = {
  id: 12,
  acto: 1,
  titulo: 'El tasador',
  tipo: 'consulta',
  concepto: 'DISTINCT, AS y cálculos',
  fondo: 'guarida_selecta',
  actores: [{ sprite: 'selecta', x: 214, espejo: true }],
  tablas: ['casas'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Antes del gran golpe, hay que conocer el terreno. DISTINCT saca los repetidos.' },
    { personaje: 'selecta', texto: 'Y con AS le ponés nombre a una columna calculada. En Puerto Registro, 1 dólar son 1000 pesos.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Mostrá la lista de barrios de la tabla casas, sin repetir (solo la columna barrio).',
      solucion: 'SELECT DISTINCT barrio FROM casas;',
      ordenImporta: false,
      pistas: [
        'DISTINCT va justo después de SELECT.',
        'SELECT ________ barrio FROM casas;',
        'SELECT DISTINCT barrio FROM casas;',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Mostrá la direccion y el valor en dólares de cada casa (valor dividido 1000) en una columna llamada valor_usd.',
      solucion: 'SELECT direccion, valor / 1000 AS valor_usd FROM casas;',
      ordenImporta: false,
      pistas: [
        'Se puede calcular dentro del SELECT: valor / 1000. Con AS le ponés el nombre.',
        'SELECT direccion, valor / 1000 AS _________ FROM casas;',
        'SELECT direccion, valor / 1000 AS valor_usd FROM casas;',
      ],
    },
  ],
  botin: 25_000,
  escenaFinal: [{ personaje: 'selecta', texto: 'Ya sabés todo lo que necesitás. El sábado vamos por la mansión Prestado.' }],
}
