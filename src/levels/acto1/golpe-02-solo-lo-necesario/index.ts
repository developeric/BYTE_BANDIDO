import type { Nivel } from '../../tipos'

// Golpe 2 · Solo lo necesario
export const golpe02: Nivel = {
  id: 2,
  acto: 1,
  titulo: 'Solo lo necesario',
  tipo: 'consulta',
  concepto: 'Elegir columnas',
  fondo: 'barrio_las_moras',
  actores: [{ sprite: 'bit', x: 150 }],
  tablas: ['casas'],
  escenaIntro: [
    { personaje: 'selecta', texto: 'Un ladrón prolijo no carga con todo: se lleva solo lo que le sirve.' },
    { personaje: 'selecta', texto: 'En vez del asterisco, después de SELECT escribí los nombres de las columnas que querés, separados por comas.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      objetivo: 'Mostrá solo la dirección (direccion) y el valor (valor) de cada casa de la tabla casas.',
      solucion: 'SELECT direccion, valor FROM casas;',
      ordenImporta: false,
      pistas: [
        'En vez del asterisco, escribí los nombres de las columnas separados por una coma.',
        'SELECT ___, ___ FROM casas;',
        'SELECT direccion, ___ FROM casas;',
      ],
    },
  ],
  botin: 12_000,
  escenaFinal: [
    { personaje: 'skitch', texto: 'Direcciones y precios. Ahora sé qué casas valen la pena.' },
    { personaje: 'bit', texto: '¡Cruu!' },
  ],
}
