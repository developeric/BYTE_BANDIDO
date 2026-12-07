import { nivelesActo1 } from './acto1'
import { nivelesActo2 } from './acto2'
import type { Nivel } from './tipos'

// Acá se suman los niveles del Acto 3 cuando exista.
export const niveles: Nivel[] = [...nivelesActo1, ...nivelesActo2]
export * from './tipos'
