// Funciones psicológicas de los estímulos conocidos (fase «Vincular mutuamente» de los
// programas por marco). No se escriben estímulo a estímulo: cada concepto del banco
// lleva una etiqueta (comestible, juguete, peligro…) y cada etiqueta tiene plantillas
// de preguntas por tipo de función. Las preguntas hablan de «esto» (la imagen que se
// ve), para poder hacerse igual sobre el conocido y, en el test de transformación,
// sobre el símbolo relacionado con él.
//
// esperada: respuesta normativa (alejarse del fuego: «Sí»). Sin ella, la función es
// del niño (que le guste el chocolate): se registra lo que responde y, en el test de
// transformación, lo esperado para el símbolo es lo que dijo del conocido.

export type TipoFuncion = 'discriminativa' | 'consecuente' | 'respondiente' | 'evitacion' | 'motivacional'

export const NOMBRE_TIPO_FUNCION: Record<TipoFuncion, string> = {
  discriminativa: 'Discriminativa (Sd / SΔ)',
  consecuente: 'Reforzante o punitiva',
  respondiente: 'Respondiente o emocional',
  evitacion: 'Evitación y escape',
  motivacional: 'Motivacional (establecimiento o abolición)',
}

export type Etiqueta =
  | 'comestible'
  | 'bebida'
  | 'juguete'
  | 'animal_domestico'
  | 'animal_salvaje'
  | 'animal_zoo'
  | 'peligro'
  | 'senal_parar'
  | 'senal_pasar'
  | 'instrumento'
  | 'ropa_frio'
  | 'ropa'
  | 'vehiculo'
  | 'material_escolar'
  | 'descanso'
  | 'aparato_ruido'
  | 'pantalla'
  | 'herramienta'
  | 'utensilio'
  | 'lugar'
  | 'profesion_salud'
  | 'profesion'
  | 'deporte'
  | 'flor'
  | 'planta_pincha'
  | 'animal_marino'
  | 'animal_marino_peligro'
  | 'fiesta'
  | 'momento_miedo'
  | 'accion'
  | 'emocion_otro'
  | 'gesto'

export type Plantilla = { tipo: TipoFuncion; pregunta: string; esperada?: 'Sí' | 'No' }

