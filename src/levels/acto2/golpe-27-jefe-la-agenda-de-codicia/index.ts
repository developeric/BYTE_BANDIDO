import type { Nivel } from '../../tipos'
import { GATO_VIGILADO, LALO_MUERTO, BIT_EN_LA_BANDA, SELECTA_DELATADA, SELECTA_CONFIA, INDICE_ALIADO, PRUEBAS_A_VERA, PRUEBAS_VENDIDAS, GATO_MUERTO, MANOS_SUCIAS, selecta } from '../decisiones'

// Golpe 27 · JEFE: La agenda de Codicia
export const golpe27: Nivel = {
  id: 27,
  acto: 2,
  titulo: 'JEFE: La agenda de Codicia',
  tipo: 'jefe',
  concepto: 'UNION y fechas',
  fondo: 'torre_codicia',
  actores: [
    { sprite: 'gato', x: 200, espejo: true, si: { no: GATO_MUERTO } },
    { sprite: 'bit', x: 60, si: BIT_EN_LA_BANDA },
  ],
  tablas: ['agenda', 'eventos', 'movimientos', 'cuentas', 'vecinos'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'Torre Codicia, piso 30. El Gato abrió la puerta de servicio "con una tarjeta que encontró".' },
    { personaje: 'gato', texto: 'La agenda privada de Codicia está en la tabla agenda. Sus actos públicos, en eventos. Hay que verlas JUNTAS.' },
    { personaje: 'gato', texto: 'UNION pega los resultados de dos SELECT, uno abajo del otro. Tienen que tener la misma cantidad de columnas. Los nombres los pone el primero.' },
    { personaje: 'gato', texto: 'Las fechas son texto con forma AAAA-MM-DD. Por eso se pueden comparar y ordenar: BETWEEN \'2026-12-18\' AND \'2026-12-21\'.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'La semana de Codicia: su agenda (vecino_id = 1) y los eventos que organiza (organizador_id = 1) juntos con UNION. Columnas fecha, hora y actividad (en eventos la columna se llama nombre: usá nombre AS actividad).',
      solucion: 'SELECT fecha, hora, actividad FROM agenda WHERE vecino_id = 1 UNION SELECT fecha, hora, nombre AS actividad FROM eventos WHERE organizador_id = 1;',
      ordenImporta: false,
      pistas: [
        'Dos SELECT con las mismas 3 columnas, unidos por la palabra UNION.',
        'SELECT fecha, hora, actividad FROM agenda WHERE vecino_id = 1 _____ SELECT fecha, hora, nombre AS actividad FROM eventos WHERE organizador_id = 1;',
        'SELECT fecha, hora, actividad FROM agenda WHERE vecino_id = 1 UNION SELECT fecha, hora, ______ AS actividad FROM eventos WHERE organizador_id = 1;',
      ],
    },
    {
      tipo: 'consulta',
      anotar: 'Codicia viaja a Puerto Consulta del 18 al 21 de diciembre: la Torre Codicia queda vacía.',
      objetivo: "¿Qué hace Codicia entre el 18 y el 21 de diciembre? Columnas fecha, actividad y lugar de su agenda (vecino_id = 1) con fecha BETWEEN '2026-12-18' AND '2026-12-21'.",
      solucion: "SELECT fecha, actividad, lugar FROM agenda WHERE vecino_id = 1 AND fecha BETWEEN '2026-12-18' AND '2026-12-21';",
      ordenImporta: false,
      pistas: [
        'Las fechas van entre comillas, como texto.',
        "SELECT fecha, actividad, lugar FROM agenda WHERE vecino_id = 1 AND fecha _______ '2026-12-18' AND '2026-12-21';",
        "SELECT fecha, actividad, lugar FROM agenda WHERE vecino_id = 1 AND fecha BETWEEN '2026-12-18' ___ '2026-12-21';",
      ],
      despues: [
        { personaje: 'skitch', texto: 'Del 18 al 21 está de viaje en Puerto Consulta. La Torre va a estar vacía.' },
        { personaje: 'gato', texto: '¡Te dije! Bueno… voy a buscar el auto. Ustedes revisen las cuentas de la empresa, que es lo importante.' },
        { personaje: 'narrador', texto: 'El Gato sale del despacho. Demasiado rápido.' },
        { personaje: 'bit', texto: '¡CRUU! (Bit grabó al Gato hablando por teléfono en el pasillo. Dijo "la guarida" y "ahora".)', si: { todas: [GATO_VIGILADO, BIT_EN_LA_BANDA] } },
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Los pagos que hizo la cuenta de Grupo Codicia (cuenta_origen = 70) a personas: nombre, apellido, monto y concepto (movimientos → cuentas por cuenta_destino → vecinos).',
      solucion: 'SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id WHERE m.cuenta_origen = 70;',
      ordenImporta: false,
      pistas: [
        'Es el JOIN de 3 tablas del Golpe 22, con otro WHERE.',
        'SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id WHERE m.____________ = 70;',
        'SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.____________ = c.id JOIN vecinos v ON c.vecino_id = v.id WHERE m.cuenta_origen = 70;',
      ],
      despues: [
        { personaje: 'skitch', texto: 'Gastón Cartesiano… un millón y medio… "Datos de la guarida". ¡El Gato nos vendió!' },
        selecta('(por teléfono) ¡Skitch! ¡Hay patrulleros en la puerta! ¡Están rompiendo la puerta de la cocina!'),
        { personaje: 'narrador', texto: 'La policía entra en la cocina vacía de Selecta. Se llevan todo: las notebooks, el mapa, las fotos.', si: SELECTA_DELATADA },
        { personaje: 'narrador', texto: 'Selecta salta por la terraza con su notebook bajo el brazo. Se salvó, pero la guarida está perdida.', si: SELECTA_CONFIA },
        { personaje: 'narrador', texto: 'Skitch sube a la terraza de la Torre. Ahí está el Gato, esperando el auto de Codicia.' },
        { personaje: 'gato', texto: 'No es personal, colega. Codicia paga mejor que la justicia. Siempre.' },
      ],
    },
    {
      tipo: 'eleccion',
      pregunta: 'El Gato está solo en la terraza, al borde, esperando el auto de Codicia. ¿Qué hacés?',
      opciones: [
        {
          id: 'perdonar',
          nombre: 'Dejarlo ir',
          retrato: 'gato',
          etiqueta: 'dilema',
          descripcion: 'Que se vaya con su plata sucia. Algún día va a tener que mirarse al espejo.',
          efecto: { honor: 15, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'gato', texto: '¿No me vas a hacer nada? ¿Por qué?' },
            { personaje: 'skitch', texto: 'Porque yo no soy Codicia.' },
            { personaje: 'narrador', texto: 'El Gato baja la mirada. Cuando llega el auto, duda un segundo antes de subir.' },
          ],
        },
        {
          id: 'entregar',
          nombre: 'Entregarlo a Índice',
          retrato: 'indice',
          etiqueta: 'dilema',
          descripcion: 'Lo atás con su propia corbata y le mandás la ubicación al Comisario. Que lo juzgue la ley.',
          efecto: { honor: 10, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'gato', texto: '¡Esto es una falta total de estilo, colega!' },
            { personaje: 'indice', texto: '(por teléfono) Recibido. Paso a buscarlo. Y Skitch… esta vez te debo una.', si: INDICE_ALIADO },
            { personaje: 'indice', texto: '(por teléfono) Recibido. No creas que esto te salva a vos.', si: { no: INDICE_ALIADO } },
            { personaje: 'bit', texto: '¡Cruu! (Bit le entrega a Índice la grabación del pasillo.)', si: { todas: [GATO_VIGILADO, BIT_EN_LA_BANDA] } },
          ],
        },
        {
          id: 'empujar',
          nombre: 'Empujarlo de la terraza',
          retrato: 'gato',
          etiqueta: 'dilema',
          descripcion: 'Treinta pisos. Nadie vio nada. No hay vuelta atrás.',
          efecto: { honor: -50, botin: 0, barrio: 0 },
          apagon: true,
          alElegir: [
            { personaje: 'gato', texto: 'Colega, esperá, esper…' },
            { personaje: 'narrador', texto: 'Un grito corto. Después, solo el viento de la terraza.' },
            { personaje: 'narrador', texto: 'Cuando llega el auto de Codicia, no hay nadie esperándolo.' },
          ],
        },
      ],
    },
  ],
  botin: 30_000,
  escenaFinal: [
    { personaje: 'narrador', texto: 'Skitch baja por la escalera de incendios mientras amanece sobre Puerto Registro.' },
    // Lo que pasó con la verdad
    { personaje: 'vera', texto: '(en el diario) TAPA: "La Fundación Sonrisa era de Codicia". La ciudad entera la está leyendo.', si: PRUEBAS_A_VERA },
    { personaje: 'codicia', texto: '(por teléfono) Gracias por las pruebas, Skitch. Quedaron hermosas en mi trituradora.', si: PRUEBAS_VENDIDAS },
    // Las manos sucias
    { personaje: 'narrador', texto: 'En el barrio ya no te dicen Robin Hood. Te dicen "el Sombra", y cierran la puerta cuando pasás.', si: MANOS_SUCIAS },
    { personaje: 'selecta', texto: 'Te enseñé a leer tablas, Skitch. No a borrar personas.', si: { todas: [MANOS_SUCIAS, SELECTA_CONFIA] } },
    // Selecta
    { personaje: 'selecta', texto: 'Perdimos la guarida, pero no la vergüenza. Mañana empezamos de nuevo.', si: { todas: [SELECTA_CONFIA, { no: MANOS_SUCIAS }] } },
    { personaje: 'narrador', texto: 'De Doña Selecta, ni noticias. Su cocina sigue cerrada.', si: SELECTA_DELATADA },
    // Bit
    { personaje: 'bit', texto: '¡Cruu! (Bit se acomoda en tu capucha. La banda del Bit sigue viva.)', si: BIT_EN_LA_BANDA },
    { personaje: 'narrador', texto: 'A veces, en el puerto, una paloma se posa cerca. Nunca tan cerca como antes.', si: LALO_MUERTO },
    // Cierre según el honor
    { personaje: 'indice', texto: 'Pibe, Codicia está nervioso. Eso es nuevo. Seguí así… y no hagas que me arrepienta.', si: { todas: [INDICE_ALIADO, { honorMin: 20 }] } },
    { personaje: 'mamba', texto: 'Al jefe le gustás, Skitch. Dice que sos de los nuestros. Pensalo.', si: { honorMax: -40 } },
    { personaje: 'narrador', texto: 'FIN DEL ACTO 2. Sin guarida y con la sospecha al máximo, Skitch va a tener que dejar de solo leer la base… y empezar a escribirla.' },
  ],
}
