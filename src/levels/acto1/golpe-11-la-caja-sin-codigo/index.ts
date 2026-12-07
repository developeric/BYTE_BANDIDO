import type { Nivel } from '../../tipos'

// Golpe 11 · La caja sin código
export const golpe11: Nivel = {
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
}
