import { nivelesActo1 } from './acto1'
import type { Nivel } from './tipos'

// Acá se suman los niveles de los actos 2 y 3 cuando existan.
export const niveles: Nivel[] = [...nivelesActo1]
export * from './tipos'
