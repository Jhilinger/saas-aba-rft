// Textos fijos de la app, en un solo sitio y por clave, para poder traducirlos: otro
// idioma es otro bloque con las mismas claves (TEXTOS.en = { ... }). El código no escribe
// textos sueltos; los pide aquí (t.programaMarco.etapas.vinculo.nombre).
// Empezado el 2026-12-03 con la página de los programas por marco; el resto de la app se
// irá pasando por partes.

const es = {
  programaMarco: {
    // Nombre del marco según el tipo de relación del programa
    marcos: {
      coordinacion: 'Marco de coordinación',
      oposicion: 'Marco de oposición',
      distincion: 'Marco de distinción',
      comparacion: 'Marco de comparación',
      jerarquia: 'Marco de jerarquía',
    } as Record<string, string>,
    queSeTrabaja: 'Qué se trabaja',
    comoFunciona: 'La app prepara los grupos y lleva el recorrido: siga la hoja de ruta con «Empezar». En cada ensayo, la tableta indica arriba qué señalar y qué decir.',
    criterio: (porcentaje: number) =>
      `Criterio: ${porcentaje} % de acierto en 2 bloques seguidos al enseñar; los tests, a la primera, sin ayudas ni refuerzo.`,
    estimulos: 'Estímulos de cada grupo',
    estimulosAyuda: 'Los conocidos y los símbolos que ha preparado la app en cada grupo.',
    etapas: {
      clave: {
        nombre: 'Abstraer clave relacional',
        descripcion:
          'Se enseña la clave («¿Qué es lo mismo que esto?») con imágenes iguales y se prueba con imágenes nuevas. Está aprendida cuando supera dos pruebas seguidas a la primera.',
      },
      vinculo: {
        nombre: 'Vincular mutuamente',
        descripcion:
          'Se valoran las funciones de tres conocidos para este niño, se enseña cada uno con un símbolo (A–B) y se prueba al revés (B–A). Después, si los símbolos toman las funciones de su conocido.',
      },
      red: {
        nombre: 'Vincular combinatoriamente',
        descripcion:
          'Se añade un segundo símbolo (B–C) y se prueba la relación que nunca se ha enseñado, entre el conocido y el segundo símbolo (A–C y C–A). Después, la transformación de funciones.',
      },
    },
  },
  hojaDeRuta: {
    titulo: 'Hoja de ruta',
    ayuda: 'La app lleva el recorrido: trabaje la etapa abierta con «Empezar». Lo terminado se pliega; toque una etapa para ver sus pasos.',
    todasTerminadas: '✓ Todas las etapas terminadas.',
    empezar: 'Empezar →',
    seAbreAlTerminar: 'Se abre al terminar la fase anterior',
    seAbreAlAbstraer: 'Se abre al abstraer la clave',
    estados: {
      aprendida: '✓ Aprendida',
      derivado: '✓ Derivado',
      ensenando: 'Enseñando',
      generalizando: 'Generalizando',
      valoracion: 'Valoración de prerrequisitos',
      aprendiendoAB: 'Aprendiendo A–B',
      aprendiendoBC: 'Aprendiendo B–C',
      testMutuo: 'Test de vinculación mutua',
      testBA: 'Test de vinculación mutua B–A',
      testCB: 'Test de vinculación mutua C–B',
      testCombinatorio: 'Test de vinculación combinatoria',
      testTransformacion: 'Test de transformación de funciones',
      superado: 'Derivado',
      fallado: 'Enseñando con retroalimentación',
    },
  },
  recorrido: {
    titulo: 'Recorrido',
    ayuda: 'Todos los bloques en orden, de todas las etapas y grupos. Toque un punto para ver el detalle, también por clase.',
    imprimir: 'Imprimir',
    descargarGrafico: 'Descargar gráfico',
    descargarTabla: 'Descargar tabla',
    verTabla: 'Ver los bloques como tabla',
    sinBloques: 'Aún no hay bloques registrados en este programa.',
    leyendaAria: 'Qué significa cada símbolo',
    graficoAria: 'Porcentaje de acierto de cada bloque, en orden, con los cambios de etapa y de grupo',
    filaValoracion: 'valor.',
    puntoAria: (grupo: string, n: number) => `${grupo}, bloque ${n}`,
    leyenda: {
      ensenanza: 'Enseñanza',
      test: 'Test',
      transformacion: 'Test de transformación',
      superado: 'Test superado a la primera',
      valoracionSi: 'Valoración consistente',
      valoracionNo: 'Valoración no consistente',
      criterio: (n: number) => `Criterio (${n} %)`,
    },
    columnas: {
      bloque: 'Bloque',
      fecha: 'Fecha',
      etapa: 'Etapa',
      grupo: 'Grupo',
      paso: 'Paso',
      aciertos: 'Aciertos',
      ensayos: 'Ensayos',
      porcentaje: '%',
      conAyuda: 'Con ayuda',
      latencia: 'Latencia media',
      resultado: 'Resultado',
      porClase: 'Por clase',
    },
    pasos: {
      valoracion: 'Valoración de prerrequisitos',
      ensenar: (dir: string) => `Enseñar ${dir}`,
      transformacion: 'Test de transformación de funciones',
      test: 'Test',
      fases: {
        test_mutuo: 'Test de vinculación mutua',
        test_combinatorio: 'Test de vinculación combinatoria',
        generalizacion: 'Test de generalización',
        mantenimiento: 'Sonda de mantenimiento',
        linea_base: 'Línea base',
      } as Record<string, string>,
    },
    resultado: {
      consistente: 'Responde de forma consistente',
      noConsistente: 'No responde de forma consistente',
      aciertos: (a: number, n: number, p: number) => `${a} de ${n} (${p} %)`,
      superado: 'superado',
      noSuperado: 'no superado',
      conAyuda: (n: number) => (n === 1 ? '1 ensayo con ayuda' : `${n} ensayos con ayuda`),
      latencia: (s: string) => `latencia media ${s} s`,
      bloque: (n: number) => `bloque ${n}`,
    },
  },
}

export type Textos = typeof es

const TEXTOS: Record<string, Textos> = { es }

// Idioma actual (de momento, solo español)
export const t: Textos = TEXTOS.es
