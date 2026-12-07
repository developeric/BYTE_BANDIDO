import type { Nivel } from '../../tipos'

// Golpe 16 · El guardia nuevo
export const golpe16: Nivel = {
  id: 16,
  acto: 2,
  titulo: 'El guardia nuevo',
  tipo: 'consulta',
  concepto: 'AVG, MIN y MAX',
  fondo: 'puerto_muelle',
  actores: [{ sprite: 'bit', x: 60 }],
  tablas: ['guardias'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'El Puerto, de noche. En vez del Gato, hay otro sobre clavado en un poste.' },
    { personaje: 'skitch', texto: '"Perdón, me demoré. Mientras tanto, un consejo: el guardia más nuevo siempre es el más distraído. G.C."' },
    { personaje: 'selecta', texto: '(por teléfono) Para eso hay funciones que resumen una columna: AVG es el promedio, MIN el más chico y MAX el más grande.' },
    { personaje: 'selecta', texto: 'Se usan como COUNT: SELECT AVG(antiguedad) AS promedio FROM guardias;' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: '¿Cuál es el promedio de antigüedad (en años) de todos los guardias? Una columna llamada promedio.',
      solucion: 'SELECT AVG(antiguedad) AS promedio FROM guardias;',
      ordenImporta: false,
      pistas: [
        'AVG(columna) calcula el promedio.',
        'SELECT AVG(__________) AS promedio FROM guardias;',
        'SELECT AVG(antiguedad) AS promedio FROM ________;',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Ahora la antigüedad más chica y la más grande, en una sola fila: columnas minimo y maximo.',
      solucion: 'SELECT MIN(antiguedad) AS minimo, MAX(antiguedad) AS maximo FROM guardias;',
      ordenImporta: false,
      pistas: [
        'Se pueden poner varias funciones separadas por coma en el mismo SELECT.',
        'SELECT MIN(antiguedad) AS minimo, ___(antiguedad) AS maximo FROM guardias;',
        'SELECT MIN(antiguedad) AS minimo, MAX(antiguedad) AS ______ FROM guardias;',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Ya sabés la antigüedad más chica. Mostrá nombre, apellido y casa_id del guardia que tiene esa antigüedad.',
      solucion: 'SELECT nombre, apellido, casa_id FROM guardias WHERE antiguedad = 0;',
      ordenImporta: false,
      pistas: [
        'La antigüedad más chica te dio 0.',
        'SELECT nombre, apellido, casa_id FROM guardias WHERE __________ = 0;',
        'SELECT nombre, apellido, casa_id FROM guardias WHERE antiguedad = _;',
      ],
      despues: [{ personaje: 'skitch', texto: 'María Vega, primer día de trabajo. Ni siquiera cuida algo de Codicia… ¿para qué me hizo buscar esto el Gato?' }],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'narrador', texto: 'Desde un techo, alguien aplaude despacio.' },
    { personaje: 'gato', texto: 'Para ver si sabías buscar, colega. Sabés. Nos vemos pronto.' },
  ],
}
