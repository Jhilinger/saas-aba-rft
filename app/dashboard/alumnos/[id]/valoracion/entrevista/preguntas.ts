// Entrevista inicial (el terapeuta pregunta y la familia responde): preguntas en el
// orden del currículo, de 1 a 3 por dominio, con un ejemplo. No es exhaustiva:
// sitúa aproximadamente en nivel y dominio. Revisada por el usuario el 2026-11-27.
// 2026-11-28: nivel 3 en el orden de Luciano et al. (2009): oposición, comparación y distinción.
// 2026-12-12: currículo en cinco bloques; las preguntas pasan a su nuevo dominio y siguen el
// orden de los bloques (conservan su número para no mover las respuestas guardadas).
// «item»: ítem de tableta de la antigua evaluación para «Comprobar ahora».

// «entrenar»: «Comprobar ahora» enseña primero en la tableta (A → B) y luego prueba lo derivado
export type Pregunta = { n: number; dominio: string; pregunta: string; ejemplo: string; item?: string; entrenar?: boolean }

export const NOMBRE_DOMINIO: Record<string, string> = {
  '1.1': "Atención conjunta y control de estímulo",
  '1.2': "Imitar gestos y acciones",
  '1.3': "Emparejar lo que es igual",
  '1.4': "Tolerar esperas y negativas",
  '1.5': "Trazos y escritura",
  '2.1': "Imitar sonidos y palabras",
  '2.2': "Entender y seguir instrucciones",
  '2.3': "Peticiones",
  '2.4': "Entender y decir nombres",
  '2.5': "Rutinas verbales",
  '3.1': "Relacionar al revés y en cadena",
  '3.2': "Lo contrario",
  '3.3': "Comparar",
  '3.4': "Igual y diferente",
  '3.5': "Dónde están las cosas",
  '3.6': "Antes y después",
  '3.7': "Categorías",
  '3.8': "Si… entonces y porqué",
  '3.9': "Yo y tú, aquí y allí",
  '3.10': "Analogías y relaciones mezcladas",
  '4.1': "Leer y escribir",
  '4.2': "Números y cálculo",
  '4.3': "Responder a preguntas",
  '4.4': "Conocimiento del medio",
  '5.1': "Emociones y ponerse en el lugar del otro",
  '5.2': "Lenguaje no literal y conversación",
  '5.3': "Reglas, pensamientos y autorregulación",
}

