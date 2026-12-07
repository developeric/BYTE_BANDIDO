// ============================================================
//  TIPOS DE UN NIVEL
//  Un nivel es solo DATOS: una lista de PASOS. Hay 4 tipos de
//  paso, para que la jugabilidad vaya variando:
//   - consulta:      escribir una consulta SQL en la notebook.
//   - eleccion:      elegir en el celular (a quién robar, qué hacer).
//   - transferencia: robar con el comando `transferir` en la notebook.
//   - codigo:        averiguar un código con SQL y escribirlo en el teclado.
//   - pregunta:      responder mirando una tabla dibujada en la pizarra (Golpe 0).
// ============================================================

/** Quién habla. Cada uno tiene su retrato. */
export type Personaje =
  | 'skitch' | 'selecta' | 'bit' | 'prestado' | 'coimas' | 'marga' | 'rosa' | 'tito'
  | 'vera' | 'indice' | 'guardia' | 'developeric' | 'narrador'
  | 'gato' | 'codicia' | 'lalo' | 'mamba'

/**
 * Una condición sobre lo que el jugador hizo antes (para que las decisiones
 * tengan consecuencias): qué eligió en otro golpe o cuánto honor tiene.
 */
export type Condicion =
  | { eligio: { nivel: number; opcion: string | string[] } }
  | { honorMin: number }
  | { honorMax: number }
  | { todas: Condicion[] }
  | { alguna: Condicion[] }
  | { no: Condicion }

export interface LineaDialogo {
  personaje: Personaje
  texto: string
  /** La línea solo aparece si se cumple la condición. */
  si?: Condicion
}

/** Escenarios dibujados (archivos en public/graficos/fondos). */
export type Fondo =
  | 'callejon_municipalidad' | 'barrio_las_moras' | 'guarida_selecta' | 'centro_banco' | 'mansion_prestado'
  | 'puerto_muelle' | 'torre_codicia' | 'comisaria'

/** Personajes que aparecen dibujados en la escena (además de Skitch). */
export type SpriteActor =
  | 'selecta' | 'bit' | 'prestado' | 'concejal' | 'cocinera' | 'vecina' | 'vecino' | 'vera' | 'guardia' | 'indice'
  | 'gato' | 'codicia' | 'lalo' | 'mamba'

export interface Actor {
  sprite: SpriteActor
  x: number
  /** true = mira a la izquierda. */
  espejo?: boolean
  /** Solo aparece si se cumple la condición (por ejemplo, si no se fue de la banda). */
  si?: Condicion
}

interface PasoBase {
  /** Diálogo antes del paso. */
  antes?: LineaDialogo[]
  /** Diálogo al completar el paso. */
  despues?: LineaDialogo[]
  /**
   * Dato importante que se descubre en este paso (una cuenta, una fecha…).
   * Al completarlo, el celular le sugiere al jugador guardarlo en Notas. Puede usar {variables}.
   */
  anotar?: string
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
  /** Solo se puede elegir si se cumple la condición; si no, se ve bloqueada con este texto. */
  requiere?: { si: Condicion; texto: string }
  /** Pasa fuera de cámara: la pantalla se pone negra unos segundos. */
  apagon?: boolean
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

/** Una tabla chiquita dibujada en la pizarra (para explicar tablas, filas y columnas). */
export interface TablaPizarra {
  nombre: string
  columnas: string[]
  filas: (string | number)[][]
}

/** Qué se marca en amarillo en la pizarra. */
export type Resaltado =
  | { tipo: 'ninguno' }
  | { tipo: 'tabla' }
  | { tipo: 'columna'; columna: number }
  | { tipo: 'fila'; fila: number }
  | { tipo: 'celda'; fila: number; columna: number }

export interface PasoPregunta extends PasoBase {
  tipo: 'pregunta'
  tabla: TablaPizarra
  resaltar: Resaltado
  pregunta: string
  opciones: string[]
  /** Índice de la opción correcta. */
  correcta: number
  /** Lo que explica Doña Selecta si se responde mal (no suma sospecha). */
  explicacionError: string
}

export type Paso = PasoConsulta | PasoEleccion | PasoTransferencia | PasoCodigo | PasoPregunta

export interface Nivel {
  id: number
  acto: 1 | 2 | 3
  titulo: string
  /** Tipo de golpe, para mostrar en el mapa. */
  tipo: 'tutorial' | 'consulta' | 'banco' | 'caja' | 'dilema' | 'jefe'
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
  /** Al terminar el golpe, la policía atrapa a Skitch (es parte de la historia: no hay multa). */
  trampa?: boolean
}
