// ============================================================
//  TIPOS DE UN NIVEL
//  Un nivel es solo DATOS: una lista de PASOS. Hay 4 tipos de
//  paso, para que la jugabilidad vaya variando:
//   - consulta:      escribir una consulta SQL en la notebook.
//   - eleccion:      elegir en el celular (a quién robar, qué hacer).
//   - transferencia: robar con el comando `transferir` en la notebook.
//   - codigo:        averiguar un código con SQL y escribirlo en el teclado.
// ============================================================

/** Quién habla. Cada uno tiene su retrato. */
export type Personaje =
  | 'skitch' | 'selecta' | 'bit' | 'prestado' | 'coimas' | 'marga' | 'rosa' | 'tito'
  | 'vera' | 'indice' | 'guardia' | 'narrador'

export interface LineaDialogo {
  personaje: Personaje
  texto: string
}

/** Escenarios dibujados (archivos en public/graficos/fondos). */
export type Fondo = 'callejon_municipalidad' | 'barrio_las_moras' | 'guarida_selecta' | 'centro_banco' | 'mansion_prestado'

/** Personajes que aparecen dibujados en la escena (además de Skitch). */
export type SpriteActor = 'selecta' | 'bit' | 'prestado' | 'concejal' | 'cocinera' | 'vecina' | 'vecino' | 'vera' | 'guardia' | 'indice'

export interface Actor {
  sprite: SpriteActor
  x: number
  /** true = mira a la izquierda. */
  espejo?: boolean
}

interface PasoBase {
  /** Diálogo antes del paso. */
  antes?: LineaDialogo[]
  /** Diálogo al completar el paso. */
  despues?: LineaDialogo[]
}

export interface PasoConsulta extends PasoBase {
  tipo: 'consulta'
  /** Qué pedir. Puede usar {variables} de la elección del nivel. Debe decir qué columnas y filas mostrar. */
  objetivo: string
  solucion: string
  ordenImporta: boolean
  pistas: [string, string, string]
}

export interface Efecto {
  honor: number
  /** Plata que va para Skitch. */
  botin: number
  /** Plata que se reparte en el barrio. */
  barrio: number
}

export interface Opcion {
  id: string
  nombre: string
  retrato: Personaje | 'codicia' | 'vecino'
  descripcion: string
  /**
   * necesita = gente que necesita la plata (robarle baja el honor).
   * sobra    = gente a la que le sobra (robarle poquito sube el honor).
   * dilema   = una decisión con efecto inmediato.
   */
  etiqueta: 'necesita' | 'sobra' | 'dilema'
  /** Si tiene texto, la opción se ve pero no se puede elegir. */
  bloqueada?: string
  /** Variables para los pasos siguientes: {nombre}, {vecino_id}… */
  vars?: Record<string, string | number>
  /** Honor que suma o resta al robarle (pasos de transferencia). */
  honor?: number
  /** Para dilemas: se aplica apenas se elige. */
  efecto?: Efecto
  /** Diálogo apenas se elige. */
  alElegir?: LineaDialogo[]
  /** Diálogo después de robarle. */
  trasRobo?: LineaDialogo[]
}

export interface PasoEleccion extends PasoBase {
  tipo: 'eleccion'
  pregunta: string
  opciones: Opcion[]
}

export interface PasoTransferencia extends PasoBase {
  tipo: 'transferencia'
  /** La regla del 5 % o "hasta todo su saldo" la agrega el motor según a quién se eligió. */
  objetivo: string
  pistas: [string, string, string]
}

export interface PasoCodigo extends PasoBase {
  tipo: 'codigo'
  objetivo: string
  /** Consulta SELECT cuyo primer valor es el código correcto. */
  consultaCodigo: string
  pistas: [string, string, string]
  /** Lo que hay adentro (se reparte al estilo Robin Hood si `rico`). */
  recompensa?: { monto: number; rico: boolean; honor: number }
}

export type Paso = PasoConsulta | PasoEleccion | PasoTransferencia | PasoCodigo

export interface Nivel {
  id: number
  acto: 1 | 2 | 3
  titulo: string
  /** Tipo de golpe, para mostrar en el mapa. */
  tipo: 'consulta' | 'banco' | 'caja' | 'dilema' | 'jefe'
  /** La idea de SQL que enseña (clave de la Libreta). */
  concepto: string
  fondo: Fondo
  actores: Actor[]
  /** Tablas que se ven en el esquema. */
  tablas: string[]
  escenaIntro: LineaDialogo[]
  pasos: Paso[]
  /** Monedas fijas al terminar el nivel (además de lo robado). */
  botin: number
  escenaFinal: LineaDialogo[]
}