export const PREGUNTAS: Pregunta[] = [
  // Bloque 1
  { n: 1, dominio: '1.1', pregunta: "¿Mira cuando le llaman por su nombre?", ejemplo: "Gira la cabeza al oír «Lucía» desde el otro lado de la habitación." },
  { n: 2, dominio: '1.1', pregunta: "¿Mira hacia lo que se le señala?", ejemplo: "Le dicen «¡Mira, un perro!» señalando y mira hacia donde apunta el dedo." },
  { n: 3, dominio: '1.1', pregunta: "¿Puede estar sentado en una actividad unos minutos y esperar su turno?", ejemplo: "Espera a que le toque tirar el dado sin levantarse ni coger el dado." },
  { n: 7, dominio: '1.2', pregunta: "¿Imita gestos o acciones cuando se le dice «haz esto»?", ejemplo: "Aplaudir, tocarse la cabeza, meter un cubo en una caja." },
  { n: 11, dominio: '1.3', pregunta: "¿Empareja cosas iguales o parecidas?", ejemplo: "Junta dos calcetines iguales, o la foto de un coche con el coche de juguete." },
  { n: 6, dominio: '1.4', pregunta: "¿Acepta un «no» o un «ahora no» sin una rabieta fuerte?", ejemplo: "Le dicen «Ahora no hay tableta, después» y espera o hace otra cosa." },
  { n: 44, dominio: '1.5', pregunta: "¿Copia trazos sencillos o letras con un lápiz?", ejemplo: "Hace una raya o un círculo como el que le dibujan; copia su nombre o algunas letras." },
  // Bloque 2
  { n: 8, dominio: '2.1', pregunta: "¿Repite sonidos o palabras que se le dicen?", ejemplo: "Le dicen «Di pelota» y dice «pelota», aunque no la pronuncie perfecta." },
  { n: 12, dominio: '2.2', pregunta: "¿Señala o da al menos 10 cosas cuando se las nombran?", ejemplo: "«Dame la pelota», «¿Dónde está el perro?»." },
  { n: 4, dominio: '2.3', pregunta: "¿Pide lo que quiere con palabras, signos o pictogramas, sin que se lo pregunten?", ejemplo: "Dice «agua» o señala el pictograma del agua cuando tiene sed." },
  { n: 5, dominio: '2.3', pregunta: "¿Pide ayuda o pide permiso?", ejemplo: "«¿Me abres?», «¿Puedo coger el coche?»." },
  { n: 13, dominio: '2.4', pregunta: "¿Dice el nombre de al menos 10 cosas?", ejemplo: "Ve un perro y dice «perro»; ve la leche y dice «leche»." },
  { n: 14, dominio: '2.4', pregunta: "¿Dice el nombre de al menos 50 cosas, acciones o personas?", ejemplo: "Comidas, animales, ropa, «come», «salta», «abuela»…" },
  { n: 15, dominio: '2.4', pregunta: "Cuando aprende una palabra nueva de una forma, ¿la usa de la otra sin que se la enseñen?", ejemplo: "Le dicen «Esto es un koala» y, al preguntarle después «¿Qué es esto?», dice «koala»." },
  { n: 9, dominio: '2.5', pregunta: "¿Completa canciones o frases conocidas?", ejemplo: "«Cumpleaños…» → «¡feliz!»; «Uno, dos…» → «tres»." },
  { n: 10, dominio: '2.5', pregunta: "¿Responde a preguntas sobre él mismo?", ejemplo: "«¿Cómo te llamas?», «¿Cuántos años tienes?»." },
  // Bloque 3
  { n: 43, dominio: '3.1', pregunta: "Si se le enseña que una cosa va con otra, ¿la relaciona también al revés sin que se lo enseñen?", ejemplo: "Aprende a poner una tarjeta con dibujo de estrella junto a una con un círculo y, sin enseñárselo, pone el círculo con la estrella. Las familias casi nunca lo saben: use «Comprobar ahora».", item: 'EV-VM-1', entrenar: true },
  { n: 47, dominio: '3.1', pregunta: "Si aprende que dos cosas van con una tercera, ¿las relaciona entre sí sin que se lo enseñen?", ejemplo: "Aprende que el dibujo de la vaca va con la palabra escrita «vaca» y con el sonido «muu», y después une la palabra con el sonido." },
  { n: 19, dominio: '3.1', pregunta: "Si se le dice que algo nuevo es como otra cosa que conoce, ¿reacciona igual sin haberlo vivido?", ejemplo: "«Este bote tiene lo mismo que el de las galletas» y quiere abrirlo; «El ZUM pica como una abeja» y no lo toca." },
  { n: 21, dominio: '3.2', pregunta: "¿Entiende «lo contrario»?", ejemplo: "«¿Qué es lo contrario de frío?» → «caliente»; «Si no está lleno, ¿cómo está?» → «vacío»." },
  { n: 22, dominio: '3.2', pregunta: "¿Usa lo contrario con cosas que no ha visto?", ejemplo: "«La poción PIM hace crecer y la TOK hace lo contrario. ¿Qué hace la TOK?» → «encoger».", item: 'EV-3.2-3' },
  { n: 23, dominio: '3.3', pregunta: "¿Entiende «más… que» y «menos… que»?", ejemplo: "«¿Qué torre es más alta?»; «¿Quién tiene menos caramelos?».", item: 'EV-3.3-3' },
  { n: 24, dominio: '3.3', pregunta: "¿Deduce comparaciones que no ha visto?", ejemplo: "«Ana es más alta que Luis, y Luis más alto que Pepe. ¿Quién es el más bajo?» → «Pepe».", item: 'EV-3.3-4' },
  { n: 20, dominio: '3.4', pregunta: "¿Entiende y usa «igual» y «diferente», también con cosas que solo se le cuentan?", ejemplo: "«¿Estos dos son iguales o diferentes?» con dos cosas parecidas; «El TOK es diferente del PIM. ¿Son iguales?».", item: 'EV-3.1-2' },
  { n: 25, dominio: '3.5', pregunta: "¿Entiende «delante, detrás, encima, debajo, al lado»?", ejemplo: "«Pon el coche debajo de la mesa»; «¿Qué hay encima de la cama?»." },
  { n: 26, dominio: '3.5', pregunta: "¿Deduce posiciones que no ha visto?", ejemplo: "«La pelota está delante de la caja y la caja delante del cubo. ¿Qué está más atrás?» → «el cubo»." },
  { n: 27, dominio: '3.6', pregunta: "¿Entiende «antes» y «después»?", ejemplo: "«Primero nos lavamos las manos y después comemos. ¿Qué hacemos antes?».", item: 'EV-3.5-1' },
  { n: 28, dominio: '3.6', pregunta: "¿Deduce el orden de sucesos que no ha visto?", ejemplo: "«Desayuno antes de ir al cole y voy al cole antes de comer. ¿Qué hago primero?» → «desayunar»." },
  { n: 29, dominio: '3.7', pregunta: "¿Sabe a qué grupo pertenece cada cosa?", ejemplo: "«¿Qué es un perro?» → «un animal»; separa la ropa de la comida.", item: 'EV-3.6-2' },
  { n: 30, dominio: '3.7', pregunta: "¿Aplica a algo nuevo lo que sabe de su grupo, sin pasarlo a todo el grupo?", ejemplo: "«El BRIL es una fruta. ¿Se puede comer?» → «sí»; «Toby es un perro blanco. ¿Todos los perros son blancos?» → «no».", item: 'EV-3.6-4' },
  { n: 31, dominio: '3.8', pregunta: "¿Entiende «si… entonces» y «porque»?", ejemplo: "«Si llueve, cogemos el paraguas»; «¿Por qué está mojado el suelo?» → «porque ha llovido»." },
  { n: 32, dominio: '3.8', pregunta: "¿Sigue una regla nueva y la cambia si cambia la regla?", ejemplo: "«Si te doy la tarjeta roja, aplaudes; si es azul, saltas», y luego al revés." },
  { n: 33, dominio: '3.9', pregunta: "¿Usa bien «yo» y «tú», «mío» y «tuyo»?", ejemplo: "Dice «dame tu lápiz» (el del otro) y no «dame mi lápiz»." },
  { n: 36, dominio: '3.10', pregunta: "¿Entiende analogías y comparaciones figuradas?", ejemplo: "«Pájaro es a volar como pez es a…» → «nadar»; «Es una tortuga» quiere decir que va muy despacio.", item: 'EV-4.2-2' },
  // Bloque 4
  { n: 45, dominio: '4.1', pregunta: "¿Lee sílabas o palabras sencillas y sabe qué dicen?", ejemplo: "Lee «pa», «ma»; lee «pan» y señala el pan." },
  { n: 18, dominio: '4.2', pregunta: "¿Relaciona el número escrito, su nombre y la cantidad?", ejemplo: "Ve el «5», dice «cinco» y coge cinco caramelos." },
  { n: 46, dominio: '4.2', pregunta: "¿Suma o resta cantidades pequeñas, o lee la hora?", ejemplo: "«Dos y uno, tres»; «son las tres en punto»." },
  { n: 16, dominio: '4.3', pregunta: "¿Responde a «¿para qué sirve…?» y a cómo son las cosas?", ejemplo: "«¿Para qué sirve una cuchara?» → «para comer»; «¿Cómo es el hielo?» → «frío»." },
  { n: 17, dominio: '4.3', pregunta: "¿Responde a «¿quién?», «¿dónde?» y «¿cuándo?» sobre cosas que no están delante?", ejemplo: "«¿Quién te ha traído al cole?», «¿Dónde duermes?», «¿Cuándo te bañas?»." },
  // Bloque 5
  { n: 34, dominio: '5.1', pregunta: "¿Entiende cómo se siente otro por lo que le pasa?", ejemplo: "«A Luis se le rompe su juguete. ¿Cómo se siente?» → «triste»." },
  { n: 35, dominio: '5.1', pregunta: "¿Entiende que otro puede ver, saber o creer algo distinto que él?", ejemplo: "«Mamá no ha visto que hemos movido las llaves. ¿Dónde las buscará?» → donde estaban antes." },
  { n: 37, dominio: '5.2', pregunta: "¿Entiende expresiones hechas o refranes sencillos?", ejemplo: "«Estar en las nubes», «Es pan comido», «Más vale tarde que nunca».", item: 'EV-4.2-4' },
  { n: 38, dominio: '5.2', pregunta: "¿Entiende peticiones indirectas y bromas?", ejemplo: "«¿Puedes pasarme la sal?» y la pasa (no contesta «sí»); «¡Qué buen día!» cuando llueve a cántaros.", item: 'EV-4.3-5' },
  { n: 39, dominio: '5.2', pregunta: "¿Adapta cómo habla según con quién habla?", ejemplo: "Habla distinto a su hermano pequeño que a la profesora." },
  { n: 40, dominio: '5.3', pregunta: "¿Distingue seguir una norma porque se la dicen de seguirla porque funciona?", ejemplo: "«Me pongo el abrigo porque hace frío», no solo «porque lo dice mamá».", item: 'EV-4.4-2' },
  { n: 41, dominio: '5.3', pregunta: "¿Se da instrucciones a sí mismo para calmarse o hacer algo difícil?", ejemplo: "«Espero, después me toca»; respira cuando algo le sale mal." },
  { n: 42, dominio: '5.3', pregunta: "¿Distingue lo que piensa de lo que pasa de verdad?", ejemplo: "«Pienso que me van a reñir, pero no lo sé seguro».", item: 'EV-4.4-4' },
]

// Bloque del dominio (en la base de datos, la columna «nivel»)
export const nivelDe = (dominio: string) => Number(dominio.split('.')[0])
