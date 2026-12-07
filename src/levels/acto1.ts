import type { Nivel, TablaPizarra } from './tipos'

// ============================================================
//  ACTO 1 – "Aprendiz de las sombras" (Golpe 0 + 13 golpes)
//  Se alternan 6 tipos de golpe: el tutorial de la pizarra,
//  consultas, golpes bancarios (elegís a quién robarle), cajas
//  fuertes con teclado, dilemas morales y el jefe final.
// ============================================================

/** Una parte de la tabla vecinos (los datos son los mismos que hay en la base). */
const VECINOS_PIZARRA: TablaPizarra = {
  nombre: 'vecinos',
  columnas: ['id', 'nombre', 'apellido', 'barrio'],
  filas: [
    [1, 'Clemente', 'Codicia', 'Centro'],
    [2, 'Pedro', 'Prestado', 'Las Moras'],
    [5, 'Rosa', 'Benítez', 'Las Moras'],
  ],
}

export const nivelesActo1: Nivel[] = [
  // ---------------------------------------------------------------- 0
  {
    id: 0,
    acto: 1,
    titulo: 'La planilla de la ciudad',
    tipo: 'tutorial',
    concepto: 'Tablas, filas y columnas',
    fondo: 'callejon_municipalidad',
    actores: [{ sprite: 'selecta', x: 196, espejo: true }],
    tablas: ['vecinos'],
    escenaIntro: [
      { personaje: 'narrador', texto: 'Callejón de la Municipalidad, 2 de la mañana. Skitch encontró una notebook vieja en la basura.' },
      { personaje: 'skitch', texto: '"Escriba su consulta"… ¿Qué consulta? ¿Consulta médica?' },
      { personaje: 'selecta', texto: 'Esa máquina era mía, nene. Treinta años cuidé la base de datos de REGISTRO CENTRAL hasta que Codicia me echó.' },
      { personaje: 'selecta', texto: 'Ahí adentro está toda la ciudad guardada en TABLAS. Antes de tocar nada, te explico cómo se leen. Mirá la pizarra.' },
    ],
    pasos: [
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Esto es una TABLA. Es como una planilla de Excel: guarda datos ordenados en casilleros. Cada tabla tiene un nombre.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'tabla' },
        pregunta: '¿Cómo se llama esta tabla?',
        opciones: ['vecinos', 'Puerto Registro', 'Selecta'],
        correcta: 0,
        explicacionError: 'El nombre de la tabla está arriba de todo, en la pizarra: vecinos.',
      },
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Lo que va de arriba hacia abajo es una COLUMNA. Cada columna guarda un solo tipo de dato y tiene su nombre arriba.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'columna', columna: 2 },
        pregunta: 'Lo marcado en amarillo, ¿qué es?',
        opciones: ['Una columna', 'Una fila', 'Una tabla'],
        correcta: 0,
        explicacionError: 'Va de arriba hacia abajo y tiene un nombre arriba (apellido): es una columna.',
      },
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Lo que va de izquierda a derecha es una FILA. Cada fila es UN vecino con todos sus datos.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'fila', fila: 2 },
        pregunta: '¿Y esto, qué es?',
        opciones: ['Una columna', 'Una fila', 'Un número'],
        correcta: 1,
        explicacionError: 'Va de izquierda a derecha y junta todos los datos de Rosa: es una fila.',
      },
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Donde se cruzan una fila y una columna hay una CELDA: un solo dato. Por ejemplo, el barrio de Pedro.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'celda', fila: 1, columna: 3 },
        pregunta: '¿En qué barrio vive Pedro Prestado?',
        opciones: ['Centro', 'Las Moras', 'Puerto'],
        correcta: 1,
        explicacionError: 'Buscá la fila de Pedro y cruzala con la columna barrio: Las Moras.',
      },
      {
        tipo: 'pregunta',
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'ninguno' },
        pregunta: '¿Cuántas columnas tiene la tabla de la pizarra?',
        opciones: ['3', '4', '5'],
        correcta: 1,
        explicacionError: 'Contá los nombres de arriba: id, nombre, apellido y barrio. Son 4.',
      },
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Cada vecino tiene un número que es solo suyo. Así la base nunca confunde a dos personas que se llaman igual.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'columna', columna: 0 },
        pregunta: '¿Cómo se llama la columna con el número de cada vecino?',
        opciones: ['nombre', 'id', 'barrio'],
        correcta: 1,
        explicacionError: 'Es la columna id: el número que identifica a cada vecino.',
      },
      {
        tipo: 'pregunta',
        antes: [{ personaje: 'selecta', texto: 'Para pedirle datos a la base se usa un idioma: SQL. Sus palabras están en inglés.' }],
        tabla: VECINOS_PIZARRA,
        resaltar: { tipo: 'ninguno' },
        pregunta: '¿Con qué palabra empieza una consulta para MOSTRAR datos?',
        opciones: ['MOSTRAR', 'SELECT', 'BUSCAR'],
        correcta: 1,
        explicacionError: 'En SQL se usa SELECT, que quiere decir "seleccionar" o "mostrame".',
        despues: [{ personaje: 'selecta', texto: '¡Muy bien! Ya sabés leer una tabla.' }],
      },
    ],
    botin: 5_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Tablas, columnas, filas y celdas. ¡Es una planilla gigante!' },
      { personaje: 'selecta', texto: 'Y si alguna vez te trabás, tengo un amigo: Developeric. Tocá "Pista" en la notebook y viene volando… bueno, en moto.' },
    ],
  },

  // ---------------------------------------------------------------- 1
  {
    id: 1,
    acto: 1,
    titulo: 'La guía telefónica',
    tipo: 'consulta',
    concepto: 'SELECT *',
    fondo: 'callejon_municipalidad',
    actores: [{ sprite: 'selecta', x: 196, espejo: true }],
    tablas: ['vecinos'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Ahora sí, a hablarle a la base de verdad. Primero se mira.' },
      { personaje: 'selecta', texto: 'Escribí en la notebook: SELECT * FROM vecinos;  y apretá Enter.' },
      { personaje: 'selecta', texto: '"SELECT" es "mostrame", el asterisco es "todas las columnas" y "FROM vecinos" es "de la tabla vecinos".' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá todas las columnas de todos los vecinos (tabla vecinos).',
        solucion: 'SELECT * FROM vecinos;',
        ordenImporta: false,
        pistas: [
          'SELECT significa "mostrame". El asterisco (*) significa "todas las columnas".',
          'SELECT ___ FROM ___;',
          'SELECT * FROM vec____;',
        ],
      },
    ],
    botin: 10_000,
    escenaFinal: [
      { personaje: 'skitch', texto: '¡Ahí están todos! Hasta yo figuro en la lista: Skitch Sombra, portero.' },
      { personaje: 'selecta', texto: 'Ex portero. Desde hoy trabajás conmigo. Le vamos a robar a los que robaron y le vamos a devolver al barrio.' },
      { personaje: 'bit', texto: '¡Cruu! (Una paloma se te sienta en el hombro. Parece que también se suma.)' },
    ],
  },

  // ---------------------------------------------------------------- 2
  {
    id: 2,
    acto: 1,
    titulo: 'Solo lo necesario',
    tipo: 'consulta',
    concepto: 'Elegir columnas',
    fondo: 'barrio_las_moras',
    actores: [{ sprite: 'bit', x: 150 }],
    tablas: ['casas'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Un ladrón prolijo no carga con todo: se lleva solo lo que le sirve.' },
      { personaje: 'selecta', texto: 'En vez del asterisco, después de SELECT escribí los nombres de las columnas que querés, separados por comas.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá solo la dirección (direccion) y el valor (valor) de cada casa de la tabla casas.',
        solucion: 'SELECT direccion, valor FROM casas;',
        ordenImporta: false,
        pistas: [
          'En vez del asterisco, escribí los nombres de las columnas separados por una coma.',
          'SELECT ___, ___ FROM casas;',
          'SELECT direccion, ___ FROM casas;',
        ],
      },
    ],
    botin: 12_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Direcciones y precios. Ahora sé qué casas valen la pena.' },
      { personaje: 'bit', texto: '¡Cruu!' },
    ],
  },

  // ---------------------------------------------------------------- 3
  {
    id: 3,
    acto: 1,
    titulo: '¿Quién es el usurero?',
    tipo: 'consulta',
    concepto: 'WHERE con texto',
    fondo: 'barrio_las_moras',
    actores: [{ sprite: 'prestado', x: 236, espejo: true }, { sprite: 'bit', x: 90 }],
    tablas: ['vecinos'],
    escenaIntro: [
      { personaje: 'bit', texto: '¡Cruu! (Trae un papelito: "Pedro Prestado le cobra el 300 % de interés a los jubilados".)' },
      { personaje: 'prestado', texto: 'Je, je. Otra jubilada que firmó sin leer la letra chica…' },
      { personaje: 'selecta', texto: 'Para encontrar a una sola persona entre todas se usa WHERE, que quiere decir "donde".' },
      { personaje: 'selecta', texto: 'El texto va entre comillas simples y respeta las mayúsculas: \'Prestado\' no es lo mismo que \'prestado\'.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Encontrá a Pedro Prestado en la tabla vecinos. Mostrá todas sus columnas.',
        solucion: "SELECT * FROM vecinos WHERE apellido = 'Prestado';",
        ordenImporta: false,
        pistas: [
          'WHERE filtra las filas. El texto va entre comillas simples.',
          "SELECT * FROM vecinos WHERE ___ = '___';",
          "SELECT * FROM vecinos WHERE apellido = '________';",
        ],
      },
    ],
    botin: 15_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Pedro Prestado, vecino número 2, barrio Las Moras. Ya te tengo ubicado.' },
      { personaje: 'selecta', texto: 'Anotá ese número 2. En esta base, a cada vecino lo identifica su id.' },
    ],
  },

  // ---------------------------------------------------------------- 4
  {
    id: 4,
    acto: 1,
    titulo: 'Primer golpe bancario',
    tipo: 'banco',
    concepto: 'WHERE con números',
    fondo: 'guarida_selecta',
    actores: [{ sprite: 'selecta', x: 214, espejo: true }, { sprite: 'bit', x: 180 }],
    tablas: ['vecinos', 'cuentas'],
    escenaIntro: [
      { personaje: 'narrador', texto: 'La cocina de Doña Selecta. Desde hoy, la guarida de la banda.' },
      { personaje: 'selecta', texto: 'Ahora vamos a lo bueno: el banco. Con la notebook podés pasar plata de cualquier cuenta a la tuya.' },
      { personaje: 'selecta', texto: 'Pero ojo a quién se la sacás. Una cosa es robarle a un usurero y otra a una jubilada. El barrio se entera de todo.' },
      { personaje: 'bit', texto: '¡Cruu! (Te llegó un mensaje al celular: tres objetivos posibles. Mirá la app Objetivos.)' },
    ],
    pasos: [
      {
        tipo: 'eleccion',
        pregunta: '¿A quién le robás?',
        opciones: [
          {
            id: 'prestado',
            nombre: 'Pedro Prestado',
            retrato: 'prestado',
            etiqueta: 'sobra',
            descripcion: 'Usurero. Le presta a jubilados al 300 %. Tiene millones en el banco: si le sacás poquito, ni se entera.',
            vars: { nombre: 'Pedro Prestado', vecino_id: 2 },
            honor: 15,
            alElegir: [{ personaje: 'selecta', texto: 'Así me gusta. Que devuelva un poco de lo que les sacó a los jubilados.' }],
            trasRobo: [
              { personaje: 'skitch', texto: 'Ni se va a dar cuenta. Y el 70 % va directo al barrio.' },
              { personaje: 'narrador', texto: 'Al otro día, Doña Rosa encontró un sobre con plata debajo de la puerta.' },
            ],
          },
          {
            id: 'rosa',
            nombre: 'Rosa Benítez',
            retrato: 'rosa',
            etiqueta: 'necesita',
            descripcion: 'Jubilada del barrio. Prestado ya la estafó una vez. En su cuenta está la jubilación del mes.',
            vars: { nombre: 'Rosa Benítez', vecino_id: 5 },
            honor: -20,
            alElegir: [{ personaje: 'selecta', texto: '¿A Rosa? …Es tu decisión, nene. Pero acordate de para qué empezamos esto.' }],
            trasRobo: [
              { personaje: 'narrador', texto: 'Al otro día, Rosa fue al banco a cobrar y le faltaba la plata de los remedios.' },
              { personaje: 'bit', texto: '…cruu. (Bit te mira y no dice nada.)' },
            ],
          },
          {
            id: 'tito',
            nombre: 'Tito Gómez',
            retrato: 'tito',
            etiqueta: 'necesita',
            descripcion: 'Kiosquero del barrio. Junta moneda por moneda para pagar el alquiler del local.',
            vars: { nombre: 'Tito Gómez', vecino_id: 6 },
            honor: -15,
            alElegir: [{ personaje: 'selecta', texto: '¿A Tito? Si el kiosco cierra, el barrio se queda sin fiado…' }],
            trasRobo: [
              { personaje: 'narrador', texto: 'Esa semana el kiosco de Tito no abrió. Tenía que juntar para el alquiler.' },
              { personaje: 'bit', texto: '…cruu.' },
            ],
          },
        ],
      },
      {
        tipo: 'consulta',
        antes: [{ personaje: 'selecta', texto: 'Para robar una cuenta primero hay que encontrarla. Los números van SIN comillas: WHERE vecino_id = 2.' }],
        objetivo: 'Buscá la cuenta de {nombre}: mostrá todas las columnas de la tabla cuentas donde vecino_id sea {vecino_id}.',
        solucion: 'SELECT * FROM cuentas WHERE vecino_id = {vecino_id};',
        ordenImporta: false,
        pistas: [
          'Los números se escriben sin comillas: WHERE vecino_id = 5',
          'SELECT * FROM cuentas WHERE vecino_id = ___;',
          'SELECT * FROM cuentas WHERE vecino_id = {vecino_id};',
        ],
      },
      {
        tipo: 'transferencia',
        antes: [{ personaje: 'selecta', texto: 'Ahora sí: el comando es  transferir <id de la cuenta> <monto>  (sin puntos en el número). Mirá el id y el saldo en el resultado.' }],
        objetivo: 'Robale a {nombre} con el comando: transferir <id de la cuenta> <monto>.',
        pistas: [
          'El id de la cuenta está en la columna id del resultado anterior.',
          'Si le sobra la plata, el 5 % del saldo es: saldo × 5 ÷ 100. No te pases.',
          'Ejemplo: si la cuenta 2 tiene 4800000, el 5 % es 240000 → transferir 2 240000',
        ],
      },
    ],
    botin: 5_000,
    escenaFinal: [
      { personaje: 'selecta', texto: 'Primer golpe bancario. Mirá la app Banco del celular: ahí ves tu plata, la del barrio y tu HONOR.' },
      { personaje: 'selecta', texto: 'Si le robás a los que les sobra, el barrio te quiere. Si le robás a los que necesitan… te vas pareciendo a Codicia.' },
    ],
  },

  // ---------------------------------------------------------------- 5
  {
    id: 5,
    acto: 1,
    titulo: 'Casas sin alarma',
    tipo: 'consulta',
    concepto: 'Comparaciones y AND',
    fondo: 'barrio_las_moras',
    actores: [{ sprite: 'bit', x: 60 }],
    tablas: ['casas'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Para buscar casas caras se compara: >  mayor,  <  menor,  >=  mayor o igual.' },
      { personaje: 'selecta', texto: 'Y si necesitás que se cumplan DOS cosas a la vez, las unís con AND.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Buscá las casas que valen más de 3000000 (tres millones) y no tienen alarma (tiene_alarma = 0). Mostrá solo direccion y valor.',
        solucion: 'SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = 0;',
        ordenImporta: false,
        pistas: [
          'Son dos condiciones: valor > 3000000 y tiene_alarma = 0. Se unen con AND.',
          'SELECT direccion, valor FROM casas WHERE ___ > ___ AND ___ = 0;',
          'SELECT direccion, valor FROM casas WHERE valor > 3000000 AND tiene_alarma = _;',
        ],
      },
    ],
    botin: 18_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Casas caras y sin alarma. Lista para el futuro.' },
      { personaje: 'selecta', texto: 'No todas son de gente mala, eh. Mirar no es robar.' },
    ],
  },

  // ---------------------------------------------------------------- 6
  {
    id: 6,
    acto: 1,
    titulo: 'El guardia dormilón',
    tipo: 'caja',
    concepto: 'OR',
    fondo: 'centro_banco',
    actores: [{ sprite: 'guardia', x: 230, espejo: true }, { sprite: 'bit', x: 120 }],
    tablas: ['guardias', 'cajas_fuertes'],
    escenaIntro: [
      { personaje: 'bit', texto: '¡Cruu! (Mensaje: "El concejal Coimas guarda los sobres de las coimas en una caja fuerte. Casa 14.")' },
      { personaje: 'selecta', texto: 'Primero, los guardias. Con OR pedís que se cumpla UNA condición u otra.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: "Mostrá todas las columnas de los guardias que hacen turno 'noche' o que trabajan sin compañeros (companeros = 0).",
        solucion: "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0;",
        ordenImporta: false,
        pistas: [
          'OR significa "o": alcanza con que se cumpla una de las dos condiciones.',
          "SELECT * FROM guardias WHERE turno = '___' OR companeros = _;",
          "SELECT * FROM guardias WHERE turno = 'noche' OR companeros = 0;",
        ],
        despues: [{ personaje: 'skitch', texto: 'Diego Molina, casa 14, turno noche, solo y con un año de antigüedad. Seguro se duerme.' }],
      },
      {
        tipo: 'codigo',
        antes: [{ personaje: 'guardia', texto: 'Zzz… zzz…' }],
        objetivo: 'Buscá en la tabla cajas_fuertes el código de la caja de la casa 14 (casa_id = 14) y escribilo en el TECLADO de la caja.',
        consultaCodigo: 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 14',
        pistas: [
          'Primero consultá la tabla cajas_fuertes filtrando por casa_id. Después escribí el código en el teclado.',
          'SELECT codigo FROM cajas_fuertes WHERE casa_id = __;',
          'SELECT codigo FROM cajas_fuertes WHERE casa_id = 14;',
        ],
        recompensa: { monto: 300_000, rico: true, honor: 5 },
        despues: [
          { personaje: 'skitch', texto: 'Sobres con coimas. Tomo 300.000: 70 % para el barrio, 30 % para mí.' },
          { personaje: 'guardia', texto: 'Zzz… ¿eh? …zzz.' },
        ],
      },
    ],
    botin: 15_000,
    escenaFinal: [{ personaje: 'selecta', texto: 'Plata de coimas devuelta al barrio. Así se hace.' }],
  },

  // ---------------------------------------------------------------- 7
  {
    id: 7,
    acto: 1,
    titulo: 'Los más ricos de la ciudad',
    tipo: 'banco',
    concepto: 'ORDER BY',
    fondo: 'guarida_selecta',
    actores: [{ sprite: 'selecta', x: 214, espejo: true }],
    tablas: ['vecinos', 'cuentas'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Para ver quién tiene más plata se ORDENA: ORDER BY saldo DESC. DESC es de mayor a menor; ASC, de menor a mayor.' },
      { personaje: 'selecta', texto: 'Pero cuidado: una cuenta con mucha plata no siempre es de alguien rico. Leé la columna descripcion.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá todas las cuentas (todas las columnas) ordenadas por saldo, de mayor a menor.',
        solucion: 'SELECT * FROM cuentas ORDER BY saldo DESC;',
        ordenImporta: true,
        pistas: [
          'ORDER BY va al final. DESC = de mayor a menor.',
          'SELECT * FROM cuentas ORDER BY ___ DESC;',
          'SELECT * FROM cuentas ORDER BY saldo ____;',
        ],
      },
      {
        tipo: 'eleccion',
        pregunta: 'Las tres cuentas más grandes. ¿A quién le robás?',
        opciones: [
          {
            id: 'codicia',
            nombre: 'Clemente Codicia',
            retrato: 'codicia',
            etiqueta: 'sobra',
            descripcion: 'El dueño de medio Puerto Registro. 98 millones en el Banco Codicia.',
            bloqueada: 'Su banco tiene seguridad nivel bóveda. Todavía no estás listo.',
          },
          {
            id: 'coimas',
            nombre: 'Fermín Coimas',
            retrato: 'coimas',
            etiqueta: 'sobra',
            descripcion: 'Concejal. Cobra por cada obra que nunca se hace. Su cuenta dice "Gastos de representación"… ¿de qué?',
            vars: { nombre: 'Fermín Coimas', vecino_id: 10 },
            honor: 20,
            alElegir: [{ personaje: 'selecta', texto: 'Un concejal coimero. Ese no va a extrañar unos pesos.' }],
            trasRobo: [{ personaje: 'narrador', texto: 'Esa noche se prendieron los faroles rotos de la plaza. Nadie sabe quién los pagó.' }],
          },
          {
            id: 'comedor',
            nombre: 'Comedor Los Gurises',
            retrato: 'marga',
            etiqueta: 'necesita',
            descripcion: 'La cuenta está a nombre de Marga Díaz, pero es la plata del comedor: le da de comer a 200 chicos.',
            vars: { nombre: 'el Comedor Los Gurises', vecino_id: 11 },
            honor: -30,
            alElegir: [{ personaje: 'selecta', texto: '¿La plata del comedor? Skitch… pensalo bien.' }],
            trasRobo: [
              { personaje: 'marga', texto: '¿Cómo que no hay plata? ¡Mañana vienen los chicos a comer!' },
              { personaje: 'bit', texto: '…cruu.' },
            ],
          },
        ],
      },
      {
        tipo: 'transferencia',
        objetivo: 'Robale a {nombre} con: transferir <id de la cuenta> <monto>. El id y el saldo están en el resultado ordenado.',
        pistas: [
          'En esta base, el id de cada cuenta es igual al id del vecino.',
          'Para alguien a quien le sobra: monto máximo = saldo × 5 ÷ 100.',
          'Ejemplo con 12400000 de saldo: 12400000 × 5 ÷ 100 = 620000.',
        ],
      },
    ],
    botin: 5_000,
    escenaFinal: [{ personaje: 'selecta', texto: 'Ya sabés ordenar. Y ya sabés que el orden no te dice quién es bueno y quién no.' }],
  },

  // ---------------------------------------------------------------- 8
  {
    id: 8,
    acto: 1,
    titulo: 'Los tres más jugosos',
    tipo: 'consulta',
    concepto: 'LIMIT',
    fondo: 'centro_banco',
    actores: [{ sprite: 'vera', x: 220, espejo: true }],
    tablas: ['cuentas'],
    escenaIntro: [
      { personaje: 'vera', texto: 'Hola, Skitch. Soy Vera Verdad, periodista. Sé lo que hacés… y quiero ayudarte.' },
      { personaje: 'vera', texto: 'Necesito solo las tres cuentas más grandes de la ciudad. Con LIMIT 3 te quedás con las tres primeras filas.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá solo las 3 cuentas con más saldo (todas las columnas), de mayor a menor.',
        solucion: 'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT 3;',
        ordenImporta: true,
        pistas: [
          'Primero ordenás (ORDER BY … DESC) y al final ponés LIMIT.',
          'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT _;',
          'SELECT * FROM cuentas ORDER BY saldo DESC LIMIT 3;',
        ],
      },
    ],
    botin: 20_000,
    escenaFinal: [
      { personaje: 'vera', texto: 'Codicia, Coimas… y el comedor. Las dos primeras están en el mismo banco: Banco Codicia. Raro, ¿no?' },
      { personaje: 'skitch', texto: 'Muy raro.' },
    ],
  },

  // ---------------------------------------------------------------- 9
  {
    id: 9,
    acto: 1,
    titulo: 'La familia C',
    tipo: 'consulta',
    concepto: 'LIKE y %',
    fondo: 'barrio_las_moras',
    actores: [{ sprite: 'bit', x: 200 }],
    tablas: ['vecinos'],
    escenaIntro: [
      { personaje: 'vera', texto: 'Codicia pone familiares en todos lados. Buscá a todos los que tienen un apellido que empieza con "Cod".' },
      { personaje: 'selecta', texto: 'Para buscar "algo que empieza con…" se usa LIKE con un %. El % significa "cualquier cosa después".' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: "Mostrá todas las columnas de los vecinos cuyo apellido empieza con 'Cod'.",
        solucion: "SELECT * FROM vecinos WHERE apellido LIKE 'Cod%';",
        ordenImporta: false,
        pistas: [
          "Con = solo encontrás apellidos exactos. Con LIKE 'Cod%' encontrás todos los que empiezan con Cod.",
          "SELECT * FROM vecinos WHERE apellido LIKE '___%';",
          "SELECT * FROM vecinos WHERE apellido LIKE 'Cod%';",
        ],
      },
    ],
    botin: 22_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Clemente Codicia, su sobrino Bruno… ¿y Rita Codazzi? ¿Abogada?' },
      { personaje: 'vera', texto: 'La abogada de Codicia. Cambió una letra del apellido para que nadie la relacione. Buen trabajo.' },
    ],
  },

  // ---------------------------------------------------------------- 10
  {
    id: 10,
    acto: 1,
    titulo: 'La fiesta del concejal',
    tipo: 'consulta',
    concepto: 'IN y BETWEEN',
    fondo: 'centro_banco',
    actores: [{ sprite: 'concejal', x: 230, espejo: true }],
    tablas: ['eventos'],
    escenaIntro: [
      { personaje: 'coimas', texto: 'El sábado hago una fiesta privada. Vienen todos los que importan. ¡Ja!' },
      { personaje: 'selecta', texto: 'Si todos los peces gordos están de fiesta, sus casas quedan vacías. Averiguá qué eventos hay a la noche.' },
      { personaje: 'selecta', texto: 'BETWEEN 20 AND 23 = entre 20 y 23 (incluidos). IN (\'Centro\', \'Puerto\') = que sea uno de esa lista.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: "Mostrá todas las columnas de los eventos con hora entre 20 y 23 (incluidas) en los barrios 'Centro' o 'Puerto'.",
        solucion: "SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto');",
        ordenImporta: false,
        pistas: [
          'Dos condiciones unidas con AND: una con BETWEEN y otra con IN.',
          "SELECT * FROM eventos WHERE hora BETWEEN __ AND __ AND barrio IN ('___', '___');",
          "SELECT * FROM eventos WHERE hora BETWEEN 20 AND 23 AND barrio IN ('Centro', 'Puerto');",
        ],
      },
    ],
    botin: 24_000,
    escenaFinal: [
      { personaje: 'skitch', texto: 'Sábado 12: la fiesta del concejal y la cena de gala de Codicia. Y Prestado seguro va a las dos.' },
      { personaje: 'selecta', texto: 'Entonces el sábado la mansión Prestado queda casi vacía…' },
    ],
  },

  // ---------------------------------------------------------------- 11
  {
    id: 11,
    acto: 1,
    titulo: 'La caja sin código',
    tipo: 'dilema',
    concepto: 'IS NULL',
    fondo: 'barrio_las_moras',
    actores: [{ sprite: 'vecino', x: 250, espejo: true }, { sprite: 'bit', x: 80 }],
    tablas: ['cajas_fuertes'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Algunas cajas fuertes nunca tuvieron un código cargado. En la base eso se ve como NULL: un casillero vacío.' },
      { personaje: 'selecta', texto: 'Ojo: un NULL no se busca con = NULL. Se busca con IS NULL.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá todas las columnas de las cajas fuertes que no tienen código cargado.',
        solucion: 'SELECT * FROM cajas_fuertes WHERE codigo IS NULL;',
        ordenImporta: false,
        pistas: [
          '"No tiene código" = el código es NULL. Se escribe IS NULL, no = NULL.',
          'SELECT * FROM cajas_fuertes WHERE codigo __ ____;',
          'SELECT * FROM cajas_fuertes WHERE codigo IS NULL;',
        ],
      },
      {
        tipo: 'eleccion',
        antes: [{ personaje: 'skitch', texto: 'La caja de la casa 41 no tiene código: se abre con cualquier número. Adentro dice "Ahorros de toda la vida". 380.000.' }],
        pregunta: 'La caja de la casa 41 está abierta para cualquiera. ¿Qué hacés?',
        opciones: [
          {
            id: 'llevarse',
            nombre: 'Llevarme los ahorros',
            retrato: 'skitch',
            etiqueta: 'dilema',
            descripcion: 'Son 380.000 fáciles. El dueño es un vecino común del barrio.',
            efecto: { honor: -25, botin: 380_000, barrio: -380_000 },
            alElegir: [{ personaje: 'bit', texto: '…cruu. (Bit se va volando sin mirarte.)' }],
          },
          {
            id: 'avisar',
            nombre: 'Avisarle al dueño',
            retrato: 'vecino',
            etiqueta: 'dilema',
            descripcion: 'Le dejás una nota anónima para que le ponga un código. No ganás nada.',
            efecto: { honor: 10, botin: 0, barrio: 0 },
            alElegir: [{ personaje: 'narrador', texto: 'Al otro día, el vecino de la casa 41 cambió la caja. En la puerta dejó un cartel: "¡Gracias, quien seas!"' }],
          },
        ],
      },
    ],
    botin: 20_000,
    escenaFinal: [{ personaje: 'selecta', texto: 'NULL no es cero ni texto vacío: es "no se sabe". Acordate.' }],
  },

  // ---------------------------------------------------------------- 12
  {
    id: 12,
    acto: 1,
    titulo: 'El tasador',
    tipo: 'consulta',
    concepto: 'DISTINCT, AS y cálculos',
    fondo: 'guarida_selecta',
    actores: [{ sprite: 'selecta', x: 214, espejo: true }],
    tablas: ['casas'],
    escenaIntro: [
      { personaje: 'selecta', texto: 'Antes del gran golpe, hay que conocer el terreno. DISTINCT saca los repetidos.' },
      { personaje: 'selecta', texto: 'Y con AS le ponés nombre a una columna calculada. En Puerto Registro, 1 dólar son 1000 pesos.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Mostrá la lista de barrios de la tabla casas, sin repetir (solo la columna barrio).',
        solucion: 'SELECT DISTINCT barrio FROM casas;',
        ordenImporta: false,
        pistas: [
          'DISTINCT va justo después de SELECT.',
          'SELECT ________ barrio FROM casas;',
          'SELECT DISTINCT barrio FROM casas;',
        ],
      },
      {
        tipo: 'consulta',
        objetivo: 'Mostrá la direccion y el valor en dólares de cada casa (valor dividido 1000) en una columna llamada valor_usd.',
        solucion: 'SELECT direccion, valor / 1000 AS valor_usd FROM casas;',
        ordenImporta: false,
        pistas: [
          'Se puede calcular dentro del SELECT: valor / 1000. Con AS le ponés el nombre.',
          'SELECT direccion, valor / 1000 AS _________ FROM casas;',
          'SELECT direccion, valor / 1000 AS valor_usd FROM casas;',
        ],
      },
    ],
    botin: 25_000,
    escenaFinal: [{ personaje: 'selecta', texto: 'Ya sabés todo lo que necesitás. El sábado vamos por la mansión Prestado.' }],
  },

  // ---------------------------------------------------------------- 13
  {
    id: 13,
    acto: 1,
    titulo: 'JEFE: La mansión Prestado',
    tipo: 'jefe',
    concepto: 'Repaso del Acto 1',
    fondo: 'mansion_prestado',
    actores: [{ sprite: 'bit', x: 60 }, { sprite: 'guardia', x: 262, espejo: true }],
    tablas: ['vecinos', 'casas', 'guardias', 'cajas_fuertes'],
    escenaIntro: [
      { personaje: 'narrador', texto: 'Sábado 12, 23:00. Prestado está en la fiesta del concejal. La mansión, casi vacía.' },
      { personaje: 'selecta', texto: 'Esto es todo lo que aprendiste junto. Paso a paso, sin hacer ruido.' },
    ],
    pasos: [
      {
        tipo: 'consulta',
        objetivo: 'Encontrá la casa de Pedro Prestado (vecino 2): mostrá todas las columnas de las casas cuyo duenio_id sea 2.',
        solucion: 'SELECT * FROM casas WHERE duenio_id = 2;',
        ordenImporta: false,
        pistas: [
          'El dueño de cada casa está en la columna duenio_id.',
          'SELECT * FROM casas WHERE duenio_id = _;',
          'SELECT * FROM casas WHERE duenio_id = 2;',
        ],
        despues: [{ personaje: 'skitch', texto: 'Casa 13, Calle Los Ceibos 1200. La más cara de la ciudad, claro.' }],
      },
      {
        tipo: 'consulta',
        objetivo: "Mostrá solo nombre y apellido del guardia de la casa 13 que hace turno 'noche'.",
        solucion: "SELECT nombre, apellido FROM guardias WHERE casa_id = 13 AND turno = 'noche';",
        ordenImporta: false,
        pistas: [
          'Dos condiciones con AND: la casa y el turno.',
          "SELECT nombre, apellido FROM guardias WHERE casa_id = __ AND turno = '_____';",
          "SELECT nombre, apellido FROM guardias WHERE casa_id = 13 AND turno = 'noche';",
        ],
        despues: [
          { personaje: 'skitch', texto: 'Ramón Ramírez. Solo, y hace dos años que trabaja ahí.' },
          { personaje: 'bit', texto: '¡Cruu! (Bit distrae al guardia picoteándole la gorra.)' },
        ],
      },
      {
        tipo: 'consulta',
        objetivo: 'Mostrá contenido y valor de las cajas fuertes de la casa 13, de la más valiosa a la menos valiosa.',
        solucion: 'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC;',
        ordenImporta: true,
        pistas: [
          'WHERE para la casa y ORDER BY … DESC para el orden.',
          'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = __ ORDER BY _____ DESC;',
          'SELECT contenido, valor FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC;',
        ],
      },
      {
        tipo: 'codigo',
        objetivo: 'Abrí la caja más valiosa de la casa 13: averiguá su código y escribilo en el teclado.',
        consultaCodigo: 'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT 1',
        pistas: [
          'Es la misma consulta de antes, pero pidiendo la columna codigo y solo la primera fila.',
          'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT _;',
          'SELECT codigo FROM cajas_fuertes WHERE casa_id = 13 ORDER BY valor DESC LIMIT 1;',
        ],
        despues: [{ personaje: 'skitch', texto: 'Pagarés de jubilados por 2.500.000… y un sobre con el logo de Grupo Codicia.' }],
      },
      {
        tipo: 'eleccion',
        pregunta: 'Tenés 2.500.000 en la mano. ¿Qué hacés con la plata?',
        opciones: [
          {
            id: 'devolver',
            nombre: 'Devolver todo a los estafados',
            retrato: 'rosa',
            etiqueta: 'dilema',
            descripcion: 'Te quedás con el 10 % para los gastos de la banda. El resto vuelve a los jubilados.',
            efecto: { honor: 30, botin: 250_000, barrio: 2_250_000 },
            alElegir: [{ personaje: 'selecta', texto: 'Eso, nene. Eso es ser un Robin Hood.' }],
          },
          {
            id: 'mitad',
            nombre: 'Mitad para el barrio, mitad para mí',
            retrato: 'skitch',
            etiqueta: 'dilema',
            descripcion: 'Un poco para cada uno. Nadie te puede decir nada… ¿o sí?',
            efecto: { honor: 5, botin: 1_250_000, barrio: 1_250_000 },
            alElegir: [{ personaje: 'selecta', texto: 'Mmm. Por lo menos la mitad vuelve a quien corresponde.' }],
          },
          {
            id: 'todo',
            nombre: 'Quedarme con todo',
            retrato: 'prestado',
            etiqueta: 'dilema',
            descripcion: 'Dos millones y medio para vos solo. Los jubilados ya estaban acostumbrados a perder.',
            efecto: { honor: -30, botin: 2_500_000, barrio: 0 },
            alElegir: [{ personaje: 'selecta', texto: '…Hablás igual que Prestado.' }],
          },
        ],
      },
    ],
    botin: 50_000,
    escenaFinal: [
      { personaje: 'narrador', texto: 'Dentro del sobre hay un contrato: "Pedro Prestado, testaferro de Grupo Codicia".' },
      { personaje: 'selecta', texto: 'Prestado trabajaba para Codicia. Esto recién empieza.' },
    ],
  },
]
