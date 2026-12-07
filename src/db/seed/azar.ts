// Números "al azar" que salen siempre iguales (semilla fija).

// ---------- Generador de números al azar con semilla ----------

/** Devuelve una función que da números entre 0 y 1, siempre en el mismo orden. */
export function crearAzar(semilla: number): () => number {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function entero(azar: () => number, min: number, max: number): number {
  return min + Math.floor(azar() * (max - min + 1))
}

export function elegir<T>(azar: () => number, lista: readonly T[]): T {
  return lista[Math.floor(azar() * lista.length)]
}
