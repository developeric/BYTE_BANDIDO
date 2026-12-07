import type { Nivel } from '../../tipos'

// Golpe 18 · Los barrios clave
export const golpe18: Nivel = {
  id: 18,
  acto: 2,
  titulo: 'Los barrios clave',
  tipo: 'consulta',
  concepto: 'HAVING',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 214, espejo: true },
    { sprite: 'bit', x: 96 },
  ],
  tablas: ['casas', 'vecinos'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'WHERE filtra filas ANTES de agrupar. Para filtrar los GRUPOS ya armados se usa HAVING.' },
    { personaje: 'selecta', texto: 'Ejemplo: ... GROUP BY barrio HAVING COUNT(*) > 3;  muestra solo los barrios con más de 3.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Barrios donde Codicia tiene MÁS de 3 casas. Columnas barrio y cantidad.',
      solucion: 'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio HAVING COUNT(*) > 3;',
      ordenImporta: false,
      pistas: [
        'Es la consulta del golpe anterior más un HAVING al final.',
        'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio ______ COUNT(*) > 3;',
        'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio HAVING ________ > 3;',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: '¿En qué barrios hay MÁS de 2 vecinos estafados (estafado = 1)? Columnas barrio y estafados.',
      solucion: 'SELECT barrio, COUNT(*) AS estafados FROM vecinos WHERE estafado = 1 GROUP BY barrio HAVING COUNT(*) > 2;',
      ordenImporta: false,
      pistas: [
        'WHERE estafado = 1, después GROUP BY barrio y al final HAVING.',
        'SELECT barrio, COUNT(*) AS estafados FROM vecinos WHERE estafado = 1 GROUP BY ______ HAVING COUNT(*) > 2;',
        'SELECT barrio, COUNT(*) AS estafados FROM vecinos WHERE estafado = 1 GROUP BY barrio ______ COUNT(*) > 2;',
      ],
      despues: [{ personaje: 'skitch', texto: 'Las Moras. Mi barrio. Codicia vive en el Centro y nos exprime a nosotros.' }],
    },
  ],
  botin: 15_000,
  escenaFinal: [{ personaje: 'bit', texto: '¡Cruu! (Bit trae otro sobre: "Muelle 2, mañana a la noche. Esta vez voy en persona. G.C.")' }],
}
