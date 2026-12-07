import type { Nivel } from '../../tipos'

// Golpe 6 · El guardia dormilón
export const golpe06: Nivel = {
  id: 6,
  acto: 1,
  titulo: 'El guardia dormilón',
  tipo: 'caja',
  concepto: 'OR',
  fondo: 'centro_banco',
  actores: [{ sprite: 'guardia', x: 230, espejo: true }, { sprite: 'bit', x: 120 }],
  tablas: ['guardias', 'cajas_fuertes'],
  escenaIntro: [
    { personaje: 'bit', texto: '¡Cruu! (Mensaje: "El concejal Coimas guarda los sobres de las coimas en una caja fuerte. Casa 14.")' },
    { personaje: 'selecta', texto: 'Primero, los guardias. Con OR pedís que se cumpla UNA condición u otra.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: "Mostrá todas las columnas de los guardias que hacen turno 'noche' o que trabajan sin compañeros (companeros = 0).",
      solucion: "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0;",
      ordenImporta: false,
      pistas: [
        'OR significa "o": alcanza con que se cumpla una de las dos condiciones.',
        "SELECT * FROM guardias WHERE turno = '___' OR companeros = _;",
        "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0;",
      ],
      despues: [{ personaje: 'skitch', texto: 'Diego Molina, casa 14, turno noche, solo y con un año de antigüedad. Seguro se duerme.' }],
    },
    {
      tipo: 'codigo',
      antes: [{ personaje: 'guardia', texto: 'Zzz… zzz…' }],
      objetivo: 'Buscá en la tabla cajas_fuertes el código de la caja de la casa 14 (casa_id = 14) y escribilo en el TECLADO de la caja.',
      consultaCodigo: 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 14',
      pistas: [
        'Primero consultá la tabla cajas_fuertes filtrando por casa_id. Después escribí el código en el teclado.',
        'SELECT codigo FROM cajas_fuertes WHERE casa_id = __;',
        'SELECT codigo FROM cajas_fuertes WHERE casa_id = 14;',
      ],
      recompensa: { monto: 300_000, rico: true, honor: 5 },
      despues: [
        { personaje: 'skitch', texto: 'Sobres con coimas. Tomo 300.000: 70 % para el barrio, 30 % para mí.' },
        { personaje: 'guardia', texto: 'Zzz… ¿eh? …zzz.' },
      ],
    },
  ],
  botin: 15_000,
  escenaFinal: [{ personaje: 'selecta', texto: 'Plata de coimas devuelta al barrio. Así se hace.' }],
}