export const PLANTILLAS: Record<Etiqueta, Plantilla[]> = {
  comestible: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría que te dieran esto?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto?' },
    { tipo: 'motivacional', pregunta: 'Si tienes mucha hambre, ¿quieres esto?' },
    { tipo: 'motivacional', pregunta: 'Si acabas de comer muchísimo, ¿quieres esto ahora?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en la mesa a la hora de comer, ¿te lo comes?' },
    { tipo: 'consecuente', pregunta: '¿Te pondrías triste si se te cayera esto al suelo?' },
  ],
  bebida: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría que te dieran esto?' },
    { tipo: 'motivacional', pregunta: 'Si tienes mucha sed, ¿quieres esto?' },
    { tipo: 'motivacional', pregunta: 'Si acabas de beber muchísimo, ¿quieres esto ahora?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en tu vaso, ¿te lo bebes?' },
  ],
  juguete: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría jugar con esto?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto?' },
    { tipo: 'consecuente', pregunta: '¿Te pondrías triste si te quitaran esto?' },
    { tipo: 'motivacional', pregunta: 'Si llevas mucho rato sin jugar, ¿quieres esto?' },
    { tipo: 'motivacional', pregunta: 'Si acabas de jugar muchísimo con esto, ¿quieres seguir?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en el recreo, ¿vas a por ello?' },
  ],
  animal_domestico: [
    { tipo: 'respondiente', pregunta: '¿Te gusta esto?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría acariciar esto?' },
    { tipo: 'evitacion', pregunta: 'Si esto se acerca corriendo, ¿te apartas?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en la calle, ¿te acercas?' },
  ],
  animal_salvaje: [
    { tipo: 'evitacion', pregunta: 'Si ves esto suelto, ¿te alejas?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto suelto, ¿lo tocas?', esperada: 'No' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría ver esto en el zoo?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta esto?' },
  ],
  animal_zoo: [
    { tipo: 'respondiente', pregunta: '¿Te gusta esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría ver esto en el zoo?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en el zoo, ¿te acercas a mirarlo?' },
  ],
  peligro: [
    { tipo: 'evitacion', pregunta: '¿Te alejarías de esto?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿lo tocas?', esperada: 'No' },
    { tipo: 'consecuente', pregunta: 'Si tocas esto, ¿te puede hacer daño?', esperada: 'Sí' },
    { tipo: 'evitacion', pregunta: 'Si esto está cerca de ti, ¿te apartas?', esperada: 'Sí' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría jugar con esto?', esperada: 'No' },
  ],
  senal_parar: [
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿te paras?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿cruzas la calle?', esperada: 'No' },
    { tipo: 'evitacion', pregunta: 'Si ves esto y cruzas, ¿te puede pasar algo malo?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿esperas?', esperada: 'Sí' },
  ],
  senal_pasar: [
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿puedes cruzar?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿te quedas quieto?', esperada: 'No' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿echas a andar?', esperada: 'Sí' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto cuando quieres cruzar?' },
  ],
  instrumento: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría tocar esto?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta cómo suena esto?' },
    { tipo: 'respondiente', pregunta: '¿Te molesta el ruido de esto?' },
    { tipo: 'motivacional', pregunta: 'Si te aburres mucho, ¿quieres tocar esto?' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto en clase de música, ¿lo tocas?' },
  ],
  ropa_frio: [
    { tipo: 'motivacional', pregunta: 'Si tienes mucho frío, ¿quieres ponerte esto?' },
    { tipo: 'motivacional', pregunta: 'Si hace muchísimo calor, ¿quieres ponerte esto?' },
    { tipo: 'discriminativa', pregunta: 'Si ves que nieva, ¿te pones esto?' },
    { tipo: 'consecuente', pregunta: 'Si te pones esto cuando hace frío, ¿estás mejor?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta ponerte esto?' },
  ],
  ropa: [
    { tipo: 'respondiente', pregunta: '¿Te gusta ponerte esto?' },
    { tipo: 'consecuente', pregunta: '¿Te pondrías contento si te regalaran esto?' },
    { tipo: 'discriminativa', pregunta: 'Si te dicen que te vistas, ¿te pones esto?' },
    { tipo: 'evitacion', pregunta: 'Si esto te pica o te aprieta, ¿te lo quitas?' },
  ],
  vehiculo: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría montar en esto?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta el ruido de esto?' },
    { tipo: 'evitacion', pregunta: 'Si esto viene por la calle, ¿te apartas?', esperada: 'Sí' },
    { tipo: 'motivacional', pregunta: 'Si tienes que ir muy lejos, ¿quieres ir en esto?' },
  ],
  material_escolar: [
    { tipo: 'respondiente', pregunta: '¿Te gusta usar esto?' },
    { tipo: 'discriminativa', pregunta: 'Si la maestra te da esto, ¿te pones a trabajar?' },
    { tipo: 'consecuente', pregunta: '¿Te enfadarías si te quitaran esto en clase?' },
    { tipo: 'motivacional', pregunta: 'Si tienes ganas de dibujar o escribir, ¿quieres esto?' },
    { tipo: 'evitacion', pregunta: 'Si llevas mucho rato usando esto, ¿quieres dejarlo?' },
  ],
  descanso: [
    { tipo: 'motivacional', pregunta: 'Si tienes mucho sueño, ¿quieres esto?' },
    { tipo: 'motivacional', pregunta: 'Si acabas de levantarte con muchas ganas de jugar, ¿quieres esto?' },
    { tipo: 'respondiente', pregunta: '¿Estás a gusto en esto?' },
    { tipo: 'discriminativa', pregunta: 'Si es de noche y te dicen «a dormir», ¿vas a esto?' },
  ],
  aparato_ruido: [
    { tipo: 'respondiente', pregunta: '¿Te molesta el ruido de esto?' },
    { tipo: 'evitacion', pregunta: 'Si esto se pone a hacer ruido, ¿te tapas los oídos o te vas?' },
    { tipo: 'discriminativa', pregunta: 'Si esto está encendido, ¿lo tocas?', esperada: 'No' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
  ],
  pantalla: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría que te dejaran usar esto?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto encendido?' },
    { tipo: 'consecuente', pregunta: '¿Te enfadarías si te apagaran esto?' },
    { tipo: 'motivacional', pregunta: 'Si estás muy aburrido, ¿quieres esto?' },
  ],
  herramienta: [
    { tipo: 'consecuente', pregunta: 'Si usas esto sin cuidado, ¿te puedes hacer daño?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿lo coges sin pedir permiso?', esperada: 'No' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría usar esto como los mayores?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
  ],
  utensilio: [
    { tipo: 'discriminativa', pregunta: 'Si ves esto en la mesa, ¿es la hora de comer?' },
    { tipo: 'motivacional', pregunta: 'Si tienes hambre y te dan esto, ¿te pones contento?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta usar esto?' },
    { tipo: 'consecuente', pregunta: 'Si usas esto tú solo, ¿te felicitan?' },
  ],
  lugar: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría ir aquí?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo ir aquí?' },
    { tipo: 'respondiente', pregunta: '¿Te pones contento cuando vas aquí?' },
    { tipo: 'motivacional', pregunta: 'Si estás muy aburrido, ¿quieres ir aquí?' },
    { tipo: 'evitacion', pregunta: 'Si te dicen que vais aquí, ¿quieres quedarte en casa?' },
  ],
  profesion_salud: [
    { tipo: 'respondiente', pregunta: '¿Te da miedo ir a ver a esta persona?' },
    { tipo: 'motivacional', pregunta: 'Si te duele algo, ¿quieres ir a ver a esta persona?' },
    { tipo: 'evitacion', pregunta: 'Si te dicen que vas a ver a esta persona, ¿te quieres esconder?' },
    { tipo: 'consecuente', pregunta: 'Después de ver a esta persona, ¿estás mejor?' },
  ],
  profesion: [
    { tipo: 'respondiente', pregunta: '¿Te gusta esta persona?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría trabajar de esto de mayor?' },
    { tipo: 'discriminativa', pregunta: 'Si necesitas ayuda y ves a esta persona, ¿se la pides?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esta persona?' },
  ],
  deporte: [
    { tipo: 'consecuente', pregunta: '¿Te gustaría jugar a esto?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto?' },
    { tipo: 'motivacional', pregunta: 'Si estás muy cansado, ¿quieres hacer esto?' },
    { tipo: 'motivacional', pregunta: 'Si tienes muchas ganas de moverte, ¿quieres hacer esto?' },
    { tipo: 'evitacion', pregunta: 'Si te obligan a hacer esto, ¿te quieres ir?' },
  ],
  flor: [
    { tipo: 'consecuente', pregunta: '¿Te gusta oler esto?' },
    { tipo: 'respondiente', pregunta: '¿Te pone contento ver esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría regalarle esto a alguien?' },
    { tipo: 'evitacion', pregunta: 'Si hay una abeja en esto, ¿te apartas?' },
  ],
  planta_pincha: [
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿lo tocas?', esperada: 'No' },
    { tipo: 'consecuente', pregunta: 'Si tocas esto, ¿te puede hacer daño?', esperada: 'Sí' },
    { tipo: 'evitacion', pregunta: 'Si esto está cerca de ti, ¿te apartas?', esperada: 'Sí' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
  ],
  animal_marino: [
    { tipo: 'respondiente', pregunta: '¿Te gusta esto?' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría ver esto en el acuario?' },
    { tipo: 'evitacion', pregunta: 'Si esto está en el agua cerca de ti, ¿te alejas?' },
  ],
  animal_marino_peligro: [
    { tipo: 'evitacion', pregunta: 'Si esto está en el agua cerca de ti, ¿te alejas?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si ves esto, ¿lo tocas?', esperada: 'No' },
    { tipo: 'consecuente', pregunta: 'Si tocas esto, ¿te puede hacer daño?', esperada: 'Sí' },
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
  ],
  fiesta: [
    { tipo: 'respondiente', pregunta: '¿Te pone contento esto?' },
    { tipo: 'consecuente', pregunta: '¿Te gustaría que fuera esto mañana?' },
    { tipo: 'motivacional', pregunta: 'Si falta mucho para esto, ¿tienes ganas de que llegue?' },
    { tipo: 'discriminativa', pregunta: 'Si es esto, ¿te dan regalos o algo especial?' },
  ],
  momento_miedo: [
    { tipo: 'respondiente', pregunta: '¿Te da miedo esto?' },
    { tipo: 'respondiente', pregunta: '¿Te gusta esto?' },
    { tipo: 'evitacion', pregunta: 'Si es esto, ¿prefieres quedarte en casa?' },
    { tipo: 'discriminativa', pregunta: 'Si es esto, ¿te quedas con un mayor?' },
  ],
  accion: [
    { tipo: 'respondiente', pregunta: '¿Te gusta hacer esto?' },
    { tipo: 'consecuente', pregunta: 'Si haces esto, ¿te felicitan?' },
    { tipo: 'motivacional', pregunta: 'Si estás muy cansado, ¿quieres hacer esto?' },
    { tipo: 'evitacion', pregunta: 'Si te piden que hagas esto, ¿intentas no hacerlo?' },
  ],
  emocion_otro: [
    { tipo: 'discriminativa', pregunta: 'Si ves a alguien así, ¿te acercas?' },
    { tipo: 'respondiente', pregunta: '¿Te pones así tú cuando ves a alguien así?' },
    { tipo: 'consecuente', pregunta: 'Si alguien está así, ¿le ayudarías?' },
    { tipo: 'evitacion', pregunta: 'Si alguien está así contigo, ¿te quieres ir?' },
  ],
  gesto: [
    { tipo: 'discriminativa', pregunta: 'Si alguien te hace esto, ¿{accion}?', esperada: 'Sí' },
    { tipo: 'discriminativa', pregunta: 'Si alguien te hace esto, ¿{contrario}?', esperada: 'No' },
    { tipo: 'consecuente', pregunta: 'Si alguien te hace esto y haces caso, ¿se pone contento?', esperada: 'Sí' },
    { tipo: 'respondiente', pregunta: '¿Te molesta que te hagan esto?' },
  ],
}

// Gestos y pictogramas: lo que piden y lo contrario («{accion}» / «{contrario}» en la plantilla)
export const GESTOS: Record<string, { accion: string; contrario: string }> = {
  'senales/gesto-de-ven': { accion: 'vas hacia esa persona', contrario: 'te alejas' },
  'senales/gesto-de-ven-mujer': { accion: 'vas hacia esa persona', contrario: 'te alejas' },
  'senales/gesto-de-ven-hombre-mayor': { accion: 'vas hacia esa persona', contrario: 'te alejas' },
  'senales/gesto-de-silencio': { accion: 'te callas', contrario: 'gritas' },
  'senales/pictograma-de-silencio': { accion: 'te callas', contrario: 'gritas' },
  'senales/gesto-de-espera': { accion: 'esperas', contrario: 'sales corriendo' },
  'senales/pictograma-de-espera': { accion: 'esperas', contrario: 'sales corriendo' },
  'senales/gesto-de-dame': { accion: 'le das lo que tienes', contrario: 'te lo guardas' },
  'senales/pictograma-de-dame': { accion: 'le das lo que tienes', contrario: 'te lo guardas' },
  'senales/gesto-de-coge': { accion: 'lo coges', contrario: 'lo dejas' },
  'senales/pictograma-de-coge': { accion: 'lo coges', contrario: 'lo dejas' },
  'senales/gesto-de-levantate': { accion: 'te levantas', contrario: 'te quedas sentado' },
  'senales/pictograma-de-levantate': { accion: 'te levantas', contrario: 'te quedas sentado' },
  'senales/gesto-de-mira': { accion: 'miras', contrario: 'cierras los ojos' },
  'senales/pictograma-de-mira': { accion: 'miras', contrario: 'cierras los ojos' },
  'senales/pictograma-de-sientate': { accion: 'te sientas', contrario: 'te pones a correr' },
  'senales/gesto-de-hola': { accion: 'saludas', contrario: 'te escondes' },
  'senales/gesto-de-adios': { accion: 'dices adiós', contrario: 'le saludas como si llegara' },
}

// Etiqueta de cada concepto del banco: por categoría y con excepciones. Los conceptos
// sin etiqueta no se usan como conocidos en esta fase
const POR_CATEGORIA: Record<string, Etiqueta> = {
  alimentos: 'comestible',
  peligros: 'peligro',
  'animales-de-granja': 'animal_domestico',
  'animales-salvajes': 'animal_salvaje',
  'instrumentos-musicales': 'instrumento',
  vehiculos: 'vehiculo',
  transportes: 'vehiculo',
  'material-escolar': 'material_escolar',
  'prendas-de-vestir': 'ropa',
  herramientas: 'herramienta',
  'utensilios-de-cocina': 'utensilio',
  lugares: 'lugar',
  'dependencias-de-la-casa': 'lugar',
  profesiones: 'profesion',
  deportes: 'deporte',
  plantas: 'flor',
  'animales-marinos': 'animal_marino',
  acciones: 'accion',
  emociones: 'emocion_otro',
}
const POR_CONCEPTO: Record<string, Etiqueta | null> = {
  // Animales salvajes que no son peligrosos: no cuentan como aversivos
  ...Object.fromEntries(
    ['jirafa', 'koala', 'avestruz', 'cebra', 'canguro', 'camello', 'ciervo', 'panda', 'mono', 'buho', 'aguila', 'tortuga', 'zorro', 'elefante'].map((a) => [`animales-salvajes/${a}`, 'animal_zoo' as Etiqueta])
  ),
  // Utensilios de cocina: solo los de comer cuentan como neutros claros
  ...Object.fromEntries(
    ['bol', 'cazo', 'colador', 'embudo', 'espatula', 'jarra', 'olla', 'rallador', 'rodillo', 'sarten', 'servilleta', 'tetera'].map((u) => [`utensilios-de-cocina/${u}`, null])
  ),
  'alimentos/agua': 'bebida',
  'alimentos/leche': 'bebida',
  'alimentos/zumo': 'bebida',
  'alimentos/huevo': null,
  'objetos/pelota': 'juguete',
  'objetos/coche-de-juguete': 'juguete',
  'objetos/muneca': 'juguete',
  'objetos/peluche': 'juguete',
  'objetos/puzle': 'juguete',
  'objetos/globo': 'juguete',
  'objetos/pompas-de-jabon': 'juguete',
  'objetos/pinturas': 'juguete',
  'objetos/cubo-y-pala': 'juguete',
  'objetos/cuento': 'juguete',
  'senales/semaforo-en-rojo': 'senal_parar',
  'senales/mano-levantada-para': 'senal_parar',
  'senales/senal-de-para': 'senal_parar',
  'senales/semaforo-en-verde': 'senal_pasar',
  'objetos/abrigo': 'ropa_frio',
  'prendas-de-vestir/bufanda': 'ropa_frio',
  'prendas-de-vestir/gorro': 'ropa_frio',
  'prendas-de-vestir/guantes': 'ropa_frio',
  'prendas-de-vestir/chaqueta': 'ropa_frio',
  'prendas-de-vestir/botas': 'ropa_frio',
  'muebles/cama': 'descanso',
  'muebles/cuna': 'descanso',
  'muebles/sofa': 'descanso',
  'muebles/sillon': 'descanso',
  'objetos/almohada': 'descanso',
  'electrodomesticos/aspiradora': 'aparato_ruido',
  'electrodomesticos/batidora': 'aparato_ruido',
  'electrodomesticos/secador': 'aparato_ruido',
  'electrodomesticos/lavadora': 'aparato_ruido',
  'electrodomesticos/television': 'pantalla',
  'electrodomesticos/radio': 'pantalla',
  'objetos/telefono': 'pantalla',
  'objetos/bicicleta': 'vehiculo',
  'utensilios-de-cocina/cuchillo': 'peligro',
  'material-escolar/tijeras': 'herramienta',
  'material-escolar/compas': 'herramienta',
  'profesiones/medico': 'profesion_salud',
  'profesiones/dentista': 'profesion_salud',
  'profesiones/enfermera': 'profesion_salud',
  'profesiones/veterinario': 'profesion_salud',
  'lugares/hospital': 'lugar',
  'plantas/cactus': 'planta_pincha',
  'plantas/bambu': null,
  'plantas/maiz': null,
  'plantas/olivo': null,
  'plantas/pino': null,
  'plantas/roble': null,
  'plantas/sauce': null,
  'plantas/helecho': null,
  'plantas/palmera': null,
  'plantas/trebol': null,
  'animales-marinos/tiburon': 'animal_marino_peligro',
  'animales-marinos/medusa': 'animal_marino_peligro',
  'animales-marinos/erizo-de-mar': 'animal_marino_peligro',
  'animales-marinos/raya': 'animal_marino_peligro',
  'momentos/cumpleanos': 'fiesta',
  'momentos/navidad': 'fiesta',
  'momentos/noche': 'momento_miedo',
  'momentos/lluvia': 'momento_miedo',
  'acciones/llorar': null,
  'acciones/comer': null,
  'acciones/beber': null,
  'acciones/dormir': null,
  'emociones/contento-dibujo': null,
  'emociones/triste-dibujo': null,
  'emociones/enfadado-dibujo': null,
}

export function etiquetaDe(concepto: string): Etiqueta | null {
  if (concepto in GESTOS) return 'gesto'
  if (concepto in POR_CONCEPTO) return POR_CONCEPTO[concepto]
  return POR_CATEGORIA[concepto.split('/')[0]] ?? null
}

// Preguntas de un concepto (con lo que piden los gestos ya puesto)
export function preguntasDe(concepto: string): Plantilla[] {
  const etiqueta = etiquetaDe(concepto)
  if (!etiqueta) return []
  const gesto = GESTOS[concepto]
  return PLANTILLAS[etiqueta].map((p) =>
    gesto ? { ...p, pregunta: p.pregunta.replace('{accion}', gesto.accion).replace('{contrario}', gesto.contrario) } : p
  )
}

// ── Formato de elección (decidido con el usuario; Luciano et al., 2009: «¿qué caja
// eliges?»). Se ven los tres conocidos del grupo (en la valoración) o sus tres símbolos
// (en el test de transformación) y el terapeuta hace una pregunta «¿cuál…?». En la
// valoración se registra lo que elige el niño; en el test, lo correcto es el símbolo del
// conocido que eligió él. Las normativas («¿De cuál te alejarías?») tienen además una
// respuesta correcta en la valoración.

export type Polo = 'apetitivo' | 'aversivo' | 'neutro'

// Polo de cada etiqueta: el grupo junta uno de cada, para que elegir signifique algo
export const POLO: Partial<Record<Etiqueta, Polo>> = {
  comestible: 'apetitivo',
  bebida: 'apetitivo',
  juguete: 'apetitivo',
  pantalla: 'apetitivo',
  fiesta: 'apetitivo',
  flor: 'apetitivo',
  peligro: 'aversivo',
  animal_salvaje: 'aversivo',
  animal_marino_peligro: 'aversivo',
  planta_pincha: 'aversivo',
  aparato_ruido: 'aversivo',
  utensilio: 'neutro',
  material_escolar: 'neutro',
  ropa: 'neutro',
}

export type PreguntaEleccion = {
  tipo: TipoFuncion
  pregunta: string
  // Etiquetas que responden la pregunta. Si hay exactamente un conocido del grupo con
  // una de ellas, la pregunta es normativa (tiene respuesta correcta en la valoración)
  objetivo?: Etiqueta[]
  // Pregunta de preferencias (del niño): vale con cualquier grupo, sin respuesta correcta
  personal?: boolean
}

const AVERSIVOS: Etiqueta[] = ['peligro', 'animal_salvaje', 'animal_marino_peligro', 'planta_pincha', 'aparato_ruido']

export const PREGUNTAS_ELECCION: PreguntaEleccion[] = [
  { tipo: 'consecuente', pregunta: '¿Cuál te gustaría que te dieran?', personal: true },
  { tipo: 'respondiente', pregunta: '¿Cuál te pone más contento?', personal: true },
  { tipo: 'respondiente', pregunta: '¿Cuál te da miedo?', objetivo: AVERSIVOS },
  { tipo: 'evitacion', pregunta: '¿De cuál te alejarías?', objetivo: AVERSIVOS },
  { tipo: 'consecuente', pregunta: '¿Cuál te puede hacer daño?', objetivo: AVERSIVOS },
  { tipo: 'discriminativa', pregunta: '¿Con cuál no jugarías nunca?', objetivo: AVERSIVOS },
  { tipo: 'motivacional', pregunta: 'Si tienes mucha hambre, ¿cuál quieres?', objetivo: ['comestible'] },
  { tipo: 'motivacional', pregunta: 'Si tienes mucha sed, ¿cuál quieres?', objetivo: ['bebida'] },
  { tipo: 'motivacional', pregunta: 'Si estás muy aburrido, ¿cuál quieres?', objetivo: ['juguete', 'pantalla'] },
  { tipo: 'motivacional', pregunta: 'Si tienes mucho sueño, ¿cuál quieres?', objetivo: ['descanso'] },
  { tipo: 'motivacional', pregunta: 'Si tienes mucho frío, ¿cuál te pones?', objetivo: ['ropa_frio'] },
  { tipo: 'discriminativa', pregunta: 'Si es la hora de comer, ¿cuál necesitas?', objetivo: ['utensilio'] },
  { tipo: 'discriminativa', pregunta: 'Si la maestra dice «a trabajar», ¿cuál coges?', objetivo: ['material_escolar'] },
  { tipo: 'discriminativa', pregunta: '¿Cuál te dice que pares?', objetivo: ['senal_parar'] },
  { tipo: 'discriminativa', pregunta: '¿Cuál te dice que puedes cruzar?', objetivo: ['senal_pasar'] },
]

// Preguntas que sirven para un grupo: las personales siempre; las normativas, si
// exactamente uno de sus conocidos tiene una etiqueta objetivo
export function preguntasDelGrupo(conceptos: string[]): (PreguntaEleccion & { correcto?: string })[] {
  const etiquetas = conceptos.map((c) => etiquetaDe(c))
  return PREGUNTAS_ELECCION.flatMap((p) => {
    if (p.personal) return [p]
    const cumplen = conceptos.filter((_, i) => etiquetas[i] && p.objetivo!.includes(etiquetas[i]!))
    return cumplen.length === 1 ? [{ ...p, correcto: cumplen[0] }] : []
  })
}

// Tres conocidos que contrastan: uno apetitivo, uno aversivo y uno neutro, sin repetir
// los ya usados; null si no quedan
export function componerGrupo(disponibles: string[], usados: Set<string>, azar = Math.random): string[] | null {
  const elegir = (polo: Polo) => {
    const lista = disponibles.filter((c) => !usados.has(c) && POLO[etiquetaDe(c) ?? ('' as Etiqueta)] === polo)
    return lista.length ? lista[Math.floor(azar() * lista.length)] : null
  }
  const grupo = [elegir('apetitivo'), elegir('aversivo'), elegir('neutro')]
  return grupo.every(Boolean) ? (grupo as string[]) : null
}
