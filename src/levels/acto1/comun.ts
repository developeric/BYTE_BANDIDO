// Cosas que comparten varios golpes del Acto 1.

import type { TablaPizarra } from '../tipos'

/** Una parte de la tabla vecinos (los datos son los mismos que hay en la base). */
export const VECINOS_PIZARRA: TablaPizarra = {
  nombre: 'vecinos',
  columnas: ['id', 'nombre', 'apellido', 'barrio'],
  filas: [
    [1, 'Clemente', 'Codicia', 'Centro'],
    [2, 'Pedro', 'Prestado', 'Las Moras'],
    [5, 'Rosa', 'Benítez', 'Las Moras'],
  ],
}
