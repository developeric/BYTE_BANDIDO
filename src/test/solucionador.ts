// Juega solo: dado el estado, devuelve lo que habría que hacer para resolver el paso actual.
// Lo usan los tests para recorrer todo el Acto 1 sin intervención humana.
import type { SqlJsStatic } from 'sql.js'
import { limiteTransferencia, motivoBloqueo, opcionElegida, pasoActual, rellenar } from '../engine/juego'
import type { Partida } from '../engine/juego'
import { primerValor } from '../engine/validador'

export type Accion =
  | { tipo: 'notebook'; texto: string }
  | { tipo: 'elegir'; opcion: string }
  | { tipo: 'codigo'; codigo: string }
  | { tipo: 'responder'; indice: number }

/** `estrategia` elige la opción: 'bueno' prefiere robar a quien le sobra; 'malo', a quien necesita. */
export function resolverPaso(SQL: SqlJsStatic, p: Partida, estrategia: 'bueno' | 'malo'): Accion | null {
  const paso = pasoActual(p)
  if (!paso) return null
  switch (paso.tipo) {
    case 'consulta':
      return { tipo: 'notebook', texto: rellenar(paso.solucion, p) }
    case 'eleccion': {
      const libres = paso.opciones.filter((o) => !motivoBloqueo(o, p))
      const puntaje = (o: (typeof libres)[number]) => o.honor ?? o.efecto?.honor ?? 0
      const ordenadas = [...libres].sort((a, b) => puntaje(b) - puntaje(a))
      const elegida = estrategia === 'bueno' ? ordenadas[0] : ordenadas[ordenadas.length - 1]
      return { tipo: 'elegir', opcion: elegida.id }
    }
    case 'transferencia': {
      const o = opcionElegida(p)!
      const l = limiteTransferencia(SQL, o)!
      return { tipo: 'notebook', texto: `transferir ${l.cuenta.id} ${l.limite}` }
    }
    case 'codigo':
      return { tipo: 'codigo', codigo: String(primerValor(SQL, rellenar(paso.consultaCodigo, p))) }
    case 'pregunta':
      return { tipo: 'responder', indice: paso.correcta }
  }
}
