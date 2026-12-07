import type { Nivel } from '../../tipos'

// Golpe 17 · El mapa del imperio
export const golpe17: Nivel = {
  id: 17,
  acto: 2,
  titulo: 'El mapa del imperio',
  tipo: 'consulta',
  concepto: 'GROUP BY',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 214, espejo: true },
    { sprite: 'bit', x: 96 },
  ],
  tablas: ['casas'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Ya sabés cuántas casas tiene Codicia. Ahora quiero saber DÓNDE.' },
    { personaje: 'selecta', texto: 'GROUP BY junta las filas que tienen el mismo valor y COUNT las cuenta por grupo: SELECT barrio, COUNT(*) AS cantidad FROM casas GROUP BY barrio;' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Cantidad de casas de Codicia (duenio_id = 1) por barrio. Columnas barrio y cantidad.',
      solucion: 'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio;',
      ordenImporta: false,
      pistas: [
        'El WHERE va antes del GROUP BY: primero filtrás las casas de Codicia y después agrupás.',
        'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY ______;',
        'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = _ GROUP BY barrio;',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Y cuánto valen en total las casas de Codicia en cada barrio: columnas barrio y total (la suma de valor).',
      solucion: 'SELECT barrio, SUM(valor) AS total FROM casas WHERE duenio_id = 1 GROUP BY barrio;',
      ordenImporta: false,
      pistas: [
        'Igual que recién, pero con SUM(valor) en vez de COUNT(*).',
        'SELECT barrio, SUM(_____) AS total FROM casas WHERE duenio_id = 1 GROUP BY barrio;',
        'SELECT barrio, SUM(valor) AS total FROM casas WHERE duenio_id = 1 GROUP BY ______;',
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [{ personaje: 'selecta', texto: 'Centro, Puerto y Zona Industrial. Codicia no tiene casas: tiene un mapa.' }],
}
