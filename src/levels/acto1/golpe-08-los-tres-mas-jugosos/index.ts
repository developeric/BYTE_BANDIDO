import type { Nivel } from '../../tipos'

// Golpe 8 · Los tres más jugosos
export const golpe08: Nivel = {
  id: 8,
  acto: 1,
  titulo: 'Los tres más jugosos',
  tipo: 'consulta',
  concepto: 'LIMIT',
  fondo: 'centro_banco',
  actores: [{ sprite: 'vera', x: 220, espejo: true }],
  tablas: ['cuentas'],
  escenaIntro: [
    { personaje: 'vera', texto: 'Hola, Skitch. Soy Vera Verdad, periodista. Sé lo que hacés… y quiero ayudarte.' },
    { personaje: 'vera', texto: 'Necesito solo las tres cuentas más grandes de la ciudad. Con LIMIT 3 te quedás con las tres primeras filas.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Mostrá solo las 3 cuentas con más saldo (todas las columnas), de mayor a menor.',
      solucion: 'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT 3;',
      ordenImporta: true,
      pistas: [
        'Primero ordenás (ORDER BY … DESC) y al final ponés LIMIT.',
        'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT _;',
        'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT 3;',
      ],
    },
  ],
  botin: 20_000,
  escenaFinal: [
    { personaje: 'vera', texto: 'Codicia, Coimas… y el comedor. Las dos primeras están en el mismo banco: Banco Codicia. Raro, ¿no?' },
    { personaje: 'skitch', texto: 'Muy raro.' },
  ],
}
