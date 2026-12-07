// ============================================================
//  MOTOR DEL JUEGO (funciones puras)
//  Cada acción del jugador entra acá con la partida actual y
//  devuelve la partida nueva + lo que hay que mostrar (salida de
//  la notebook, diálogos, efectos). La interfaz no decide reglas:
//  solo muestra lo que el motor devuelve. Así se puede probar todo
//  sin navegador.
//
//  Está repartido en módulos (uno por tema); este archivo junta
//  todo para que el resto del juego lo importe de un solo lugar.
// ============================================================

export * from './reglas'
export * from './tipos'
export * from './partida'
export * from './decisiones'
export * from './cuentas'
export * from './notebook'
export * from './acciones'
export * from './pistas'
export * from './compras'
export * from './notas'
