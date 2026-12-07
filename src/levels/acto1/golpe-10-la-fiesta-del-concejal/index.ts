import type { Nivel } from '../../tipos'

// Golpe 10 · La fiesta del concejal
export const golpe10: Nivel = {
  id: 10,
  acto: 1,
  titulo: 'La fiesta del concejal',
  tipo: 'consulta',
  concepto: 'IN y BETWEEN',
  fondo: 'centro_banco',
  actores: [{ sprite: 'concejal', x: 230, espejo: true }],
  tablas: ['eventos'],
  escenaIntro: [
    { personaje: 'coimas', texto: 'El sábado hago una fiesta privada. Vienen todos los que importan. ¡Ja!' },
    { personaje: 'selecta', texto: 'Si todos los peces gordos están de fiesta, sus casas quedan vacías. Averiguá qué eventos hay a la noche.' },
    { personaje: 'selecta', texto: 'BETWEEN 20 AND 23 = entre 20 y 23 (incluidos). IN (\'Centro\', \'Puerto\') = que sea uno de esa lista.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: "Mostrá todas las columnas de los eventos con hora entre 20 y 23 (incluidas) en los barrios 'Centro' o 'Puerto'.",
      solucion: "SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto');",
      ordenImporta: false,
      pistas: [
        'Dos condiciones unidas con AND: una con BETWEEN y otra con IN.',
        "SELECT * FROM eventos WHERE hora BETWEEN __ AND __ AND barrio IN ('___', '___');",
        "SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto');",
      ],
    },
  ],
  botin: 24_000,
  escenaFinal: [
    { personaje: 'skitch', texto: 'Sábado 12: la fiesta del concejal y la cena de gala de Codicia. Y Prestado seguro va a las dos.' },
    { personaje: 'selecta', texto: 'Entonces el sábado la mansión Prestado queda casi vacía…' },
  ],
}
