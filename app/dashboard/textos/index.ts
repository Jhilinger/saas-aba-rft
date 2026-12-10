// Textos fijos de la app, en un solo sitio y por clave, para poder traducirlos: otro
// idioma es otro bloque con las mismas claves (ver IDIOMAS al final). El código no escribe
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
    // El programa de igualdad (la clave de coordinación sola, no arbitraria)
    igualdad: 'Igualdad (relación no arbitraria)',
    queSeTrabaja: 'Objetivos',
    comoFunciona: 'La app prepara los grupos y lleva el recorrido: siga las fases con «Empezar». En cada ensayo, la tableta indica arriba qué señalar y qué decir.',
    criterio: (porcentaje: number) =>
      `Criterio: en la enseñanza, ${porcentaje} % de acierto en 2 bloques seguidos. Los tests se superan a la primera (${porcentaje} % en un solo bloque), sin ayudas ni refuerzo.`,
    estimulos: 'Estímulos de cada grupo',
    estimulosAyuda: 'Los estímulos conocidos y desconocidos que ha preparado la app en cada grupo.',
    etapas: {
      clave: {
        nombre: 'Abstraer clave relacional',
        descripcion:
          'Se enseña la clave de igualdad («¿Qué es lo mismo que esto?») con imágenes iguales y se prueba la generalización con imágenes no entrenadas. La clave se considera abstraída cuando el alumno supera a la primera dos pruebas de generalización seguidas.',
      },
      vinculo: {
        nombre: 'Vincular mutuamente',
        descripcion:
          'Se valoran las funciones que tienen para el alumno tres estímulos conocidos (A). Se enseña a relacionar cada uno con un estímulo desconocido (B) (A–B) y se realiza el test de vinculación mutua (B–A). Después se comprueba si los estímulos desconocidos han adquirido las funciones de su conocido (test de transformación de funciones).',
      },
      red: {
        nombre: 'Vincular combinatoriamente',
        descripcion:
          'Con otros tres estímulos conocidos (A) y estímulos desconocidos (B), se enseña A–B y, además, a relacionar cada estímulo B con un segundo estímulo desconocido (C) (B–C), con sus tests de vinculación mutua (B–A y C–B). Después se realizan los tests de vinculación combinatoria (A–C y C–A), con la relación que nunca se ha enseñado, y el test de transformación de funciones sobre los estímulos C.',
      },
    },
    // Programa «Igualar Imágenes»: la clave de igualdad en cinco fases (2026-12-04)
    igualar: {
      nombre: 'Igualar',
      descripcion:
        'La clave de igualdad («¿Qué es lo mismo que esto?») en cinco fases, cada una requisito de la siguiente: la misma imagen; el mismo objeto en otra foto; y, con figuras, una sola dimensión: el mismo color, la misma forma y el mismo tamaño («¿Cuál es del mismo color que esto?»). En las de una dimensión, la opción que se parece a la muestra en otra propiedad es incorrecta: el alumno tiene que atender a la que se pregunta. En cada fase se enseña un set y se prueba la generalización con estímulos nuevos; la fase está superada con dos pruebas seguidas superadas a la primera. Fuera de la tableta, generalice con objetos y juguetes reales (encajables, clasificar por color, forma o tamaño).',
    },
    // Programas de Naming (formato de Feder, 2026-12-09)
    naming: 'Naming',
    etapasNaming: {
      oyente: {
        nombre: 'Oyente generalizado',
        descripcion:
          'Test con tres objetos que el alumno no conoce: cada uno se presenta una sola vez («Mira, esto es…») y se pide más tarde entre tres imágenes, tras una pantalla de espera. Si no lo supera, se enseñan esos objetos como oyente (presentar, pedir enseguida y más tarde, con otros ensayos en medio) y se vuelve a probar con objetos nuevos. Antes de cada test, cambie los objetos que el alumno ya conozca.',
      },
      naming: {
        nombre: 'Naming',
        descripcion:
          'Hablante: «¿Qué es esto?» con objetos que ya reconoce, con ayuda ecoica que se retira. Después, test con tres objetos nuevos, presentados una sola vez, preguntando más tarde «¿Qué es esto?». Superado el test, la categoría está superada; con dos categorías, el naming está establecido.',
      },
      ampliacion: {
        nombre: 'Ampliación',
        descripcion:
          'Opcional, con la categoría superada: un nuevo conjunto de tres estímulos, cada uno presentado una sola vez; más tarde se pide («Toca…») y después se pregunta «¿Qué es esto?». Si no lo supera, se enseñan esos estímulos en las dos funciones y se prueba con otros nuevos. No cambia el estado de la categoría.',
      },
    } as Record<string, { nombre: string; descripcion: string }>,
    fasesIgualar: {
      identidad: 'Misma imagen',
      'otra foto': 'Mismo objeto, otra foto',
      color: 'Mismo color',
      forma: 'Misma forma',
      tamaño: 'Mismo tamaño',
    } as Record<string, string>,
  },
  hojaDeRuta: {
    titulo: 'Fases',
    ayuda: 'Enseñe la fase abierta con «Empezar». Cada fase es requisito de la siguiente: se abre al terminar la anterior.',
    todasTerminadas: '✓ Todas las fases terminadas.',
    empezar: 'Empezar →',
    seAbreAlTerminar: 'Se abre al terminar la fase anterior',
    seAbreAlAbstraer: 'Se abre al abstraer la clave',
    estados: {
      aprendida: '✓ Aprendida',
      generalizado: '✓ Generalizado',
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
  // Nombres de los grupos que genera la app, como los ve el terapeuta (los nombres
  // internos, «Clave 01 · probar», «Vínculo 02 · repaso»…, no se enseñan)
  grupos: {
    set: (n: number) => `Set ${n}`,
    grupo: (n: number) => `Grupo ${n}`,
    roles: {
      ensenar: 'enseñanza',
      probar: 'test de generalización',
      ensenarBA: 'enseñar B–A',
      ensenarCB: 'enseñar C–B',
      ensenarFunciones: 'enseñar funciones',
      puenteMisma: 'puente con la misma foto',
      puenteOtra: 'puente con otra foto',
    },
    // Forma corta, bajo el eje del gráfico
    cortos: {
      ensenar: 'enseñar',
      puente: 'puente',
    },
  },
  // Refuerzo en la tableta (estrellas y sonido; el refuerzo social lo da el terapeuta)
  refuerzo: {
    titulo: 'Reforzadores: economía de fichas y feedback',
    tituloConVoz: 'Voz y reforzadores',
    estrellas: 'Economía de fichas: estrellas por acierto en las fases de enseñanza; al acabar el bloque, el alumno las puede canjear por el reforzador acordado con él.',
    sonido: 'Feedback: sonido breve en cada acierto en las fases de enseñanza.',
    refuerzoSocial: 'Reforzador social: lo da usted; la tableta no habla. Así el alumno recibe una consecuencia en cada acierto y sabe siempre cuándo responde bien.',
    guardado: 'Se guarda para este alumno y vale en cualquier tableta.',
    tests: 'En los tests no hay refuerzo: ni estrellas ni sonido. Al acabar el bloque, dé usted el reforzador acordado.',
    soloEstrellas: 'solo economía de fichas',
    soloSonido: 'solo feedback',
    sinRefuerzo: 'sin reforzadores en la tableta',
  },
  // Lista de estímulos de cada grupo
  estimulosGrupo: {
    clase: 'Clase',
    estimulos: 'Estímulos',
  },
  // Naming en la tableta (formato de Feder, Luciano y Ruiz, 2015; 2026-12-09)
  naming: {
    roles: {
      'probar oyente': 'Test de oyente',
      'enseñar oyente': 'Enseñar oyente',
      hablante: 'Hablante',
      'probar naming': 'Test de naming',
      'probar ampliación': 'Test de ampliación',
      'enseñar ampliación': 'Enseñar ampliación',
    } as Record<string, string>,
    explicacion: {
      'probar oyente': 'Tres objetos que el alumno no conoce. Cada uno se presenta una sola vez y se pide dos veces, más tarde. Sin refuerzo ni ayudas. Se supera con 5 de 6.',
      'enseñar oyente': 'Los objetos del test no superado. Cada uno se presenta, se pide enseguida y se vuelve a pedir más tarde, con otros ensayos en medio. Con refuerzo; tras un fallo, se vuelve a pedir con solo la correcta.',
      hablante: 'Con objetos que ya reconoce como oyente. Pregunte «¿Qué es esto?». Si no responde, diga el nombre para que lo repita y marque «Con ayuda».',
      'probar naming': 'Tres objetos que el alumno no conoce. Cada uno se presenta una sola vez («Mira, esto es…») y más tarde se pregunta «¿Qué es esto?». Sin refuerzo ni ayudas. Se supera con 5 de 6.',
      'probar ampliación': 'Tres estímulos nuevos. Cada uno se presenta una sola vez; más tarde se pide dos veces («Toca…») y después se pregunta dos veces «¿Qué es esto?». Sin refuerzo ni ayudas. Se supera con 5 de 6 en cada función.',
      'enseñar ampliación': 'Los estímulos del test no superado, en las dos funciones: se presentan y se piden enseguida y más tarde; después, «¿Qué es esto?» con ayuda ecoica. Con refuerzo.',
    } as Record<string, string>,
    objetos: 'Objetos de este bloque',
    revisar: 'Antes de empezar: si el alumno ya conoce alguno (lo señala o lo nombra), cámbielo. Las pruebas son con objetos que no conoce.',
    yaLoConoce: 'Ya lo conoce',
    empezar: 'Empezar en la tableta',
    salir: 'Salir',
    salirAviso: 'Se perderá este bloque. ¿Salir?',
    presentar: 'Señale la imagen y diga «Mira, esto es…» con su nombre:',
    siguientePaso: 'Siguiente',
    esperando: 'Espera: el objeto ya no se ve. La tableta sigue sola.',
    pedir: 'Diga «Toca…» o «Señala…» con su nombre:',
    preguntar: 'Pregunte «¿Qué es esto?». Respuesta:',
    ayudaEcoica: 'Si no responde, diga el nombre para que lo repita y marque «Con ayuda».',
    loDice: '✓ Lo dice',
    conAyuda: 'Con ayuda',
    noLoDice: '✗ No lo dice',
    correccion: 'Vuelva a pedirlo («Toca…» o «Señala…» con su nombre) y ayúdele a tocarlo:',
    guardandoBloque: 'Guardando…',
    superado: 'Superado',
    noSuperado: 'No superado',
    guardado: 'Bloque guardado',
    siguiente: 'Siguiente bloque',
    aciertos: (a: number, n: number) => `${a} de ${n} aciertos`,
    tras: {
      'probar oyente': ['Oyente generalizado: el alumno aprende nombres nuevos a la primera. Sigue el hablante.', 'Ahora se enseñan estos objetos como oyente y después se prueba con otros nuevos.'],
      'probar naming': ['Naming: el alumno dice nombres que solo ha oído una vez. Categoría superada.', 'Ahora se enseña a decir estos nombres y después se prueba con otros nuevos.'],
      'probar ampliación': ['Conjunto superado: el alumno reconoce y dice estos nombres tras oírlos una vez.', 'Ahora se enseñan estos estímulos y después se prueba con otros nuevos.'],
    } as Record<string, [string, string]>,
    ampliar: 'Ampliar a un nuevo conjunto de estímulos',
    ampliarAyuda: 'Opcional: tres estímulos nuevos de la categoría, en el formato del test (oyente y después hablante).',
    ampliaciones: (n: number) => (n === 1 ? '1 conjunto ampliado' : `${n} conjuntos ampliados`),
    sinMasEstimulos: 'No quedan estímulos nuevos de esta categoría. Puede añadir los del alumno con foto en la página del programa.',
    ampliando: 'Preparando el conjunto…',
    faltanPersonas: 'Añada las personas del alumno con su foto en «Personas del alumno»: con tres se puede empezar; hacen falta seis en total.',
    avisoImitar: 'El alumno no ha superado «Imitar Palabras». Es un requisito importante para el hablante: sin imitación vocal, es difícil que diga los nombres (Feder, Luciano y Ruiz, 2015). Puede continuar.',
    terminado: 'Categoría superada: el alumno ya aprende nombres a la primera como oyente y los dice. Con dos categorías superadas, el naming está establecido.',
    sinObjetos: 'No quedan objetos de esta categoría que el alumno no conozca para preparar el siguiente bloque.',
  },
  // Personas u objetos propios del alumno en los programas de Naming (foto del terapeuta)
  // «Derivar Relaciones de Comparación» generado por la app (2026-12-10)
  comparacion: {
    fases: {
      clave: { nombre: 'Abstraer la clave', descripcion: '«Más» y «menos» con lo que se ve: primero cantidades («¿Dónde hay más?»), después tamaño, longitud y altura; la del medio es «más» o «menos» según con cuál se compare; y tres cantidades, preguntando por los extremos.' },
      vinculo: { nombre: 'Vincular mutuamente', descripcion: 'Dos monedas iguales. Se dice la relación («Esta moneda compra más caramelos que esta») mientras la tableta ilumina cada una, y se pregunta «¿Cuál te llevarías para comprar más caramelos?» o «…menos caramelos?».' },
      redes: { nombre: 'Derivar en redes', descripcion: 'Tres, cuatro y cinco monedas encadenadas; después, solo dos no contiguas; y al final sin nombrarlas en orden. Si falla dos veces, se enseña con montones de caramelos sobre las monedas.' },
    } as Record<string, { nombre: string; descripcion: string }>,
    etapas: {
      cantidad: 'Cantidad',
      dimensiones: 'Tamaño, longitud y altura',
      intermedio: 'El mismo, más y menos',
      extremos: 'Tres cantidades: los extremos',
      dos: 'Dos monedas',
      tres: 'Tres monedas',
      cinco: 'Cuatro y cinco monedas',
      'no contiguas': 'Monedas no contiguas',
      'sin orden': 'Sin orden',
    } as Record<string, string>,
    tipos: { 'enseñar': 'enseñar', probar: 'test', puente: 'con caramelos' } as Record<string, string>,
    preguntas: {
      cantidad: ['¿Dónde hay más?', '¿Dónde hay menos?'],
      tamano: ['¿Cuál es más grande?', '¿Cuál es más pequeño?'],
      longitud: ['¿Cuál es más largo?', '¿Cuál es más corto?'],
      altura: ['¿Cuál es más alto?', '¿Cuál es más bajo?'],
    } as Record<string, [string, string]>,
    hablanteAqui: '¿Aquí hay más o menos…',
    hablanteQue: '…que aquí?',
    mas: 'Más',
    menos: 'Menos',
    esta: 'Esta moneda…',
    yEsta: 'Y esta…',
    compra: (mas: boolean) => `…compra ${mas ? 'más' : 'menos'} caramelos que esta.`,
    llevarias: (mas: boolean) => `¿Cuál te llevarías para comprar ${mas ? 'más' : 'menos'} caramelos?`,
    deEstasDos: (mas: boolean) => `¿Cuál de estas dos te llevarías para comprar ${mas ? 'más' : 'menos'} caramelos?`,
    comprobarPregunta: (mas: boolean) => `¿Con cuál montón compras ${mas ? 'más' : 'menos'} caramelos?`,
    lea: 'Lea',
    siguiente: 'Siguiente',
    respuestaEsperada: (r: string) => `Respuesta correcta: «${r}»`,
    loDice: '✓ Lo dice',
    noLoDice: '✗ No lo dice',
    correccion: 'Vuelva a preguntar y ayúdele a tocar la correcta:',
    empezar: 'Empezar en la tableta',
    salir: 'Salir',
    salirAviso: 'Se perderá este bloque. ¿Salir?',
    guardando: 'Guardando…',
    superado: 'Superado',
    noSuperado: 'No superado',
    guardado: 'Bloque guardado',
    siguienteBloque: 'Siguiente bloque',
    aciertos: (a: number, n: number) => `${a} de ${n} aciertos`,
    terminado: 'Programa terminado: el alumno responde a «más» y «menos» y deriva relaciones de comparación entre monedas, también no contiguas y sin orden.',
    sinGrupo: 'No se ha podido preparar el siguiente set.',
    comprobar: 'Comprobar lo que sabe',
    comprobarAyuda: 'Antes de las monedas: ¿sabe que con más dinero se compran más caramelos? Montones de monedas, sin corregir ni reforzar.',
    comprobando: 'Comprobación',
    comprobadoBien: 'Sabe que con más dinero se compran más caramelos. Siga con la enseñanza.',
    comprobadoMal: 'No responde bien a los montones: enséñele antes, con monedas o fichas reales, que con más dinero se compran más caramelos. Puede seguir.',
    empezarEnsenanza: 'Empezar la enseñanza',
    explicacion: {
      clave: 'Diga la pregunta de arriba y deje que toque. En los ensayos de hablante, señale lo que se ilumina, pregunte y marque lo que dice.',
      monedas: 'Lea en voz alta el trozo de frase de arriba mientras la tableta ilumina la moneda, y pulse «Siguiente» para el trozo siguiente. Al llegar la pregunta, el alumno toca una moneda.',
      puente: 'Como la enseñanza, pero cada moneda lleva encima los caramelos que compra: el alumno ve la relación. Después se vuelve a enseñar sin ellos.',
    } as Record<string, string>,
  },
  // «Derivar Relaciones de Oposición» generado por la app (2026-12-10)
  oposicion: {
    fases: {
      clave: { nombre: 'Abstraer la clave', descripcion: '«¿Cuál es igual?» y «¿Cuál es lo contrario?» ante el mismo objeto, con ensayos de hablante («¿Son iguales o contrarios?»). Se enseña con unas dimensiones (abierto, lleno, encendido) y se prueba con otras; abstraída con dos tests seguidos superados a la primera.' },
      vinculo: { nombre: 'Vincular mutuamente', descripcion: 'Un símbolo es lo contrario de un conocido (la taza fría). Se enseña y se prueba la relación inversa (el otro polo del mismo objeto sale como confusor) y la transformación de funciones: si es lo contrario de la taza fría, «¿Cuál quema?».' },
      redes: { nombre: 'Derivar en redes', descripcion: 'Conocido, un símbolo y otro símbolo, con «contrario» e «igual» mezclados. Tests mutuos, combinatorio (dos contrarios dan lo mismo; contrario e igual dan lo contrario) y de transformación con preguntas nunca hechas antes. Si falla el combinatorio, se enseña lo mismo con imágenes.' },
    } as Record<string, { nombre: string; descripcion: string }>,
    roles: {
      'clave enseñar': 'Enseñar la clave',
      'clave probar': 'Test de la clave',
      'vínculo nuevo': 'Vínculo',
      'vínculo repaso': 'Repaso B–A',
      'vínculo funciones': 'Enseñar la transformación',
      'red nueva': 'Red',
      'red repaso A–B': 'Repaso B–A',
      'red repaso B–C': 'Repaso C–B',
      'red puente': 'Puente con imágenes',
      'red funciones': 'Enseñar la transformación',
    } as Record<string, string>,
    pasos: {
      clave: 'Igual y contrario',
      relacion: (o: string, d: string, test: boolean) => (test ? `Test ${o}–${d}` : `Enseñar ${o}–${d}`),
      combinatorio: (test: boolean) => (test ? 'Test combinatorio C–A' : 'Enseñar C–A'),
      transformacion: (test: boolean) => (test ? 'Test de transformación' : 'Enseñar la transformación'),
    },
    consignas: {
      contrario: '¿Cuál es lo contrario de esto?',
      igual: '¿Cuál es igual que esto?',
      hablante: '¿Son iguales o contrarios?',
    },
    diga: 'Diga',
    respuestaEsperada: (r: string) => `Respuesta correcta: «${r}»`,
    iguales: 'Iguales',
    contrarios: 'Contrarios',
    loDice: '✓ Lo dice',
    noLoDice: '✗ No lo dice',
    correccion: 'Vuelva a pedirlo y ayúdele a tocar la correcta:',
    empezar: 'Empezar en la tableta',
    salir: 'Salir',
    salirAviso: 'Se perderá este bloque. ¿Salir?',
    guardando: 'Guardando…',
    superado: 'Superado',
    noSuperado: 'No superado',
    guardado: 'Bloque guardado',
    siguiente: 'Siguiente bloque',
    aciertos: (a: number, n: number) => `${a} de ${n} aciertos`,
    estimulos: 'Estímulos de este grupo',
    terminado: 'Programa terminado: el alumno abstrae la clave, vincula mutuamente y deriva en redes de oposición, con transformación de funciones.',
    sinGrupo: 'No se ha podido preparar el siguiente grupo.',
    comprobar: 'Comprobar lo que sabe',
    comprobarAyuda: 'Antes de enseñar: preguntas sobre los conocidos y sus contrarios, sin corregir ni reforzar. Si no conoce alguno, la app lo cambia por otro.',
    comprobando: 'Comprobación',
    comprobadoBien: 'Conoce los estímulos de este grupo. Siga con la enseñanza.',
    cambiados: (nombres: string[]) => `No conocía ${nombres.length === 1 ? 'un estímulo' : 'algunos estímulos'}: se ha${nombres.length === 1 ? '' : 'n'} cambiado por ${nombres.join(', ')}. Vuelva a comprobar.`,
    empezarEnsenanza: 'Empezar la enseñanza',
    explicacion: {
      'clave enseñar': 'Tres pares de contrarios. Con la muestra a la vista, diga la consigna que aparece arriba («igual» o «contrario») y deje que toque; en los ensayos de hablante, pregunte «¿Son iguales o contrarios?» y marque. Con refuerzo.',
      'clave probar': 'Pares de dimensiones que no se han enseñado. Igual que la enseñanza, sin refuerzo ni ayudas.',
      'vínculo nuevo': 'Tres conocidos y un símbolo contrario de cada uno. Primero se enseña «¿Cuál es lo contrario de esto?» con el conocido como muestra; después, sin refuerzo, el test inverso y el de transformación.',
      'vínculo repaso': 'Los estímulos del test que no superó: «¿Cuál es lo contrario de esto?» con el símbolo como muestra, con refuerzo.',
      'vínculo funciones': 'Los estímulos del test que no superó: las preguntas de función entre los símbolos, con refuerzo.',
      'red nueva': 'Un conocido y dos símbolos por clase, con «igual» y «contrario» mezclados. Lea siempre la consigna de arriba: cambia de un ensayo a otro.',
      'red repaso A–B': 'Los estímulos de la red que no superó, con el símbolo B como muestra, con refuerzo.',
      'red repaso B–C': 'Los estímulos de la red que no superó, con el símbolo C como muestra, con refuerzo.',
      'red puente': 'La misma red con imágenes en vez de símbolos: el alumno ve que dos contrarios dan lo mismo. Con refuerzo.',
      'red funciones': 'Los estímulos de la red que no superó: las preguntas de función entre los símbolos C, con refuerzo.',
    } as Record<string, string>,
  },
  // Idiomas: catálogo y revisión de traducciones (fase 2, 2026-12-10)
  idiomas: {
    nombres: { 'es-ES': 'Castellano (España)' } as Record<string, string>,
    sinAdaptar: 'Pendiente de adaptar a este idioma: aún no se puede añadir.',
    sinAdaptarError: (nombre: string) => `«${nombre}» todavía no está adaptado a este idioma. Se podrá añadir cuando el revisor lo dé por revisado.`,
    menu: 'Traducciones',
    titulo: 'Traducciones del currículo',
    intro:
      'Revise cada programa en su idioma: el texto en castellano a la izquierda y la traducción a la derecha. Las traducciones solo se usan en la app cuando están revisadas; mientras tanto se ve el castellano. Los programas marcados «Adaptar» no basta con traducirlos (lectura y escritura, palabras del naming, refranes, ironía, dinero…): no se podrán usar hasta que los dé por revisados.',
    sinIdioma: 'Su cuenta no tiene asignado ningún idioma para revisar.',
    soloCastellano: 'Todavía no hay otro idioma además del castellano.',
    idioma: 'Idioma',
    buscar: 'Buscar programa',
    adaptar: 'Adaptar',
    progreso: (traducidos: number, total: number) => `${traducidos} de ${total} textos`,
    estados: { falta: 'Sin traducir', automatica: 'Traducción automática', revisada: 'Revisada', desactualizada: 'El castellano ha cambiado' } as Record<string, string>,
    programaRevisado: 'Programa revisado',
    marcarRevisado: 'Dar el programa por revisado',
    quitarRevisado: 'Volver a pendiente',
    revisadoAviso: 'Al darlo por revisado, se marcan como revisadas todas sus traducciones.',
    faltanTextos: (n: number) => (n === 1 ? 'Falta 1 texto por traducir.' : `Faltan ${n} textos por traducir.`),
    traducirAuto: 'Traducir automáticamente lo que falta',
    traduciendo: 'Traduciendo…',
    traducidosAuto: (n: number) => (n === 1 ? '1 texto traducido. Revíselo.' : `${n} textos traducidos. Revíselos.`),
    nadaQueTraducir: 'No falta nada por traducir.',
    errorAuto: 'No se pudo traducir automáticamente. Inténtelo de nuevo.',
    confirmar: 'Correcta',
    guardar: 'Guardar',
    guardado: 'Guardado',
    castellano: 'Castellano',
    traduccion: 'Traducción',
    seccionPrograma: 'Programa',
    seccionClase: (nombre: string, grupo: string) => (grupo ? `${nombre} · ${grupo}` : nombre),
    seccionConjunto: (nombre: string) => `Conjunto: ${nombre}`,
    seccionPasos: 'Pasos de la tarea',
    seccionGeneral: 'Niveles y dominios',
    generales: 'Nombres generales (niveles, dominios e imágenes)',
    campos: {
      nombre: 'Nombre', objetivo: 'Objetivo', materiales: 'Materiales', instrucciones_terapeuta: 'Instrucciones', descripcion: 'Descripción',
      secuencia_rft: 'Paso de la secuencia', consignas: 'Consigna', respuesta_por_fase: 'Opción de respuesta', opciones_respuesta: 'Opción de respuesta',
      actividad_tablet: 'Nivel de la actividad', opciones_por_fase: 'Opción', respuestas_esperadas: 'Respuesta esperada', pantalla: 'Texto en pantalla',
    } as Record<string, string>,
    volver: '← Todos los programas',
    sinPermiso: 'Solo puede revisar el idioma que tiene asignado.',
    revisores: 'Revisores',
    revisoresAyuda: 'Cuentas que revisan cada idioma (un profesional del país). La cuenta tiene que existir ya en la app.',
    email: 'Correo de la cuenta',
    asignar: 'Asignar',
    quitar: 'Quitar',
    revisorNoEncontrado: 'No hay ninguna cuenta con ese correo.',
    sinRevisores: 'Todavía no hay revisores.',
  },
  objetosAlumno: {
    tituloPersonas: 'Personas del alumno',
    tituloObjetos: 'Objetos propios del alumno',
    ayudaPersonas:
      'Añada las personas cercanas al alumno con su nombre y una foto (cara y hombros, fondo neutro). Hacen falta al menos 6: el test de oyente usa tres que el alumno no conozca y el de naming, otras tres.',
    ayudaObjetos: 'Opcional: añada objetos del alumno (sus juguetes, su ropa…) con su nombre y una foto. Se suman a los de la categoría.',
    nombre: 'Nombre',
    nombreEjemplo: 'Por ejemplo, Tía Ana',
    foto: 'Foto',
    anadir: 'Añadir',
    anadiendo: 'Añadiendo…',
    quitar: 'Quitar',
    pocas: (n: number) => `Hay ${n}: añada al menos ${Math.max(0, 6 - n)} más para poder empezar.`,
    faltaNombre: 'Escriba el nombre.',
    faltaFoto: 'Elija una foto.',
    repetido: (nombre: string) => `«${nombre}» ya está en la lista.`,
    noSePudo: 'No se ha podido guardar. Vuelva a intentarlo.',
    sinPersonas: 'Primero añada las personas del alumno con su foto en la página del programa.',
  },
  // Nombres de las figuras geométricas (estímulos de las fases de una dimensión)
  figuras: {
    // Segunda foto del mismo objeto (fase «mismo objeto, otra foto» de Igualar)
    otraFoto: 'otra foto',
    formas: {
      circulo: 'Círculo', cuadrado: 'Cuadrado', triangulo: 'Triángulo', estrella: 'Estrella', corazon: 'Corazón', rombo: 'Rombo',
      hexagono: 'Hexágono', pentagono: 'Pentágono', ovalo: 'Óvalo', cruz: 'Cruz', semicirculo: 'Semicírculo', rectangulo: 'Rectángulo',
    } as Record<string, string>,
    // Las formas de nombre femenino concuerdan en color y tamaño («estrella roja pequeña»)
    femeninas: ['estrella', 'cruz'] as string[],
    colores: ['rojo', 'azul', 'amarillo', 'verde', 'naranja', 'morado'] as string[],
    coloresF: ['roja', 'azul', 'amarilla', 'verde', 'naranja', 'morada'] as string[],
    grande: 'grande',
    mediano: 'mediano',
    medianaF: 'mediana',
    pequeno: 'pequeño',
    pequenaF: 'pequeña',
  },
  tomaDatos: {
    // Claves de las fases de una dimensión de «Igualar Imágenes»
    consignaMismoColor: '¿Cuál es del mismo color que esto?',
    consignaMismaForma: '¿Cuál tiene la misma forma que esto?',
    consignaMismoTamano: '¿Cuál es del mismo tamaño que esto?',
    // Barra del terapeuta en los ensayos de elección («¿cuál…?»)
    instruccionEleccion: (valoracion: boolean, pregunta: string) =>
      `Señale ${valoracion ? 'las tres imágenes' : 'los tres estímulos desconocidos'} y pregunte «${pregunta}».`,
    // Final de la instrucción del terapeuta en la barra de la tableta
    refuerce: 'Si acierta, refuércelo (por ejemplo, «¡Muy bien!»).',
    sinRefuerzo: 'No dé ayudas ni refuerce su respuesta.',
    canjear: 'Canjee las estrellas por el reforzador acordado con el alumno.',
    valoracionConsistente: 'Sus respuestas quedan registradas: en el test de transformación se le harán las mismas preguntas con los estímulos desconocidos.',
  },
  recorrido: {
    titulo: 'Gráfico de progreso',
    imprimir: 'Imprimir',
    descargarGrafico: 'Descargar gráfico',
    descargarTabla: 'Descargar tabla',
    verTabla: 'Ver los bloques como tabla',
    sinBloques: 'Aún no hay bloques registrados en este programa.',
    leyendaAria: 'Qué significa cada símbolo',
    graficoAria: 'Porcentaje de acierto de cada bloque, en orden, con los cambios de fase y de grupo',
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
      etapa: 'Fase',
      grupo: 'Grupo',
      paso: 'Paso',
      aciertos: 'Aciertos',
      ensayos: 'Ensayos',
      porcentaje: '%',
      conAyuda: 'Con ayuda',
      latencia: 'Latencia media',
      resultado: 'Resultado',
      porClase: 'Por clase o estímulo',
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

// Idiomas de la app. Cada clínica trabaja en uno (clinicas.idioma); el castellano de
// España es el de partida y el de reserva. Otro idioma = otro bloque con las mismas claves.
// En el servidor, los textos de la clínica salen de textosServidor() (./servidor); en el
// navegador, de useTextos() (./cliente); el código compartido los recibe como parámetro.
export const IDIOMAS = ['es-ES'] as const
export type Idioma = (typeof IDIOMAS)[number]
export const IDIOMA_BASE: Idioma = 'es-ES'

const TEXTOS: Record<Idioma, Textos> = { 'es-ES': es }

export const esIdioma = (x: unknown): x is Idioma => typeof x === 'string' && (IDIOMAS as readonly string[]).includes(x)
export const idiomaValido = (x: unknown): Idioma => (esIdioma(x) ? x : IDIOMA_BASE)
export const textosDe = (idioma: unknown): Textos => TEXTOS[idiomaValido(idioma)]
