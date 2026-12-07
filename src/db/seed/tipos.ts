// Tipos de las filas de cada tabla.

// ---------- Tipos de las filas ----------

export interface Vecino {
  id: number
  nombre: string
  apellido: string
  barrio: string
  ocupacion: string
  telefono: string
  estafado: 0 | 1
}

export interface Casa {
  id: number
  direccion: string
  barrio: string
  duenio_id: number
  valor: number
  tiene_alarma: 0 | 1
  tiene_perro: 0 | 1
}

export interface Guardia {
  id: number
  nombre: string
  apellido: string
  casa_id: number
  turno: 'mañana' | 'tarde' | 'noche'
  companeros: number
  antiguedad: number
}

export interface Cuenta {
  id: number
  vecino_id: number
  banco: string
  saldo: number
  descripcion: string
}

export interface Evento {
  id: number
  nombre: string
  barrio: string
  fecha: string
  hora: number
  organizador_id: number | null
}

export interface CajaFuerte {
  id: number
  casa_id: number
  codigo: string | null
  contenido: string
  valor: number
}
