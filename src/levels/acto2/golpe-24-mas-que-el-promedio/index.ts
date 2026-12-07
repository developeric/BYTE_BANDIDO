import type { Nivel } from '../../tipos'
import { BIT_EN_LA_BANDA, SELECTA_DELATADA, bit } from '../decisiones'

// Golpe 24 · Más que el promedio
export const golpe24: Nivel = {
  id: 24,
  acto: 2,
  titulo: 'Más que el promedio',
  tipo: 'dilema',
  concepto: 'Subconsulta',
  fondo: 'centro_banco',
  actores: [
    { sprite: 'vera', x: 210, espejo: true },
    { sprite: 'bit', x: 60, si: BIT_EN_LA_BANDA },
  ],
  tablas: ['cuentas'],
  escenaIntro: [
    { personaje: 'vera', texto: 'Vera Verdad, del diario El Puerto. Sé quién sos, Skitch. Y sé que tenés lo que yo necesito: pruebas.' },
    { personaje: 'vera', texto: 'Me enteré de lo de Selecta. No sé si puedo confiar en alguien que entrega a los suyos.', si: SELECTA_DELATADA },
    { personaje: 'vera', texto: 'Quiero las cuentas que tienen más plata que el promedio de la ciudad. Pero el promedio cambia… ¿cómo lo ponés en el WHERE?' },
    { personaje: 'vera', texto: 'Con una SUBCONSULTA: una consulta adentro de otra, entre paréntesis. WHERE saldo > (SELECT AVG(saldo) FROM cuentas)' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Todas las columnas de las cuentas con saldo mayor al promedio de todas las cuentas.',
      solucion: 'SELECT * FROM cuentas WHERE saldo > (SELECT AVG(saldo) FROM cuentas);',
      ordenImporta: false,
      pistas: [
        'La subconsulta calcula el promedio; el WHERE compara cada saldo contra ese número.',
        'SELECT * FROM cuentas WHERE saldo > (SELECT ___(saldo) FROM cuentas);',
        'SELECT * FROM cuentas WHERE saldo > (______ AVG(saldo) FROM cuentas);',
      ],
      despues: [{ personaje: 'vera', texto: 'Codicia, Coimas, Prestado, Bruno… y el comedor de Marga, que es la plata de los chicos. El resto de la ciudad está abajo del promedio.' }],
    },
    {
      tipo: 'consulta',
      anotar: 'Las empresas con más plata: Grupo Codicia (cuenta 70), Inversiones Nube (75) y Fundación Sonrisa (77).',
      objetivo: "Ahora solo las cuentas de empresas (descripcion que empieza con 'Cuenta de') que tienen más plata que el promedio DE LAS EMPRESAS. Columnas id, descripcion y saldo.",
      solucion: "SELECT id, descripcion, saldo FROM cuentas WHERE descripcion LIKE 'Cuenta de%' AND saldo > (SELECT AVG(saldo) FROM cuentas WHERE descripcion LIKE 'Cuenta de%');",
      ordenImporta: false,
      pistas: [
        "El mismo LIKE va dos veces: afuera y adentro de la subconsulta.",
        "SELECT id, descripcion, saldo FROM cuentas WHERE descripcion LIKE 'Cuenta de%' AND saldo > (SELECT AVG(saldo) FROM cuentas WHERE ___________ LIKE 'Cuenta de%');",
        "SELECT id, descripcion, saldo FROM cuentas WHERE descripcion ____ 'Cuenta de%' AND saldo > (SELECT AVG(saldo) FROM cuentas WHERE descripcion ____ 'Cuenta de%');",
      ],
      despues: [
        { personaje: 'vera', texto: 'Grupo Codicia, Inversiones Nube y la Fundación Sonrisa. Con esto armo la tapa del diario.' },
        { personaje: 'narrador', texto: 'Tu celular vibra. Número privado: "Te pago dos millones por esas consultas. Sin preguntas. — C."' },
      ],
    },
    {
      tipo: 'eleccion',
      pregunta: 'Vera quiere las pruebas. Codicia ofrece dos millones por ellas. ¿Qué hacés?',
      opciones: [
        {
          id: 'vera',
          nombre: 'Dárselas a Vera',
          retrato: 'vera',
          etiqueta: 'dilema',
          descripcion: 'Que toda la ciudad sepa lo que hace Codicia. No ganás un peso, pero ganás la verdad.',
          efecto: { honor: 15, botin: 0, barrio: 0 },
          alElegir: [{ personaje: 'vera', texto: 'Gracias, Skitch. La verdad no se vende. Mañana sale.' }],
        },
        {
          id: 'vender',
          nombre: 'Vendérselas a Codicia',
          retrato: 'codicia',
          etiqueta: 'dilema',
          descripcion: 'Dos millones en efectivo. Las pruebas terminan en una trituradora y Codicia sigue como si nada.',
          efecto: { honor: -35, botin: 2_000_000, barrio: 0 },
          alElegir: [
            { personaje: 'mamba', texto: 'Sabía que eras razonable. El jefe está contento.' },
            { personaje: 'vera', texto: 'Mi fuente me dejó plantada. Otra vez Codicia gana.' },
          ],
        },
        {
          id: 'guardar',
          nombre: 'Guardarlas por ahora',
          retrato: 'skitch',
          etiqueta: 'dilema',
          descripcion: 'Ni para Vera ni para Codicia. Todavía no sabés en quién confiar.',
          efecto: { honor: 0, botin: 0, barrio: 0 },
          alElegir: [{ personaje: 'vera', texto: 'Entiendo. Cuando estés listo, ya sabés dónde encontrarme.' }],
        },
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [bit('Cruu. (Bit se guarda una copia de las consultas en la pata. Por las dudas.)')],
}
