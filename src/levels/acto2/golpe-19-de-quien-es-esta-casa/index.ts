import type { Nivel } from '../../tipos'

// Golpe 19 · ¿De quién es esta casa?
export const golpe19: Nivel = {
  id: 19,
  acto: 2,
  titulo: '¿De quién es esta casa?',
  tipo: 'dilema',
  concepto: 'INNER JOIN',
  fondo: 'puerto_muelle',
  actores: [
    { sprite: 'gato', x: 200, espejo: true },
    { sprite: 'bit', x: 60 },
  ],
  tablas: ['casas', 'vecinos'],
  escenaIntro: [
    { personaje: 'gato', texto: 'Gastón Cartesiano, para servirte. Mis amigos me dicen Gato.' },
    { personaje: 'gato', texto: 'Yo no robo, colega. Yo COMBINO. ¿Sabés unir dos tablas?' },
    { personaje: 'gato', texto: 'casas tiene duenio_id; vecinos tiene id. Con JOIN … ON las pegás donde coinciden: FROM casas c JOIN vecinos v ON c.duenio_id = v.id' },
    { personaje: 'gato', texto: 'La c y la v son apodos de las tablas. Así escribís c.direccion o v.nombre sin confundirte.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Cada casa del barrio Puerto con el nombre de su dueño: columnas direccion, nombre y apellido.',
      solucion: "SELECT c.direccion, v.nombre, v.apellido FROM casas c JOIN vecinos v ON c.duenio_id = v.id WHERE c.barrio = 'Puerto';",
      ordenImporta: false,
      pistas: [
        'FROM casas c JOIN vecinos v ON c.duenio_id = v.id, y después el WHERE del barrio.',
        "SELECT c.direccion, v.nombre, v.apellido FROM casas c JOIN vecinos v ON c.duenio_id = ____ WHERE c.barrio = 'Puerto';",
        "SELECT c.direccion, v.nombre, v.apellido FROM casas c JOIN vecinos v ON c.duenio_id = v.id WHERE c.______ = 'Puerto';",
      ],
      despues: [{ personaje: 'gato', texto: '¡Eso! Combinar es un arte. ¿Y? ¿Me sumás a la banda?' }],
    },
    {
      tipo: 'eleccion',
      pregunta: 'El Gato quiere entrar a la banda. ¿Qué hacés?',
      opciones: [
        {
          id: 'confiar',
          nombre: 'Sumarlo a la banda',
          retrato: 'gato',
          etiqueta: 'dilema',
          descripcion: 'Sabe mucho y odia a Codicia… eso dice. Un socio así abre muchas puertas.',
          efecto: { honor: 0, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'gato', texto: '¡Socios! No te vas a arrepentir, colega.' },
            { personaje: 'bit', texto: '…cruu.' },
          ],
        },
        {
          id: 'vigilar',
          nombre: 'Sumarlo, pero que Bit lo vigile',
          retrato: 'bit',
          etiqueta: 'dilema',
          descripcion: 'Le das una oportunidad, pero Bit lo sigue a todos lados. Una paloma no levanta sospechas.',
          efecto: { honor: 5, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'gato', texto: '¡Socios! No te vas a arrepentir, colega.' },
            { personaje: 'bit', texto: '¡Cruu! (Bit no le saca el ojo de encima.)' },
          ],
        },
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [{ personaje: 'narrador', texto: 'La banda del Bit ya tiene tres miembros: un pibe, una paloma y un gato. Qué puede salir mal.' }],
}
