import type { Nivel } from '../../tipos'

// Golpe 1 · La guía telefónica
export const golpe01: Nivel = {
  id: 1,
  acto: 1,
  titulo: 'La guía telefónica',
  tipo: 'consulta',
  concepto: 'SELECT *',
  fondo: 'callejon_municipalidad',
  actores: [{ sprite: 'selecta', x: 196, espejo: true }],
  tablas: ['vecinos'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Ahora sí, a hablarle a la base de verdad. Primero se mira.' },
    { personaje: 'selecta', texto: 'Escribí en la notebook: SELECT * FROM vecinos;  y apretá Enter.' },
    { personaje: 'selecta', texto: '"SELECT" es "mostrame", el asterisco es "todas las columnas" y "FROM vecinos" es "de la tabla vecinos".' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Mostrá todas las columnas de todos los vecinos (tabla vecinos).',
      solucion: 'SELECT * FROM vecinos;',
      ordenImporta: false,
      pistas: [
        'SELECT significa "mostrame". El asterisco (*) significa "todas las columnas".',
        'SELECT ___ FROM ___;',
        'SELECT * FROM vec____;',
      ],
    },
  ],
  botin: 10_000,
  escenaFinal: [
    { personaje: 'skitch', texto: '¡Ahí están todos! Hasta yo figuro en la lista: Skitch Sombra, portero.' },
    { personaje: 'selecta', texto: 'Ex portero. Desde hoy trabajás conmigo. Le vamos a robar a los que robaron y le vamos a devolver al barrio.' },
    { personaje: 'bit', texto: '¡Cruu! (Una paloma se te sienta en el hombro. Parece que también se suma.)' },
  ],
}
