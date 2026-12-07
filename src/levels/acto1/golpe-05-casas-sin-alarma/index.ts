import type { Nivel } from '../../tipos'

// Golpe 5 · Casas sin alarma
export const golpe05: Nivel = {
  id: 5,
  acto: 1,
  titulo: 'Casas sin alarma',
  tipo: 'consulta',
  concepto: 'Comparaciones y AND',
  fondo: 'barrio_las_moras',
  actores: [{ sprite: 'bit', x: 60 }],
  tablas: ['casas'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Para buscar casas caras se compara: >  mayor,  <  menor,  >=  mayor o igual.' },
    { personaje: 'selecta', texto: 'Y si necesitás que se cumplan DOS cosas a la vez, las unís con AND.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Buscá las casas que valen más de 3000000 (tres millones) y no tienen alarma (tiene_alarma = 0). Mostrá solo direccion y valor.',
      solucion: 'SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = 0;',
      ordenImporta: false,
      pistas: [
        'Son dos condiciones: valor > 3000000 y tiene_alarma = 0. Se unen con AND.',
        'SELECT direccion, valor FROM casas WHERE ___ > ___ AND ___ = 0;',
        'SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = _;',
      ],
    },
  ],
  botin: 18_000,
  escenaFinal: [
    { personaje: 'skitch', texto: 'Casas caras y sin alarma. Lista para el futuro.' },
    { personaje: 'selecta', texto: 'No todas son de gente mala, eh. Mirar no es robar.' },
  ],
}
