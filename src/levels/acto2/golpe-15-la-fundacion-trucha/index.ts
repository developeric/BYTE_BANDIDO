import type { Nivel } from '../../tipos'

// Golpe 15 · La fundación trucha
export const golpe15: Nivel = {
  id: 15,
  acto: 2,
  titulo: 'La fundación trucha',
  tipo: 'banco',
  concepto: 'SUM',
  fondo: 'centro_banco',
  actores: [{ sprite: 'bit', x: 60 }],
  tablas: ['movimientos', 'cuentas'],
  escenaIntro: [
    { personaje: 'narrador', texto: 'En el Centro, un cartel gigante: "FUNDACIÓN SONRISA: AYUDAMOS A LOS QUE MENOS TIENEN".' },
    { personaje: 'skitch', texto: 'A Rosa le pidieron una "donación" para cobrar la jubilación más rápido. Nunca más supo nada.' },
    { personaje: 'selecta', texto: '(por teléfono) La tabla movimientos guarda cada transferencia: de qué cuenta sale (cuenta_origen), a cuál llega (cuenta_destino) y cuánto (monto).' },
    { personaje: 'selecta', texto: 'SUM(columna) suma todos los valores. La cuenta de la fundación es la 77.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: '¿Cuánta plata recibió la Fundación Sonrisa? Sumá el monto de los movimientos con cuenta_destino = 77. Una columna llamada total.',
      solucion: 'SELECT SUM(monto) AS total FROM movimientos WHERE cuenta_destino = 77;',
      ordenImporta: false,
      pistas: [
        'SUM(monto) suma la columna monto de las filas que pasan el WHERE.',
        'SELECT SUM(monto) AS total FROM movimientos WHERE ______________ = 77;',
        'SELECT SUM(monto) AS total FROM movimientos WHERE cuenta_destino = __;',
      ],
    },
    {
      tipo: 'consulta',
      anotar: 'Fundación Sonrisa = cuenta 77. Recibió $2.035.000 en "donaciones" y le pasó $1.900.000 a Grupo Codicia (cuenta 70).',
      objetivo: '¿Y cuánto SALIÓ de la fundación? Sumá los movimientos con cuenta_origen = 77. Columna total.',
      solucion: 'SELECT SUM(monto) AS total FROM movimientos WHERE cuenta_origen = 77;',
      ordenImporta: false,
      pistas: [
        'Ahora la fundación es la que manda la plata: cambiá destino por origen.',
        'SELECT SUM(monto) AS total FROM movimientos WHERE _____________ = 77;',
        'SELECT SUM(monto) AS total FROM movimientos WHERE cuenta_origen = __;',
      ],
      despues: [
        { personaje: 'skitch', texto: 'Entraron dos millones y salieron casi todos… a la cuenta 70: Grupo Codicia.' },
        { personaje: 'selecta', texto: 'La "fundación" es un colador con moño. Codicia le saca a los jubilados y lo hace pasar por caridad.' },
      ],
    },
    {
      tipo: 'eleccion',
      anotar: 'Objetivo de esta noche: {nombre}, cuenta {cuenta_id}.',
      pregunta: 'Hay dos cuentas fáciles de vaciar esta noche. ¿A quién le robás?',
      opciones: [
        {
          id: 'fundacion',
          nombre: 'Fundación Sonrisa',
          retrato: 'codicia',
          etiqueta: 'sobra',
          descripcion: 'Cuenta 77. Plata que les sacaron a los jubilados con cuentos. Codicia ni la cuenta.',
          vars: { nombre: 'la Fundación Sonrisa', cuenta_id: 77 },
          honor: 20,
          alElegir: [{ personaje: 'selecta', texto: 'Devolverle a los jubilados lo que les robaron. Eso es Robin Hood.' }],
          trasRobo: [{ personaje: 'narrador', texto: 'A la mañana, cada jubilado de Las Moras encontró un sobre debajo de la puerta. Rosa lloró de risa.' }],
        },
        {
          id: 'escuela',
          nombre: 'Cooperadora de la Escuela N° 4',
          retrato: 'vecino',
          etiqueta: 'necesita',
          descripcion: 'Cuenta 78. Lo que juntan los padres para útiles. Está en la Caja Popular y nadie la vigila.',
          vars: { nombre: 'la cooperadora de la escuela', cuenta_id: 78 },
          honor: -30,
          alElegir: [{ personaje: 'selecta', texto: '¿La plata de los útiles? Skitch, eso no es robarle a Codicia. Es robarle a los pibes.' }],
          trasRobo: [{ personaje: 'narrador', texto: 'En la Escuela N° 4 se suspendió la entrega de útiles. La maestra Marta no supo qué decirles a los chicos.' }],
        },
      ],
    },
    {
      tipo: 'transferencia',
      objetivo: 'Robale a {nombre} con: transferir <id de la cuenta> <monto>. Ojo: las cuentas de empresas tienen su propio id (no es el del vecino); está en la columna id de cuentas.',
      pistas: [
        'Mirá la cuenta con: SELECT * FROM cuentas WHERE id = {cuenta_id};',
        'Si le sobra: monto máximo = saldo × 5 ÷ 100. Si lo necesita: hasta todo el saldo.',
        'transferir {cuenta_id} <monto>   (el monto sin puntos)',
      ],
    },
  ],
  botin: 20_000,
  escenaFinal: [{ personaje: 'bit', texto: 'Cruu. (Bit picotea el cartel de la fundación hasta que se le cae la S.)' }],
}
