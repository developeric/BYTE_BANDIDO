import type { Nivel } from '../../tipos'
import { BIT_EN_LA_BANDA, SELECTA_CONFIA, bit, selecta } from '../decisiones'

// Golpe 26 · El semáforo del riesgo
export const golpe26: Nivel = {
  id: 26,
  acto: 2,
  titulo: 'El semáforo del riesgo',
  tipo: 'consulta',
  concepto: 'CASE',
  fondo: 'guarida_selecta',
  actores: [
    { sprite: 'selecta', x: 230, espejo: true, si: SELECTA_CONFIA },
    { sprite: 'gato', x: 190, espejo: true },
    { sprite: 'bit', x: 96, si: BIT_EN_LA_BANDA },
  ],
  tablas: ['casas'],
  escenaIntro: [
    { personaje: 'gato', texto: 'Antes del golpe grande quiero un semáforo: cada objetivo como "fácil", "medio" o "suicida".' },
    selecta('Para eso está CASE: es un "si pasa esto, poné aquello". Se arma adentro del SELECT y termina con END.'),
    { personaje: 'gato', texto: "CASE WHEN tiene_alarma = 0 THEN 'fácil' WHEN tiene_perro = 0 THEN 'medio' ELSE 'suicida' END AS riesgo" },
    { personaje: 'gato', texto: 'Se lee en orden: si no tiene alarma, fácil. Si tiene alarma pero no perro, medio. Si tiene las dos cosas, suicida.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Las casas de Codicia (duenio_id = 1) con su riesgo: columnas direccion y riesgo (usá el CASE del Gato).',
      solucion: "SELECT direccion, CASE WHEN tiene_alarma = 0 THEN 'fácil' WHEN tiene_perro = 0 THEN 'medio' ELSE 'suicida' END AS riesgo FROM casas WHERE duenio_id = 1;",
      ordenImporta: false,
      pistas: [
        'SELECT direccion, CASE … END AS riesgo FROM casas WHERE duenio_id = 1;',
        "SELECT direccion, CASE WHEN tiene_alarma = 0 THEN 'fácil' WHEN tiene_perro = 0 THEN 'medio' ____ 'suicida' END AS riesgo FROM casas WHERE duenio_id = 1;",
        "Revisá las tildes: 'fácil' lleva tilde. El CASE termina con END y después AS riesgo.",
      ],
      despues: [{ personaje: 'skitch', texto: 'Ninguna "fácil". Todas las casas de Codicia tienen alarma.' }],
    },
    {
      tipo: 'consulta',
      objetivo: 'Ahora toda la ciudad: cuántas casas hay de cada riesgo. Columnas riesgo y cantidad (agrupá por riesgo).',
      solucion: "SELECT CASE WHEN tiene_alarma = 0 THEN 'fácil' WHEN tiene_perro = 0 THEN 'medio' ELSE 'suicida' END AS riesgo, COUNT(*) AS cantidad FROM casas GROUP BY riesgo;",
      ordenImporta: false,
      pistas: [
        'El mismo CASE, sin el WHERE, con COUNT(*) AS cantidad y GROUP BY riesgo al final.',
        "SELECT CASE WHEN tiene_alarma = 0 THEN 'fácil' WHEN tiene_perro = 0 THEN 'medio' ELSE 'suicida' END AS riesgo, COUNT(*) AS cantidad FROM casas GROUP BY ______;",
        "SELECT CASE … END AS riesgo, ________ AS cantidad FROM casas GROUP BY riesgo;",
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [
    { personaje: 'gato', texto: 'Olvidate de las casas, colega. El golpe grande es la Torre Codicia. Y conseguí su agenda.' },
    { personaje: 'gato', texto: 'Si la Torre queda vacía una noche, entramos. Confiá en mí.' },
    bit('…cruu.'),
  ],
}
