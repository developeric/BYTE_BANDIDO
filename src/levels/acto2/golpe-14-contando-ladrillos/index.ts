import type { Nivel } from '../../tipos'

// Golpe 14 · Contando ladrillos
export const golpe14: Nivel = {
  id: 14,
  acto: 2,
  titulo: 'Contando ladrillos',
  tipo: 'consulta',
  concepto: 'COUNT',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 214, espejo: true },
    { sprite: 'bit', x: 96 },
  ],
  tablas: ['casas', 'vecinos'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'ACTO 2: LA BANDA DEL BIT. Una semana después del golpe a la mansión Prestado.' },
    { personaje: 'selecta', texto: 'Prestado era un perejil, Skitch. La plata grande la mueve alguien más arriba.' },
    { personaje: 'narrador', texto: 'Bit aterriza en la mesa con un sobre en el pico.' },
    { personaje: 'skitch', texto: '"Colega: sé lo que hiciste en Las Moras. Yo también le tengo bronca a Codicia. Te busco en el puerto. G.C."' },
    { personaje: 'selecta', texto: 'G.C.… el Gato Cartesiano. Ladrón de guante blanco. Dicen que mezcla todo con todo.' },
    { personaje: 'selecta', texto: 'Antes de ir, contá. COUNT(*) cuenta filas: SELECT COUNT(*) FROM casas; Y con AS le ponés nombre a la columna: SELECT COUNT(*) AS cantidad FROM casas;' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: '¿Cuántas casas tiene Clemente Codicia (duenio_id = 1)? Mostrá una sola columna llamada cantidad.',
      solucion: 'SELECT COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1;',
      ordenImporta: false,
      pistas: [
        'COUNT(*) cuenta las filas que quedan después del WHERE. Con AS cantidad la columna se llama así.',
        'SELECT COUNT(*) AS cantidad FROM casas WHERE ________ = 1;',
        'SELECT COUNT(*) AS cantidad FROM casas WHERE duenio_id = _;',
      ],
      despues: [{ personaje: 'skitch', texto: 'Doce casas. Y en Las Moras hay familias enteras alquilando una pieza.' }],
    },
    {
      tipo: 'consulta',
      objetivo: '¿Cuántos vecinos fueron estafados (estafado = 1)? Una sola columna llamada estafados.',
      solucion: 'SELECT COUNT(*) AS estafados FROM vecinos WHERE estafado = 1;',
      ordenImporta: false,
      pistas: [
        'Igual que antes, pero en la tabla vecinos y con otro nombre de columna.',
        'SELECT COUNT(*) AS estafados FROM vecinos WHERE ________ = 1;',
        'SELECT COUNT(*) AS estafados FROM vecinos WHERE estafado = _;',
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'selecta', texto: 'Contar es el primer paso para entender un imperio. Andá al puerto… pero no le creas todo a un gato.' },
    { personaje: 'bit', texto: '¡Cruu! (Bit se acomoda en tu capucha. Se viene con vos.)' },
  ],
}
