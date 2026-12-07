// ============================================================
//  ACTO 2 – "LA BANDA DEL BIT" (golpes 14 a 27)
//  Siguiendo la plata, Skitch descubre el imperio de Codicia.
//  Desde este acto las decisiones tienen consecuencias: lo que
//  elegís en un golpe cambia lo que pasa en los siguientes
//  (ver `si` en los diálogos y `requiere` en las opciones).
// ============================================================

import type { Nivel } from '../tipos'
import { golpe14 } from './golpe-14-contando-ladrillos'
import { golpe15 } from './golpe-15-la-fundacion-trucha'
import { golpe16 } from './golpe-16-el-guardia-nuevo'
import { golpe17 } from './golpe-17-el-mapa-del-imperio'
import { golpe18 } from './golpe-18-los-barrios-clave'
import { golpe19 } from './golpe-19-de-quien-es-esta-casa'
import { golpe20 } from './golpe-20-puertas-sin-custodia'
import { golpe21 } from './golpe-21-el-desastre-del-gato'
import { golpe22 } from './golpe-22-siguiendo-la-plata'
import { golpe23 } from './golpe-23-los-testaferros'
import { golpe24 } from './golpe-24-mas-que-el-promedio'
import { golpe25 } from './golpe-25-empresas-fantasma'
import { golpe26 } from './golpe-26-el-semaforo-del-riesgo'
import { golpe27 } from './golpe-27-jefe-la-agenda-de-codicia'

/** Los golpes del Acto 2, en orden. Cada golpe vive en su propia carpeta. */
export const nivelesActo2: Nivel[] = [
  golpe14,
  golpe15,
  golpe16,
  golpe17,
  golpe18,
  golpe19,
  golpe20,
  golpe21,
  golpe22,
  golpe23,
  golpe24,
  golpe25,
  golpe26,
  golpe27,
]
