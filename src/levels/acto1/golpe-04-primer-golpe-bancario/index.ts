import type { Nivel } from '../../tipos'

// Golpe 4 · Primer golpe bancario
export const golpe04: Nivel = {
  id: 4,
  acto: 1,
  titulo: 'Primer golpe bancario',
  tipo: 'banco',
  concepto: 'WHERE con números',
  fondo: 'guarida_selecta',
  actores: [{ sprite: 'selecta', x: 214, espejo: true }, { sprite: 'bit', x: 180 }],
  tablas: ['vecinos', 'cuentas'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'La cocina de Doña Selecta. Desde hoy, la guarida de la banda.' },
    { personaje: 'selecta', texto: 'Ahora vamos a lo bueno: el banco. Con la notebook podés pasar plata de cualquier cuenta a la tuya.' },
    { personaje: 'selecta', texto: 'Pero ojo a quién se la sacás. Una cosa es robarle a un usurero y otra a una jubilada. El barrio se entera de todo.' },
    { personaje: 'bit', texto: '¡Cruu! (Te llegó un mensaje al celular: tres objetivos posibles. Mirá la app Objetivos.)' },
  ],
  pasos: [
    {
      tipo: 'eleccion',
      pregunta: '¿A quién le robás?',
      opciones: [
        {
          id: 'prestado',
          nombre: 'Pedro Prestado',
          retrato: 'prestado',
          etiqueta: 'sobra',
          descripcion: 'Usurero. Le presta a jubilados al 300 %. Tiene millones en el banco: si le sacás poquito, ni se entera.',
          vars: { nombre: 'Pedro Prestado', vecino_id: 2 },
          honor: 15,
          alElegir: [{ personaje: 'selecta', texto: 'Así me gusta. Que devuelva un poco de lo que les sacó a los jubilados.' }],
          trasRobo: [
            { personaje: 'skitch', texto: 'Ni se va a dar cuenta. Y el 70 % va directo al barrio.' },
            { personaje: 'narrador', texto: 'Al otro día, Doña Rosa encontró un sobre con plata debajo de la puerta.' },
          ],
        },
        {
          id: 'rosa',
          nombre: 'Rosa Benítez',
          retrato: 'rosa',
          etiqueta: 'necesita',
          descripcion: 'Jubilada del barrio. Prestado ya la estafó una vez. En su cuenta está la jubilación del mes.',
          vars: { nombre: 'Rosa Benítez', vecino_id: 5 },
          honor: -20,
          alElegir: [{ personaje: 'selecta', texto: '¿A Rosa? …Es tu decisión, nene. Pero acordate de para qué empezamos esto.' }],
          trasRobo: [
            { personaje: 'narrador', texto: 'Al otro día, Rosa fue al banco a cobrar y le faltaba la plata de los remedios.' },
            { personaje: 'bit', texto: '…cruu. (Bit te mira y no dice nada.)' },
          ],
        },
        {
          id: 'tito',
          nombre: 'Tito Gómez',
          retrato: 'tito',
          etiqueta: 'necesita',
          descripcion: 'Kiosquero del barrio. Junta moneda por moneda para pagar el alquiler del local.',
          vars: { nombre: 'Tito Gómez', vecino_id: 6 },
          honor: -15,
          alElegir: [{ personaje: 'selecta', texto: '¿A Tito? Si el kiosco cierra, el barrio se queda sin fiado…' }],
          trasRobo: [
            { personaje: 'narrador', texto: 'Esa semana el kiosco de Tito no abrió. Tenía que juntar para el alquiler.' },
            { personaje: 'bit', texto: '…cruu.' },
          ],
        },
      ],
    },
    {
      tipo: 'consulta',
      antes: [{ personaje: 'selecta', texto: 'Para robar una cuenta primero hay que encontrarla. Los números van SIN comillas: WHERE vecino_id = 2.' }],
      anotar: 'Cuenta de {nombre}: id {vecino_id}. Si le sobra la plata, robale como máximo el 5 % del saldo.',
      objetivo: 'Buscá la cuenta de {nombre}: mostrá todas las columnas de la tabla cuentas donde vecino_id sea {vecino_id}.',
      solucion: 'SELECT * FROM cuentas WHERE vecino_id = {vecino_id};',
      ordenImporta: false,
      pistas: [
        'Los números se escriben sin comillas: WHERE vecino_id = 5',
        'SELECT * FROM cuentas WHERE vecino_id = ___;',
        'SELECT * FROM cuentas WHERE vecino_id = {vecino_id};',
      ],
    },
    {
      tipo: 'transferencia',
      antes: [{ personaje: 'selecta', texto: 'Ahora sí: el comando es  transferir <id de la cuenta> <monto>  (sin puntos en el número). Mirá el id y el saldo en el resultado.' }],
      objetivo: 'Robale a {nombre} con el comando: transferir <id de la cuenta> <monto>.',
      pistas: [
        'El id de la cuenta está en la columna id del resultado anterior.',
        'Si le sobra la plata, el 5 % del saldo es: saldo × 5 ÷ 100. No te pases.',
        'Ejemplo: si la cuenta 2 tiene 4800000, el 5 % es 240000 → transferir 2 240000',
      ],
    },
  ],
  botin: 5_000,
  escenaFinal: [
    { personaje: 'selecta', texto: 'Primer golpe bancario. Mirá la app Banco del celular: ahí ves tu plata, la del barrio y tu HONOR.' },
    { personaje: 'selecta', texto: 'Si le robás a los que les sobra, el barrio te quiere. Si le robás a los que necesitan… te vas pareciendo a Codicia.' },
  ],
}
