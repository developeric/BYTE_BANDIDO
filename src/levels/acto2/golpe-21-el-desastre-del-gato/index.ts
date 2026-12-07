import type { Nivel } from '../../tipos'
import { GATO_VIGILADO, BIT_EN_LA_BANDA } from '../decisiones'

// Golpe 21 · El desastre del Gato
export const golpe21: Nivel = {
  id: 21,
  acto: 2,
  titulo: 'El desastre del Gato',
  tipo: 'consulta',
  concepto: 'JOIN con ON (producto cartesiano)',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 214, espejo: true },
    { sprite: 'gato', x: 180, espejo: true },
    { sprite: 'bit', x: 96, si: BIT_EN_LA_BANDA },
  ],
  tablas: ['casas', 'guardias'],
  escenaIntro: [
    { personaje: 'narrador', texto: '¡RIIIIING! Todas las alarmas del Centro suenan a la vez.' },
    { personaje: 'gato', texto: 'Juro que solo quería ver cada casa con su guardia… Escribí SELECT c.direccion, g.nombre FROM casas c, guardias g; y explotó todo.' },
    { personaje: 'selecta', texto: 'Gato, si unís dos tablas SIN decir cómo se relacionan, SQL combina CADA casa con CADA guardia. Eso es un producto cartesiano.' },
    { personaje: 'selecta', texto: 'Cada JOIN necesita su ON: JOIN guardias g ON g.casa_id = c.id' },
    { personaje: 'gato', texto: 'Cartesiano… como yo. Ahora entiendo mi apellido.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Primero, para entender el desastre: ¿cuántas filas devolvía la consulta del Gato? SELECT COUNT(*) sobre FROM casas, guardias, en una columna llamada filas.',
      solucion: 'SELECT COUNT(*) AS filas FROM casas, guardias;',
      ordenImporta: false,
      pistas: [
        'Es la consulta del Gato, pero contando: COUNT(*) en vez de las columnas.',
        'SELECT COUNT(*) AS filas FROM casas, ________;',
        'SELECT COUNT(*) AS ______ FROM casas, guardias;',
      ],
      despues: [
        { personaje: 'skitch', texto: '¡Dos mil filas! 80 casas por 25 guardias. Con razón sonaba todo.' },
        { personaje: 'gato', texto: 'Matemática pura. Muy elegante, igual.' },
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Arreglá la consulta del Gato: cada casa con el nombre del guardia que la cuida. Columnas direccion y nombre, solo casas que tienen guardia.',
      solucion: 'SELECT c.direccion, g.nombre FROM casas c JOIN guardias g ON g.casa_id = c.id;',
      ordenImporta: false,
      pistas: [
        'Cambiá la coma por JOIN y agregá el ON que falta.',
        'SELECT c.direccion, g.nombre FROM casas c JOIN guardias g ON g.casa_id = ____;',
        'SELECT c.direccion, g.nombre FROM casas c JOIN guardias g __ g.casa_id = c.id;',
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'selecta', texto: 'Veinticinco filas. Una por guardia. Así se combina.' },
    { personaje: 'gato', texto: 'Igual el ruido fue una buena distracción, ¿no? Nadie miró para el Puerto.' },
    { personaje: 'bit', texto: '¿Cruu? (Bit vio al Gato mandar un mensaje de texto mientras sonaban las alarmas.)', si: { todas: [GATO_VIGILADO, BIT_EN_LA_BANDA] } },
  ],
}
