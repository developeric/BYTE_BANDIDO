import type { Nivel } from '../../tipos'

// Golpe 3 · ¿Quién es el usurero?
export const golpe03: Nivel = {
  id: 3,
  acto: 1,
  titulo: '¿Quién es el usurero?',
  tipo: 'consulta',
  concepto: 'WHERE con texto',
  fondo: 'barrio_las_moras',
  actores: [{ sprite: 'prestado', x: 236, espejo: true }, { sprite: 'bit', x: 90 }],
  tablas: ['vecinos'],
  escenaIntro: [
    { personaje: 'bit', texto: '¡Cruu! (Trae un papelito: "Pedro Prestado le cobra el 300 % de interés a los jubilados".)' },
    { personaje: 'prestado', texto: 'Je, je. Otra jubilada que firmó sin leer la letra chica…' },
    { personaje: 'selecta', texto: 'Para encontrar a una sola persona entre todas se usa WHERE, que quiere decir "donde".' },
    { personaje: 'selecta', texto: 'El texto va entre comillas simples y respeta las mayúsculas: \'Prestado\' no es lo mismo que \'prestado\'.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Encontrá a Pedro Prestado en la tabla vecinos. Mostrá todas sus columnas.',
      solucion: "SELECT * FROM vecinos WHERE apellido = 'Prestado';",
      ordenImporta: false,
      pistas: [
        'WHERE filtra las filas. El texto va entre comillas simples.',
        "SELECT * FROM vecinos WHERE ___ = '___';",
        "SELECT * FROM vecinos WHERE apellido = '________';",
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'skitch', texto: 'Pedro Prestado, vecino número 2, barrio Las Moras. Ya te tengo ubicado.' },
    { personaje: 'selecta', texto: 'Anotá ese número 2. En esta base, a cada vecino lo identifica su id.' },
  ],
}
