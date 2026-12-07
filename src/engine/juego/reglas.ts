// Constantes de las reglas: sospecha, reparto Robin Hood, multas y bonus.

export const SOSPECHA = {
  errorSintaxis: 10,
  resultadoIncorrecto: 15,
  codigoIncorrecto: 15,
  cuentaEquivocada: 10,
  seDioCuenta: 30,
  aciertoPrimerIntento: -10,
  nivelCompleto: -20,
  alSerAtrapado: 30,
} as const

/** Porcentaje máximo que se le puede sacar a alguien rico sin que se dé cuenta. */
export const PORCENTAJE_INVISIBLE = 5
/** Robin Hood: lo que se le roba a un rico se reparte así. */
export const PARTE_SKITCH = 0.3
/** Plata del barrio que llena el Medidor al 100 %. */
export const META_BARRIO = 3_000_000
/** Lo que se pierde del botín al ser atrapado. */
export const MULTA_ATRAPADO = 0.2
/** Bonus por terminar un nivel sin errores. */
export const BONUS_SIN_ERRORES = 0.2
