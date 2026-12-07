import type { Nivel } from '../../tipos'
import { LALO_VIVO, BIT_EN_LA_BANDA, SELECTA_DELATADA, SELECTA_CONFIA, bit, selecta } from '../decisiones'

// Golpe 25 · Empresas fantasma
export const golpe25: Nivel = {
  id: 25,
  acto: 2,
  titulo: 'Empresas fantasma',
  tipo: 'banco',
  concepto: 'NOT EXISTS e IN con subconsulta',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 230, espejo: true, si: SELECTA_CONFIA },
    { sprite: 'gato', x: 190, espejo: true },
    { sprite: 'bit', x: 96, si: BIT_EN_LA_BANDA },
  ],
  tablas: ['empresas', 'empleados', 'contratos', 'cuentas'],
  escenaIntro: [
    selecta('Volviste. Por la ventana de atrás, como corresponde.'),
    { personaje: 'narrador', texto: 'La cocina de Selecta está vacía. Hay una nota en la heladera: "No me busques."', si: SELECTA_DELATADA },
    { personaje: 'gato', texto: 'Colega, ¡te escapaste! Yo… quise ir a ayudarte, pero tenía turno con el veterinario.' },
    { personaje: 'gato', texto: 'Mirá esto: hay empresas de Codicia que cobran contratos de la Municipalidad pero no tienen NI UN empleado. Empresas fantasma.' },
    { personaje: 'gato', texto: 'NOT EXISTS pregunta "¿no existe ninguna fila que cumpla esto?": WHERE NOT EXISTS (SELECT 1 FROM empleados x WHERE x.empresa_id = e.id)' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      anotar: 'Empresas fantasma (sin empleados): Consultora Humo, Limpiezas Brillo Total e Inversiones Nube (cuenta 75).',
      objetivo: 'El nombre de las empresas que no tienen ningún empleado.',
      solucion: 'SELECT nombre FROM empresas e WHERE NOT EXISTS (SELECT 1 FROM empleados x WHERE x.empresa_id = e.id);',
      ordenImporta: false,
      pistas: [
        'La subconsulta busca empleados de ESA empresa (x.empresa_id = e.id). NOT EXISTS se queda con las que no tienen.',
        'SELECT nombre FROM empresas e WHERE NOT EXISTS (SELECT 1 FROM empleados x WHERE x.empresa_id = ____);',
        'SELECT nombre FROM empresas e WHERE ___ ______ (SELECT 1 FROM empleados x WHERE x.empresa_id = e.id);',
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Los contratos (obra y monto) de esas empresas fantasma: los de las empresas cuyo id NO está en la lista de empresa_id de empleados.',
      solucion: 'SELECT obra, monto FROM contratos WHERE empresa_id NOT IN (SELECT empresa_id FROM empleados);',
      ordenImporta: false,
      pistas: [
        'NOT IN (subconsulta) compara contra una lista que arma otra consulta.',
        'SELECT obra, monto FROM contratos WHERE empresa_id NOT IN (SELECT __________ FROM empleados);',
        'SELECT obra, monto FROM contratos WHERE empresa_id ___ __ (SELECT empresa_id FROM empleados);',
      ],
      despues: [{ personaje: 'skitch', texto: 'Más de diez millones en "estudios" y "asesorías" que nadie hizo. Y el hospital del puerto, sin empezar.' }],
    },
    {
      tipo: 'eleccion',
      anotar: 'Objetivo de esta noche: {nombre}, cuenta {cuenta_id}.',
      pregunta: 'El Gato tiene dos ideas para el golpe de esta noche. ¿Cuál hacés?',
      opciones: [
        {
          id: 'nube',
          nombre: 'Inversiones Nube',
          retrato: 'codicia',
          etiqueta: 'sobra',
          descripcion: 'Cuenta 75. Una empresa sin empleados que cobró casi seis millones por "asesorías". Nadie va a reclamar.',
          vars: { nombre: 'Inversiones Nube', cuenta_id: 75 },
          honor: 15,
          alElegir: [{ personaje: 'gato', texto: 'Robarle a un fantasma. Poético.' }],
          trasRobo: [{ personaje: 'narrador', texto: 'Esa semana el comedor de Marga recibió una donación anónima. El cartel dice: "Gracias, Nube".' }],
        },
        {
          id: 'lalo',
          nombre: 'Los ahorros de Lalo',
          retrato: 'lalo',
          etiqueta: 'necesita',
          descripcion: 'Cuenta 61. El sereno del puerto. El Gato dice que "sabe demasiado" y que así aprende.',
          vars: { nombre: 'Lalo, el sereno', cuenta_id: 61 },
          honor: -25,
          requiere: { si: LALO_VIVO, texto: 'Lalo ya no está.' },
          alElegir: [{ personaje: 'gato', texto: 'Los testigos que hablan, pagan. Así funciona el mundo, colega.' }],
          trasRobo: [{ personaje: 'lalo', texto: '(en el puerto) ¿Mis ahorros…? Treinta años de noches sin dormir…' }],
        },
      ],
    },
    {
      tipo: 'transferencia',
      objetivo: 'Robale a {nombre}: transferir <id de la cuenta> <monto>. El id es {cuenta_id}.',
      pistas: [
        'Mirá el saldo con: SELECT * FROM cuentas WHERE id = {cuenta_id};',
        'Si le sobra: no más del 5 % del saldo. Si lo necesita: hasta todo.',
        'transferir {cuenta_id} <monto>   (sin puntos)',
      ],
    },
  ],
  botin: 20_000,
  escenaFinal: [
    selecta('Fantasmas que cobran y un hospital que no existe. Codicia se está quedando sin escondites.'),
    bit('¿Cruu? (Bit vio que el Gato sacó una foto de la cocina. Y del mapa de la pared.)'),
  ],
}
