// Libreta: los conceptos que se aprenden en el Acto 2.

import type { EntradaLibreta } from './tipos'

export const LIBRETA_ACTO_2: Record<string, EntradaLibreta> = {
  COUNT: {
    titulo: 'COUNT',
    queHace: 'Cuenta cuántas filas hay. Con WHERE, cuenta solo las que cumplen la condición. Con AS le ponés nombre a la columna del resultado.',
    analogia: 'Como contar las filas de una planilla con el dedo, pero sin equivocarte.',
    ejemplo: 'SELECT COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1;',
    errorComun: 'Escribir COUNT * sin paréntesis. Siempre COUNT(*).',
  },
  SUM: {
    titulo: 'SUM',
    queHace: 'Suma todos los valores de una columna numérica (de las filas que pasan el WHERE).',
    analogia: 'La celda de "total" al pie de una columna de Excel.',
    ejemplo: 'SELECT SUM(monto) AS total FROM movimientos WHERE cuenta_destino = 77;',
    errorComun: 'Sumar una columna de texto: no tiene sentido y da 0.',
  },
  'AVG, MIN y MAX': {
    titulo: 'AVG, MIN y MAX',
    queHace: 'AVG da el promedio, MIN el valor más chico y MAX el más grande de una columna. Se pueden poner varias en el mismo SELECT.',
    analogia: 'Las notas de un curso: el promedio, la más baja y la más alta.',
    ejemplo: 'SELECT AVG(antiguedad) AS promedio, MIN(antiguedad) AS minimo, MAX(antiguedad) AS maximo FROM guardias;',
    errorComun: 'Querer ver el nombre del que tiene el mínimo en la misma consulta: primero averiguás el número y después lo buscás con WHERE (o con una subconsulta).',
  },
  'GROUP BY': {
    titulo: 'GROUP BY',
    queHace: 'Junta las filas que tienen el mismo valor en una columna y calcula COUNT, SUM, AVG… para cada grupo.',
    analogia: 'Separar las facturas en pilas por barrio y contar cada pila.',
    ejemplo: 'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio;',
    errorComun: 'Poner en el SELECT una columna que no está en el GROUP BY ni dentro de una función.',
  },
  HAVING: {
    titulo: 'HAVING',
    queHace: 'Filtra GRUPOS después del GROUP BY. WHERE filtra filas antes de agrupar; HAVING filtra los resultados ya agrupados.',
    analogia: 'Primero armás las pilas por barrio; después tirás las pilas que tienen pocas facturas.',
    ejemplo: 'SELECT barrio, COUNT(*) AS cantidad FROM casas WHERE duenio_id = 1 GROUP BY barrio HAVING COUNT(*) > 3;',
    errorComun: 'Usar WHERE COUNT(*) > 3: da error. Las condiciones sobre COUNT, SUM, etc. van en HAVING.',
  },
  'INNER JOIN': {
    titulo: 'INNER JOIN',
    queHace: 'Une dos tablas pegando las filas que coinciden según la condición del ON. Solo quedan las filas que tienen pareja en las dos tablas.',
    analogia: 'Unir la lista de casas con la lista de vecinos usando el número de dueño, como cruzar dos planillas con BUSCARV.',
    ejemplo: 'SELECT c.direccion, v.nombre FROM casas c JOIN vecinos v ON c.duenio_id = v.id;',
    errorComun: 'Olvidarse el ON: SQL combina todo con todo (producto cartesiano).',
  },
  'LEFT JOIN': {
    titulo: 'LEFT JOIN',
    queHace: 'Como JOIN, pero deja TODAS las filas de la tabla de la izquierda. Si no tienen pareja, las columnas de la otra tabla quedan en NULL.',
    analogia: 'La lista completa de casas, con el guardia al lado… y un casillero vacío donde no hay guardia.',
    ejemplo: 'SELECT c.direccion FROM casas c LEFT JOIN guardias g ON g.casa_id = c.id WHERE g.id IS NULL;',
    errorComun: 'Usar JOIN común cuando buscás lo que NO tiene pareja: esas filas desaparecen.',
  },
  'JOIN con ON (producto cartesiano)': {
    titulo: 'Cada JOIN con su ON',
    queHace: 'Si unís dos tablas sin decir cómo se relacionan, SQL combina cada fila de una con cada fila de la otra: 80 casas × 25 guardias = 2.000 filas.',
    analogia: 'Presentar a cada persona de una fiesta con cada persona de otra fiesta. Un caos.',
    ejemplo: 'Mal: FROM casas c, guardias g   ·   Bien: FROM casas c JOIN guardias g ON g.casa_id = c.id',
    errorComun: 'Ver muchísimas filas repetidas y no darse cuenta de que falta el ON.',
  },
  'JOIN de 3 tablas': {
    titulo: 'JOIN de 3 tablas',
    queHace: 'Los JOIN se encadenan: unís la primera tabla con la segunda, y el resultado con la tercera. Cada uno con su ON.',
    analogia: 'Seguir una pista: del movimiento a la cuenta, y de la cuenta a la persona.',
    ejemplo: 'FROM movimientos m JOIN cuentas c ON m.cuenta_destino = c.id JOIN vecinos v ON c.vecino_id = v.id',
    errorComun: 'Unir la tercera tabla con una columna que no corresponde (por ejemplo, v.id = m.id).',
  },
  'Self JOIN': {
    titulo: 'Self JOIN (una tabla consigo misma)',
    queHace: 'Cuando una columna apunta a otra fila de la MISMA tabla (como jefe_id), se une la tabla consigo misma usando dos apodos distintos.',
    analogia: 'Mirar la misma lista de empleados dos veces: una para el empleado y otra para buscar a su jefe.',
    ejemplo: 'SELECT e.nombre, j.apellido AS jefe FROM empleados e JOIN empleados j ON e.jefe_id = j.id;',
    errorComun: 'Usar el mismo apodo para las dos copias: SQL no sabe cuál es cuál.',
  },
  Subconsulta: {
    titulo: 'Subconsulta',
    queHace: 'Una consulta adentro de otra, entre paréntesis. La de adentro se calcula primero y su resultado se usa en la de afuera.',
    analogia: 'Primero averiguás el promedio de la clase y después buscás quién sacó más que ese promedio.',
    ejemplo: 'SELECT * FROM cuentas WHERE saldo > (SELECT AVG(saldo) FROM cuentas);',
    errorComun: 'Olvidarse los paréntesis de la subconsulta.',
  },
  'NOT EXISTS e IN con subconsulta': {
    titulo: 'EXISTS, NOT EXISTS e IN',
    queHace: 'NOT EXISTS (subconsulta) es verdadero cuando la subconsulta no encuentra ninguna fila. IN / NOT IN (subconsulta) compara contra una lista armada por otra consulta.',
    analogia: '"Mostrame las empresas para las que no existe ni un empleado."',
    ejemplo: 'SELECT nombre FROM empresas e WHERE NOT EXISTS (SELECT 1 FROM empleados x WHERE x.empresa_id = e.id);',
    errorComun: 'En la subconsulta de NOT EXISTS, olvidarse de conectarla con la de afuera (x.empresa_id = e.id).',
  },
  CASE: {
    titulo: 'CASE',
    queHace: 'Arma una columna nueva según condiciones: CASE WHEN condición THEN valor … ELSE otro valor END. Se evalúa en orden y gana el primer WHEN que se cumple.',
    analogia: 'Un semáforo: si pasa esto, verde; si pasa aquello, amarillo; si no, rojo.',
    ejemplo: "SELECT direccion, CASE WHEN tiene_alarma = 0 THEN 'fácil' ELSE 'difícil' END AS riesgo FROM casas;",
    errorComun: 'Olvidarse el END al final del CASE.',
  },
  'UNION y fechas': {
    titulo: 'UNION y fechas',
    queHace: 'UNION pega el resultado de dos SELECT, uno abajo del otro (sin repetidos). Los dos deben tener la misma cantidad de columnas; los nombres los pone el primero. Las fechas AAAA-MM-DD se comparan como texto y se pueden usar con BETWEEN.',
    analogia: 'Juntar la agenda privada y la agenda pública en una sola hoja.',
    ejemplo: "SELECT fecha, actividad FROM agenda UNION SELECT fecha, nombre FROM eventos;   ·   WHERE fecha BETWEEN '2026-12-18' AND '2026-12-21'",
    errorComun: 'Poner distinta cantidad de columnas en cada SELECT del UNION.',
  },
}
