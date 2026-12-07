// ============================================================
//  LIBRETA SQL: el diccionario que se completa al ganar golpes.
//  La clave de cada entrada es el `concepto` del nivel.
// ============================================================

export interface EntradaLibreta {
  titulo: string
  queHace: string
  analogia: string
  ejemplo: string
  errorComun: string
}

export const LIBRETA: Record<string, EntradaLibreta> = {
  'Tablas, filas y columnas': {
    titulo: 'Tablas, filas y columnas',
    queHace: 'Una base de datos guarda la información en TABLAS. Cada COLUMNA es un tipo de dato (va de arriba hacia abajo) y cada FILA es un registro completo (va de izquierda a derecha). Donde se cruzan hay una CELDA.',
    analogia: 'Una planilla de Excel: columnas con nombre arriba y una fila por cada persona.',
    ejemplo: 'Tabla vecinos → columnas: id, nombre, apellido, barrio. Fila: 2, Pedro, Prestado, Las Moras.',
    errorComun: 'Confundir fila con columna. Truco: la COLUMNA es como una columna de un edificio, va parada.',
  },
  'SELECT *': {
    titulo: 'SELECT * FROM',
    queHace: 'Muestra todas las columnas y todas las filas de una tabla.',
    analogia: 'Como abrir una planilla de Excel y mirarla entera.',
    ejemplo: 'SELECT * FROM vecinos;',
    errorComun: 'Escribir mal el nombre de la tabla (vecino en vez de vecinos).',
  },
  'Elegir columnas': {
    titulo: 'Elegir columnas',
    queHace: 'En vez de *, se escriben solo las columnas que se quieren ver, separadas por comas.',
    analogia: 'Como esconder las columnas de la planilla que no te sirven.',
    ejemplo: 'SELECT direccion, valor FROM casas;',
    errorComun: 'Olvidarse la coma entre columnas.',
  },
  'WHERE con texto': {
    titulo: 'WHERE con texto',
    queHace: 'Filtra las filas: solo muestra las que cumplen la condición. El texto va entre comillas simples.',
    analogia: 'Como el filtro de Excel: "mostrame solo las filas donde apellido es Prestado".',
    ejemplo: "SELECT * FROM vecinos WHERE apellido = 'Prestado';",
    errorComun: "Usar comillas dobles o escribir 'prestado' en minúscula (no encuentra nada).",
  },
  'WHERE con números': {
    titulo: 'WHERE con números',
    queHace: 'Filtra por un número. Los números van SIN comillas.',
    analogia: 'Buscar al vecino número 5 en una lista numerada.',
    ejemplo: 'SELECT * FROM cuentas WHERE vecino_id = 5;',
    errorComun: "Poner el número entre comillas: '5'.",
  },
  'Comparaciones y AND': {
    titulo: 'Comparaciones (> < >= <=) y AND',
    queHace: 'Compara números y exige que se cumplan dos condiciones a la vez.',
    analogia: '"Quiero casas caras Y sin alarma": tienen que cumplirse las dos.',
    ejemplo: 'SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = 0;',
    errorComun: 'Escribir el número con puntos (3.000.000): SQL lo lee como decimal.',
  },
  OR: {
    titulo: 'OR',
    queHace: 'Muestra las filas que cumplen una condición U OTRA (alcanza con una).',
    analogia: '"Invito a los que son del barrio o a los que traen torta."',
    ejemplo: "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0;",
    errorComun: 'Mezclar AND y OR sin paréntesis: AND se resuelve primero.',
  },
  'ORDER BY': {
    titulo: 'ORDER BY',
    queHace: 'Ordena el resultado. DESC = de mayor a menor; ASC (o nada) = de menor a mayor.',
    analogia: 'Ordenar la planilla por una columna.',
    ejemplo: 'SELECT * FROM cuentas ORDER BY saldo DESC;',
    errorComun: 'Poner ORDER BY antes del WHERE. Va al final.',
  },
  LIMIT: {
    titulo: 'LIMIT',
    queHace: 'Se queda solo con las primeras N filas del resultado.',
    analogia: 'El podio: de toda la carrera, solo los 3 primeros.',
    ejemplo: 'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT 3;',
    errorComun: 'Usar LIMIT sin ORDER BY: las "primeras" filas pueden ser cualquiera.',
  },
  'LIKE y %': {
    titulo: 'LIKE y %',
    queHace: 'Busca texto parecido. El % significa "cualquier cosa" en ese lugar.',
    analogia: 'Buscar en la agenda todos los que empiezan con "Cod".',
    ejemplo: "SELECT * FROM vecinos WHERE apellido LIKE 'Cod%';",
    errorComun: "Usar = 'Cod%': con = el % no funciona como comodín.",
  },
  'IN y BETWEEN': {
    titulo: 'IN y BETWEEN',
    queHace: 'IN: que el valor sea uno de una lista. BETWEEN a AND b: que esté entre a y b (incluidos).',
    analogia: '"Que sea del Centro o del Puerto" y "que empiece entre las 20 y las 23".',
    ejemplo: "SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto');",
    errorComun: 'Creer que BETWEEN no incluye los extremos (sí los incluye).',
  },
  'IS NULL': {
    titulo: 'IS NULL',
    queHace: 'Encuentra los casilleros vacíos. NULL significa "no se sabe" o "no hay dato".',
    analogia: 'Una casilla del formulario que nadie completó.',
    ejemplo: 'SELECT * FROM cajas_fuertes WHERE codigo IS NULL;',
    errorComun: 'Escribir = NULL: nunca da resultados. Siempre IS NULL (o IS NOT NULL).',
  },
  'DISTINCT, AS y cálculos': {
    titulo: 'DISTINCT, AS y cálculos',
    queHace: 'DISTINCT quita los repetidos. Se puede calcular dentro del SELECT y con AS ponerle nombre.',
    analogia: 'Sacar los duplicados de una lista y agregar una columna con una fórmula.',
    ejemplo: 'SELECT direccion, valor / 1000 AS valor_usd FROM casas;',
    errorComun: 'Olvidarse el AS y que la columna salga con un nombre raro.',
  },
  'Repaso del Acto 1': {
    titulo: 'Repaso: todo junto',
    queHace: 'Las consultas se arman por partes: SELECT columnas FROM tabla WHERE condiciones ORDER BY columna LIMIT n.',
    analogia: 'Una receta: siempre en el mismo orden.',
    ejemplo: 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT 1;',
    errorComun: 'Cambiar el orden de las partes (por ejemplo, LIMIT antes de ORDER BY).',
  },
}
