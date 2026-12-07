import type { Nivel } from '../../tipos'
import { LALO_LIBRE, LALO_SOBORNADO, LALO_MUERTO, BIT_EN_LA_BANDA } from '../decisiones'

// Golpe 23 · Los testaferros
export const golpe23: Nivel = {
  id: 23,
  acto: 2,
  titulo: 'Los testaferros',
  tipo: 'dilema',
  concepto: 'Self JOIN',
  fondo: 'comisaria',
  actores: [{ sprite: 'indice', x: 200, espejo: true }],
  tablas: ['empleados'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'Comisaría de Puerto Registro, 3 de la mañana. Una lámpara, una mesa y el Comisario Índice.' },
    { personaje: 'indice', texto: 'Mamba dice que sos un ladrón. Yo digo que sos un pibe que sabe demasiado. Las dos cosas pueden ser ciertas.' },
    { personaje: 'indice', texto: 'Un sereno del puerto, Lalo Pereyra, vino a declarar. Dice que sos "un buen pibe". Raro testigo para un ladrón.', si: LALO_LIBRE },
    { personaje: 'indice', texto: 'El sereno del puerto declaró contra vos. Dice que le pagaste para que se callara.', si: LALO_SOBORNADO },
    { personaje: 'indice', texto: 'Al sereno del puerto, Lalo Pereyra, lo sacaron del agua esta mañana. ¿Sabés algo de eso?', si: LALO_MUERTO },
    { personaje: 'skitch', texto: '…', si: LALO_MUERTO },
    { personaje: 'indice', texto: 'Te propongo algo. Usá mi computadora. Mostrame quién trabaja DIRECTAMENTE para Codicia y después hablamos.' },
    { personaje: 'indice', texto: 'En la tabla empleados, jefe_id apunta a OTRO empleado de la misma tabla. Para unir una tabla consigo misma le ponés dos apodos: e (el empleado) y j (su jefe).' },
    { personaje: 'indice', texto: 'FROM empleados e JOIN empleados j ON e.jefe_id = j.id' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Cada empleado que tiene jefe, con el apellido de su jefe: columnas nombre, apellido (del empleado) y jefe (el apellido del jefe, con AS jefe).',
      solucion: 'SELECT e.nombre, e.apellido, j.apellido AS jefe FROM empleados e JOIN empleados j ON e.jefe_id = j.id;',
      ordenImporta: false,
      pistas: [
        'La misma tabla dos veces: empleados e y empleados j, unidas por e.jefe_id = j.id.',
        'SELECT e.nombre, e.apellido, j.apellido AS jefe FROM empleados e JOIN empleados j ON e.jefe_id = ____;',
        'SELECT e.nombre, e.apellido, j.apellido AS ____ FROM empleados e JOIN empleados j ON e.jefe_id = j.id;',
      ],
    },
    {
      tipo: 'consulta',
      anotar: 'Responden directo a Codicia: Bruno Codicia, Ernesto Firma, Nélida Sello, Tobías Fachada y Ramona "Mamba" Ruiz.',
      objetivo: "Ahora solo los que responden directo a Clemente Codicia: nombre y apellido de los empleados cuyo jefe se llama Clemente Codicia.",
      solucion: "SELECT e.nombre, e.apellido FROM empleados e JOIN empleados j ON e.jefe_id = j.id WHERE j.nombre = 'Clemente' AND j.apellido = 'Codicia';",
      ordenImporta: false,
      pistas: [
        'La misma unión, con un WHERE sobre el jefe (j): nombre Clemente y apellido Codicia.',
        "SELECT e.nombre, e.apellido FROM empleados e JOIN empleados j ON e.jefe_id = j.id WHERE j.nombre = 'Clemente' AND j.________ = 'Codicia';",
        "SELECT e.nombre, e.apellido FROM empleados e JOIN empleados j ON e.jefe_id = j.id WHERE _.nombre = 'Clemente' AND _.apellido = 'Codicia';",
      ],
      despues: [
        { personaje: 'skitch', texto: 'Firma, Sello, Fachada… y Ramona Ruiz. ¡Mamba trabaja para Codicia!' },
        { personaje: 'indice', texto: 'La que te "atrapó" cobra de Codicia. Y los otros tres son testaferros: ponen la cara y la firma en empresas que son de él.' },
        { personaje: 'indice', texto: 'Bueno, pibe. Hagamos un trato. Pero algo me tenés que dar.' },
      ],
    },
    {
      tipo: 'eleccion',
      pregunta: 'Índice quiere un trato para dejarte ir. ¿Qué le das?',
      opciones: [
        {
          id: 'lista',
          nombre: 'La lista de testaferros',
          retrato: 'indice',
          etiqueta: 'dilema',
          descripcion: 'Le dejás la consulta y los nombres. Si Índice es honesto, es el principio del fin de Codicia.',
          efecto: { honor: 10, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'indice', texto: 'Con esto puedo mirar donde antes no me dejaban mirar.' },
            { personaje: 'indice', texto: 'Andate por la puerta de atrás. Y que no te vea robando a nadie del barrio.' },
          ],
        },
        {
          id: 'delatar',
          nombre: 'Entregar a Doña Selecta',
          retrato: 'selecta',
          etiqueta: 'dilema',
          descripcion: 'Índice quiere el nombre de quien te enseña. Si le das el de Selecta, salís ya. Ella te enseñó todo.',
          efecto: { honor: -40, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'indice', texto: 'Selecta Fuentes. Ex jefa de sistemas de la Municipalidad… Ya me lo imaginaba.' },
            { personaje: 'narrador', texto: 'Skitch sale libre. Esa noche, la ventana de la cocina de Selecta queda a oscuras.' },
          ],
        },
        {
          id: 'callar',
          nombre: 'No decir nada',
          retrato: 'skitch',
          etiqueta: 'dilema',
          descripcion: 'Ni una palabra. Bit sabe dónde estás y no va a dejarte acá.',
          efecto: { honor: 15, botin: 0, barrio: 0 },
          requiere: { si: BIT_EN_LA_BANDA, texto: 'Bit se fue después de lo del muelle. Nadie va a venir a buscarte.' },
          alElegir: [
            { personaje: 'indice', texto: 'Como quieras. Te quedás a dormir acá.' },
            { personaje: 'narrador', texto: 'A las 5 de la mañana, algo picotea la ventanita del calabozo. Es Bit, con una ganzúa en el pico.' },
            { personaje: 'bit', texto: '¡Cruu! (Traducción: "¿Me extrañaste?")' },
          ],
        },
      ],
    },
  ],
  botin: 10_000,
  escenaFinal: [{ personaje: 'narrador', texto: 'Afuera ya amanece. En la Torre Codicia, alguien recibe un llamado: "Se escapó".' }],
}
