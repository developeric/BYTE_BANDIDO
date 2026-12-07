import type { Nivel } from '../../tipos'

// Golpe 7 · Los más ricos de la ciudad
export const golpe07: Nivel = {
  id: 7,
  acto: 1,
  titulo: 'Los más ricos de la ciudad',
  tipo: 'banco',
  concepto: 'ORDER BY',
  fondo: 'guarida_selecta',
  actores: [{ sprite: 'selecta', x: 214, espejo: true }],
  tablas: ['vecinos', 'cuentas'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Para ver quién tiene más plata se ORDENA: ORDER BY saldo DESC. DESC es de mayor a menor; ASC, de menor a mayor.' },
    { personaje: 'selecta', texto: 'Pero cuidado: una cuenta con mucha plata no siempre es de alguien rico. Leé la columna descripcion.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Mostrá todas las cuentas (todas las columnas) ordenadas por saldo, de mayor a menor.',
      solucion: 'SELECT * FROM cuentas ORDER BY saldo DESC;',
      ordenImporta: true,
      pistas: [
        'ORDER BY va al final. DESC = de mayor a menor.',
        'SELECT * FROM cuentas ORDER BY ___ DESC;',
        'SELECT * FROM cuentas ORDER BY saldo ____;',
      ],
    },
    {
      tipo: 'eleccion',
      anotar: 'Las 3 cuentas más grandes: Codicia (id 1), Coimas (id 10) y el Comedor Los Gurises de Marga (id 11).',
      pregunta: 'Las tres cuentas más grandes. ¿A quién le robás?',
      opciones: [
        {
          id: 'codicia',
          nombre: 'Clemente Codicia',
          retrato: 'codicia',
          etiqueta: 'sobra',
          descripcion: 'El dueño de medio Puerto Registro. 98 millones en el Banco Codicia.',
          bloqueada: 'Su banco tiene seguridad nivel bóveda. Todavía no estás listo.',
        },
        {
          id: 'coimas',
          nombre: 'Fermín Coimas',
          retrato: 'coimas',
          etiqueta: 'sobra',
          descripcion: 'Concejal. Cobra por cada obra que nunca se hace. Su cuenta dice "Gastos de representación"… ¿de qué?',
          vars: { nombre: 'Fermín Coimas', vecino_id: 10 },
          honor: 20,
          alElegir: [{ personaje: 'selecta', texto: 'Un concejal coimero. Ese no va a extrañar unos pesos.' }],
          trasRobo: [{ personaje: 'narrador', texto: 'Esa noche se prendieron los faroles rotos de la plaza. Nadie sabe quién los pagó.' }],
        },
        {
          id: 'comedor',
          nombre: 'Comedor Los Gurises',
          retrato: 'marga',
          etiqueta: 'necesita',
          descripcion: 'La cuenta está a nombre de Marga Díaz, pero es la plata del comedor: le da de comer a 200 chicos.',
          vars: { nombre: 'el Comedor Los Gurises', vecino_id: 11 },
          honor: -30,
          alElegir: [{ personaje: 'selecta', texto: '¿La plata del comedor? Skitch… pensalo bien.' }],
          trasRobo: [
            { personaje: 'marga', texto: '¿Cómo que no hay plata? ¡Mañana vienen los chicos a comer!' },
            { personaje: 'bit', texto: '…cruu.' },
          ],
        },
      ],
    },
    {
      tipo: 'transferencia',
      objetivo: 'Robale a {nombre} con: transferir <id de la cuenta> <monto>. El id y el saldo están en el resultado ordenado.',
      pistas: [
        'En esta base, el id de cada cuenta es igual al id del vecino.',
        'Para alguien a quien le sobra: monto máximo = saldo × 5 ÷ 100.',
        'Ejemplo con 12400000 de saldo: 12400000 × 5 ÷ 100 = 620000.',
      ],
    },
  ],
  botin: 5_000,
  escenaFinal: [{ personaje: 'selecta', texto: 'Ya sabés ordenar. Y ya sabés que el orden no te dice quién es bueno y quién no.' }],
}
