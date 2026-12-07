import type { Nivel } from '../../tipos'
import { LALO_LIBRE, LALO_SOBORNADO, LALO_MUERTO, BIT_EN_LA_BANDA, bit } from '../decisiones'

// Golpe 22 · Siguiendo la plata
export const golpe22: Nivel = {
  id: 22,
  acto: 2,
  titulo: 'Siguiendo la plata',
  tipo: 'consulta',
  concepto: 'JOIN de 3 tablas',
  fondo: 'puerto_muelle',
  actores: [{ sprite: 'bit', x: 60, si: BIT_EN_LA_BANDA }],
  tablas: ['movimientos', 'cuentas', 'vecinos'],
  escenaIntro: [
    { personaje: 'selecta', texto: '(por teléfono) Hoy seguimos la plata hasta el final: movimientos → cuentas → vecinos.' },
    { personaje: 'selecta', texto: 'Se encadenan dos JOIN: FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id' },
    { personaje: 'gato', texto: '(por mensaje) Yo hoy no puedo, colega. Tengo alergia al agua.' },
  ],
  pasos: [
    {
      tipo: 'consulta',
      anotar: 'Entrega en efectivo: Muelle 4, 23 h. Sale de Grupo Codicia (cuenta 70) para el concejal Aníbal Retorno.',
      objetivo: "Los pagos que recibieron los concejales: nombre, apellido, monto y concepto de cada movimiento cuya cuenta destino es de un vecino con ocupacion 'Concejal'.",
      solucion: "SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id WHERE v.ocupacion = 'Concejal';",
      ordenImporta: false,
      pistas: [
        'Movimientos → cuentas (por cuenta_destino) → vecinos (por vecino_id). Después filtrás por ocupación.',
        "SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON ___________ = v.id WHERE v.ocupacion = 'Concejal';",
        "SELECT v.nombre, v.apellido, m.monto, m.concepto FROM movimientos m JOIN cuentas c ON m.cuenta_destino = ____ JOIN vecinos v ON c.vecino_id = v.id WHERE v.ocupacion = 'Concejal';",
      ],
      despues: [
        { personaje: 'skitch', texto: '"Entrega en efectivo: Muelle 4, 23 h"… ¡Es esta noche! Si llego antes, la plata es nuestra.' },
        bit('Cruu… cruu. (Bit está inquieto.)'),
      ],
    },
    {
      tipo: 'consulta',
      objetivo: "Antes de ir, chequeá de dónde sale esa entrega: la descripcion de la cuenta de ORIGEN del movimiento cuyo concepto empieza con 'Entrega'.",
      solucion: "SELECT c.descripcion FROM movimientos m JOIN cuentas c ON m.cuenta_origen = c.id WHERE m.concepto LIKE 'Entrega%';",
      ordenImporta: false,
      pistas: [
        'Ahora unís movimientos con cuentas por cuenta_origen, y filtrás con LIKE.',
        "SELECT c.descripcion FROM movimientos m JOIN cuentas c ON m.cuenta_origen = c.id WHERE m.concepto ____ 'Entrega%';",
        "SELECT c.descripcion FROM movimientos m JOIN cuentas c ON m.____________ = c.id WHERE m.concepto LIKE 'Entrega%';",
      ],
      despues: [{ personaje: 'skitch', texto: 'Cuenta de Grupo Codicia. Directo de la caja del jefe. Vamos al Muelle 4.' }],
    },
  ],
  botin: 20_000,
  trampa: true,
  escenaFinal: [
    { personaje: 'narrador', texto: 'Muelle 4. Las 23 en punto. No hay ninguna valija. No hay nadie.' },
    { personaje: 'mamba', texto: 'Buenas noches, Skitch. ¿Buscabas la plata?' },
    { personaje: 'mamba', texto: 'Ramona Ruiz. Me dicen Mamba. Ese movimiento lo cargué yo. La plata no existía… pero vos sí.' },
    { personaje: 'lalo', texto: '(desde lejos) Perdoname, pibe… me pagaron el doble para avisar cuando volvieras.', si: LALO_SOBORNADO },
    { personaje: 'lalo', texto: '(desde lejos) ¡Corré, pibe! ¡Es una trampa!', si: LALO_LIBRE },
    { personaje: 'mamba', texto: 'Ah, y encontraron al sereno en el agua. Adiviná a quién le van a echar la culpa.', si: LALO_MUERTO },
    { personaje: 'narrador', texto: 'Se prenden todos los reflectores del muelle. Sirenas.' },
    { personaje: 'indice', texto: '¡Quieto! Policía de Puerto Registro. Esta vez no hay techos, pibe.' },
  ],
}
