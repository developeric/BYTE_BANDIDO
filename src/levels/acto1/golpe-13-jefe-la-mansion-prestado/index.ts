import type { Nivel } from '../../tipos'
import { FINAL_DEL_ACTO_1 } from './final'

// Golpe 13 · JEFE: La mansión Prestado
export const golpe13: Nivel = {
  id: 13,
  acto: 1,
  titulo: 'JEFE: La mansión Prestado',
  tipo: 'jefe',
  concepto: 'Repaso del Acto 1',
  fondo: 'mansion_prestado',
  actores: [{ sprite: 'bit', x: 60 }, { sprite: 'guardia', x: 262, espejo: true }],
  tablas: ['vecinos', 'casas', 'guardias', 'cajas_fuertes'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'Sábado 12, 23:00. Prestado está en la fiesta del concejal. La mansión, casi vacía.' },
    { personaje: 'selecta', texto: 'Esto es todo lo que aprendiste junto. Paso a paso, sin hacer ruido.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      anotar: 'La mansión de Pedro Prestado es la casa 13.',
      objetivo: 'Encontrá la casa de Pedro Prestado (vecino 2): mostrá todas las columnas de las casas cuyo duenio_id sea 2.',
      solucion: 'SELECT * FROM casas WHERE duenio_id = 2;',
      ordenImporta: false,
      pistas: [
        'El dueño de cada casa está en la columna duenio_id.',
        'SELECT * FROM casas WHERE duenio_id = _;',
        'SELECT * FROM casas WHERE duenio_id = 2;',
      ],
      despues: [{ personaje: 'skitch', texto: 'Casa 13, Calle Los Ceibos 1200. La más cara de la ciudad, claro.' }],
    },
    {
      tipo: 'consulta',
      objetivo: "Mostrá solo nombre y apellido del guardia de la casa 13 que hace turno 'noche'.",
      solucion: "SELECT nombre, apellido FROM guardias WHERE casa_id = 13 AND turno = 'noche';",
      ordenImporta: false,
      pistas: [
        'Dos condiciones con AND: la casa y el turno.',
        "SELECT nombre, apellido FROM guardias WHERE casa_id = __ AND turno = '_____';",
        "SELECT nombre, apellido FROM guardias WHERE casa_id = 13 AND turno = 'noche';",
      ],
      despues: [
        { personaje: 'skitch', texto: 'Ramón Ramírez. Solo, y hace dos años que trabaja ahí.' },
        { personaje: 'bit', texto: '¡Cruu! (Bit distrae al guardia picoteándole la gorra.)' },
      ],
    },
    {
      tipo: 'consulta',
      anotar: 'Casa 13: la caja más valiosa guarda los pagarés de los jubilados ($2.500.000).',
      objetivo: 'Mostrá contenido y valor de las cajas fuertes de la casa 13, de la más valiosa a la menos valiosa.',
      solucion: 'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC;',
      ordenImporta: true,
      pistas: [
        'WHERE para la casa y ORDER BY … DESC para el orden.',
        'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = __ ORDER BY _____ DESC;',
        'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC;',
      ],
    },
    {
      tipo: 'codigo',
      objetivo: 'Abrí la caja más valiosa de la casa 13: averiguá su código y escribilo en el teclado.',
      consultaCodigo: 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT 1',
      pistas: [
        'Es la misma consulta de antes, pero pidiendo la columna codigo y solo la primera fila.',
        'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT _;',
        'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT 1;',
      ],
      despues: [{ personaje: 'skitch', texto: 'Pagarés de jubilados por 2.500.000… y un sobre con el logo de Grupo Codicia.' }],
    },
    {
      tipo: 'eleccion',
      pregunta: 'Tenés 2.500.000 en la mano. ¿Qué hacés con la plata?',
      opciones: [
        {
          id: 'devolver',
          nombre: 'Devolver todo a los estafados',
          retrato: 'rosa',
          etiqueta: 'dilema',
          descripcion: 'Te quedás con el 10 % para los gastos de la banda. El resto vuelve a los jubilados.',
          efecto: { honor: 30, botin: 250_000, barrio: 2_250_000 },
          alElegir: [{ personaje: 'selecta', texto: 'Eso, nene. Eso es ser un Robin Hood.' }],
        },
        {
          id: 'mitad',
          nombre: 'Mitad para el barrio, mitad para mí',
          retrato: 'skitch',
          etiqueta: 'dilema',
          descripcion: 'Un poco para cada uno. Nadie te puede decir nada… ¿o sí?',
          efecto: { honor: 5, botin: 1_250_000, barrio: 1_250_000 },
          alElegir: [{ personaje: 'selecta', texto: 'Mmm. Por lo menos la mitad vuelve a quien corresponde.' }],
        },
        {
          id: 'todo',
          nombre: 'Quedarme con todo',
          retrato: 'prestado',
          etiqueta: 'dilema',
          descripcion: 'Dos millones y medio para vos solo. Los jubilados ya estaban acostumbrados a perder.',
          efecto: { honor: -30, botin: 2_500_000, barrio: 0 },
          alElegir: [{ personaje: 'selecta', texto: '…Hablás igual que Prestado.' }],
        },
      ],
    },
  ],
  botin: 50_000,
  escenaFinal: [
    { personaje: 'narrador', texto: 'Dentro del sobre hay un contrato: "Pedro Prestado, testaferro de Grupo Codicia".' },
    { personaje: 'selecta', texto: 'Prestado trabajaba para Codicia. Esto recién empieza.' },
    // El final del acto depende del honor (ver final.ts)
    ...FINAL_DEL_ACTO_1,
  ],
}
