// ============================================================
//  ACTO 1 – "Aprendiz de las sombras" (Golpe 0 + 13 golpes)
//  Se alternan 6 tipos de golpe: el tutorial de la pizarra,
//  consultas, golpes bancarios (elegís a quién robarle), cajas
//  fuertes con teclado, dilemas morales y el jefe final.
// ============================================================

import type { Nivel } from '../tipos'
import { golpe00 } from './golpe-00-la-planilla-de-la-ciudad'
import { golpe01 } from './golpe-01-la-guia-telefonica'
import { golpe02 } from './golpe-02-solo-lo-necesario'
import { golpe03 } from './golpe-03-quien-es-el-usurero'
import { golpe04 } from './golpe-04-primer-golpe-bancario'
import { golpe05 } from './golpe-05-casas-sin-alarma'
import { golpe06 } from './golpe-06-el-guardia-dormilon'
import { golpe07 } from './golpe-07-los-mas-ricos-de-la-ciudad'
import { golpe08 } from './golpe-08-los-tres-mas-jugosos'
import { golpe09 } from './golpe-09-la-familia-c'
import { golpe10 } from './golpe-10-la-fiesta-del-concejal'
import { golpe11 } from './golpe-11-la-caja-sin-codigo'
import { golpe12 } from './golpe-12-el-tasador'
import { golpe13 } from './golpe-13-jefe-la-mansion-prestado'

/** Los golpes del Acto 1, en orden. Cada golpe vive en su propia carpeta. */
export const nivelesActo1: Nivel[] = [
  golpe00,
  golpe01,
  golpe02,
  golpe03,
  golpe04,
  golpe05,
  golpe06,
  golpe07,
  golpe08,
  golpe09,
  golpe10,
  golpe11,
  golpe12,
  golpe13,
]
