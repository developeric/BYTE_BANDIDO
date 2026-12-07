import type { Nivel } from '../../tipos'
import { LALO_MUERTO, LALO_VIVO } from '../decisiones'

// Golpe 20 · Puertas sin custodia
export const golpe20: Nivel = {
  id: 20,
  acto: 2,
  titulo: 'Puertas sin custodia',
  tipo: 'dilema',
  concepto: 'LEFT JOIN',
  fondo: 'puerto_muelle',
  actores: [
    { sprite: 'gato', x: 60 },
    { sprite: 'lalo', x: 210, espejo: true, si: LALO_VIVO },
  ],
  tablas: ['casas', 'guardias'],
  escenaIntro: [
    { personaje: 'gato', texto: 'Ahora lo importante: ¿qué casas de Codicia no tienen NI UN guardia?' },
    { personaje: 'gato', texto: 'El JOIN normal solo deja las casas que tienen guardia. El LEFT JOIN deja TODAS las casas de la izquierda, y si no tienen guardia, las columnas del guardia quedan en NULL.' },
    { personaje: 'gato', texto: 'Entonces: FROM casas c LEFT JOIN guardias g ON g.casa_id = c.id WHERE g.id IS NULL  →  las casas sin custodia.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      anotar: 'Codicia tiene 9 casas sin ningún guardia (LEFT JOIN … WHERE g.id IS NULL).',
      objetivo: 'La direccion de las casas de Codicia (duenio_id = 1) que no tienen ningún guardia.',
      solucion: 'SELECT c.direccion FROM casas c LEFT JOIN guardias g ON g.casa_id = c.id WHERE g.id IS NULL AND c.duenio_id = 1;',
      ordenImporta: false,
      pistas: [
        'LEFT JOIN guardias, y en el WHERE: g.id IS NULL AND c.duenio_id = 1.',
        'SELECT c.direccion FROM casas c LEFT JOIN guardias g ON g.casa_id = c.id WHERE g.id __ ____ AND c.duenio_id = 1;',
        'SELECT c.direccion FROM casas c ____ JOIN guardias g ON g.casa_id = c.id WHERE g.id IS NULL AND c.duenio_id = 1;',
      ],
      despues: [
        { personaje: 'narrador', texto: 'Una linterna te enfoca la cara.' },
        { personaje: 'lalo', texto: '¿Qué hacés acá, pibe? Soy Lalo, el sereno. Te vi con esa computadora frente a los depósitos de Codicia.' },
        { personaje: 'lalo', texto: 'Si mañana falta algo, yo tengo que decir lo que vi.' },
        { personaje: 'gato', texto: '(en voz baja) Colega… este nos puede arruinar todo.' },
      ],
    },
    {
      tipo: 'eleccion',
      pregunta: 'Lalo, el sereno, te vio. ¿Qué hacés?',
      opciones: [
        {
          id: 'explicar',
          nombre: 'Contarle la verdad',
          retrato: 'lalo',
          etiqueta: 'dilema',
          descripcion: 'Explicarle que vas contra Codicia y confiar en que no hable. Es un riesgo.',
          efecto: { honor: 10, botin: 0, barrio: 0 },
          alElegir: [
            { personaje: 'skitch', texto: 'No vengo a robarle a nadie del barrio, Lalo. Vengo por Codicia.' },
            { personaje: 'lalo', texto: '¿Codicia? Ese me debe tres sueldos. No vi nada, pibe. Y si me preguntan, tampoco.' },
          ],
        },
        {
          id: 'sobornar',
          nombre: 'Comprar su silencio',
          retrato: 'lalo',
          etiqueta: 'dilema',
          descripcion: 'Le das $100.000 para que se olvide de tu cara. La plata compra silencio… por un rato.',
          efecto: { honor: -5, botin: -100_000, barrio: 0 },
          alElegir: [{ personaje: 'lalo', texto: 'Con esto pago la luz de todo el invierno… No te vi, pibe.' }],
        },
        {
          id: 'silenciar',
          nombre: 'Silenciarlo para siempre',
          retrato: 'lalo',
          etiqueta: 'dilema',
          descripcion: 'Nadie lo extrañaría… ¿o sí? No hay vuelta atrás.',
          efecto: { honor: -60, botin: 0, barrio: 0 },
          apagon: true,
          alElegir: [
            { personaje: 'narrador', texto: 'La linterna cae al agua y se apaga.' },
            { personaje: 'narrador', texto: 'Cuando vuelve la luz, en el muelle ya no hay nadie. Solo el ruido del agua.' },
            { personaje: 'gato', texto: '…Bueno. Problema resuelto, ¿no?' },
            { personaje: 'bit', texto: '…' },
            { personaje: 'narrador', texto: 'Bit te mira una última vez y se va volando. No vuelve.' },
          ],
        },
      ],
    },
    {
      tipo: 'consulta',
      objetivo: 'Antes de irte: ¿cuántas casas de Codicia SÍ tienen guardia? Con JOIN (no LEFT) y COUNT(DISTINCT c.id), en una columna llamada custodiadas.',
      solucion: 'SELECT COUNT(DISTINCT c.id) AS custodiadas FROM casas c JOIN guardias g ON g.casa_id = c.id WHERE c.duenio_id = 1;',
      ordenImporta: false,
      pistas: [
        'Con JOIN solo quedan las casas que tienen al menos un guardia. DISTINCT evita contar dos veces la misma casa.',
        'SELECT COUNT(DISTINCT c.id) AS custodiadas FROM casas c JOIN guardias g ON g.casa_id = ____ WHERE c.duenio_id = 1;',
        'SELECT COUNT(________ c.id) AS custodiadas FROM casas c JOIN guardias g ON g.casa_id = c.id WHERE c.duenio_id = 1;',
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'gato', texto: 'Nueve casas sin custodia y solo tres con guardia. Codicia es rico, pero tacaño.' },
    { personaje: 'selecta', texto: '(por teléfono) Skitch… ¿qué pasó en el muelle? Bit nunca se va sin vos.', si: LALO_MUERTO },
    { personaje: 'skitch', texto: 'Nada. No pasó nada.', si: LALO_MUERTO },
  ],
}
