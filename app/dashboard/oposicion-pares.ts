// Pares de contrarios de «Derivar Relaciones de Oposición» (decidido con el usuario el
// 2026-12-10). Cada polo es una imagen del banco (los conocidos, A) con sus preguntas de
// transformación: «¿Cuál…?» para elegir entre símbolos. Tres por polo: una para el test de
// vínculo, otra para el de redes (nunca preguntada antes sobre B) y una de reserva.
// La pregunta de un polo es falsa para el polo contrario (que sale como confusor).
//
// «clave»: dimensión de la fase de la clave (mismo objeto en los dos polos): enseñar o
// generalizar. Las que no la llevan son solo para vínculo y redes.
// «familia»: dimensiones cuyas preguntas se parecen (peligro, quietud…): en un grupo no
// coinciden dos de la misma familia, para que cada pregunta apunte a un solo símbolo.
// La familia es de cada par: un mismo par (dimensión) nunca coincide consigo mismo.

export type Polo = { concepto: string; nombre: string; preguntas: string[] }
export type ParOposicion = { dimension: string; clave?: 'ensenar' | 'generalizar'; familia?: string; a: Polo; b: Polo }

const p = (concepto: string, nombre: string, ...preguntas: string[]): Polo => ({ concepto: concepto.includes('/') ? concepto : `oposicion/${concepto}`, nombre, preguntas })

// Preguntas comunes a todos los objetos de un polo
const DIA = ['¿En cuál vas al cole?', '¿En cuál hay sol?', '¿En cuál juegas en el parque?']
const NOCHE = ['¿En cuál te vas a dormir?', '¿En cuál se ve la luna?', '¿En cuál se encienden las farolas?']
const DESPIERTO = ['¿Con cuál puedes jugar?', '¿A cuál le puedes hablar?', '¿Cuál te está mirando?']
const DORMIDO = ['¿Con cuál hay que hacer silencio?', '¿A cuál no hay que despertar?', '¿Cuál está descansando?']
const RAPIDO = ['¿Cuál gana la carrera?', '¿Cuál llega antes?', '¿Cuál es difícil de atrapar?']
const LENTO = ['¿Cuál tarda mucho en llegar?', '¿Cuál pierde la carrera?', '¿Cuál puedes atrapar fácilmente?']
const BLANDO = ['¿Sobre cuál apoyas la cabeza?', '¿Cuál puedes apretar con la mano?', '¿Cuál no hace daño si te cae encima?']
const DURO = ['¿Con cuál te puedes hacer daño?', '¿Cuál no se puede apretar?', '¿Con cuál puedes construir?']
const SANO = ['¿Cuál puede ir al cole?', '¿Cuál quiere jugar?', '¿Cuál puede salir al parque?']
const ENFERMO = ['¿Cuál tiene que ir al médico?', '¿Cuál tiene que quedarse en la cama?', '¿A cuál hay que cuidar?']

export const PARES_OPOSICION: ParOposicion[] = [
  // abierto / cerrado
  { dimension: 'abierto/cerrado', clave: 'ensenar', a: p('caja-abierta', 'caja abierta', '¿En cuál puedes meter un juguete?', '¿Cuál hay que cerrar para llevarla?', '¿En cuál ves lo que hay dentro?'), b: p('caja-cerrada', 'caja cerrada', '¿Cuál hay que abrir para meter algo?', '¿En cuál no ves lo que hay dentro?', '¿Cuál puedes llevar sin que se caiga nada?') },
  { dimension: 'abierto/cerrado', clave: 'ensenar', a: p('puerta-abierta', 'puerta abierta', '¿Por cuál puedes pasar?', '¿Cuál hay que cerrar para que no entre frío?', '¿Por cuál se ve la otra habitación?'), b: p('puerta-cerrada', 'puerta cerrada', '¿Cuál hay que abrir para pasar?', '¿Por cuál no puedes pasar?', '¿Detrás de cuál no ves nada?') },
  { dimension: 'abierto/cerrado', clave: 'ensenar', a: p('libro-abierto', 'libro abierto', '¿Cuál puedes leer ahora?', '¿Cuál hay que cerrar para guardarlo?', '¿En cuál ves los dibujos?'), b: p('libro-cerrado', 'libro cerrado', '¿Cuál hay que abrir para leerlo?', '¿Cuál puedes guardar en la estantería?', '¿En cuál no ves los dibujos?') },
  { dimension: 'abierto/cerrado', clave: 'ensenar', a: p('paraguas-abierto', 'paraguas abierto', '¿Cuál te tapa de la lluvia?', '¿Cuál hay que cerrar para entrar en casa?', '¿Cuál ocupa mucho sitio?'), b: p('paraguas-cerrado', 'paraguas cerrado', '¿Cuál hay que abrir cuando llueve?', '¿Cuál no te tapa de la lluvia?', '¿Cuál ocupa poco sitio?') },
  // lleno / vacío
  { dimension: 'lleno/vacío', clave: 'ensenar', familia: 'peso', a: p('vaso-lleno', 'vaso lleno', '¿De cuál puedes beber?', '¿Cuál se puede derramar?', '¿Cuál pesa más?'), b: p('vaso-vacio', 'vaso vacío', '¿Cuál hay que llenar para beber?', '¿Cuál no se puede derramar?', '¿En cuál cabe zumo?') },
  { dimension: 'lleno/vacío', clave: 'ensenar', familia: 'peso', a: p('cesta-llena', 'cesta llena', '¿De cuál puedes coger una manzana?', '¿Cuál pesa mucho?', '¿En cuál no cabe nada más?'), b: p('cesta-vacia', 'cesta vacía', '¿Cuál hay que llenar?', '¿En cuál caben las manzanas?', '¿Cuál pesa poco?') },
  { dimension: 'lleno/vacío', clave: 'ensenar', familia: 'peso', a: p('bote-lleno', 'bote lleno', '¿De cuál puedes coger un lápiz?', '¿En cuál no cabe ningún lápiz más?', '¿Cuál tiene todos los lápices?'), b: p('bote-vacio', 'bote vacío', '¿Dónde puedes guardar los lápices?', '¿De cuál no puedes coger nada?', '¿Cuál hay que llenar?') },
  { dimension: 'lleno/vacío', clave: 'ensenar', familia: 'peso', a: p('bol-lleno', 'bol lleno', '¿De cuál puedes desayunar?', '¿Cuál se puede derramar?', '¿Cuál está sin empezar?'), b: p('bol-vacio', 'bol vacío', '¿Cuál hay que llenar para desayunar?', '¿Cuál ya está terminado?', '¿Cuál puedes llevar al fregadero?') },
  // encendido / apagado
  { dimension: 'encendido/apagado', clave: 'ensenar', familia: 'luz', a: p('lampara-encendida', 'lámpara encendida', '¿Cuál da luz?', '¿Cuál hay que apagar para dormir?', '¿Con cuál puedes leer de noche?'), b: p('lampara-apagada', 'lámpara apagada', '¿Cuál hay que encender para ver?', '¿Con cuál puedes dormir?', '¿Con cuál está oscuro?') },
  { dimension: 'encendido/apagado', clave: 'ensenar', familia: 'luz', a: p('linterna-encendida', 'linterna encendida', '¿Con cuál ves en la oscuridad?', '¿Cuál gasta pilas?', '¿Cuál alumbra el camino?'), b: p('linterna-apagada', 'linterna apagada', '¿Cuál hay que encender en la oscuridad?', '¿Con cuál no ves nada de noche?', '¿Cuál no gasta pilas?') },
  { dimension: 'encendido/apagado', clave: 'ensenar', familia: 'luz', a: p('television-encendida', 'televisión encendida', '¿En cuál puedes ver dibujos?', '¿Cuál hace ruido?', '¿Cuál hay que apagar para dormir?'), b: p('television-apagada', 'televisión apagada', '¿Cuál hay que encender para ver dibujos?', '¿Cuál no hace ruido?', '¿Cuál no gasta luz?') },
  { dimension: 'encendido/apagado', clave: 'ensenar', familia: 'luz', a: p('bombilla-encendida', 'bombilla encendida', '¿Cuál da luz?', '¿Cuál ilumina la habitación?', '¿Cuál hay que apagar al salir?'), b: p('bombilla-apagada', 'bombilla apagada', '¿Cuál hay que encender?', '¿Con cuál está oscuro?', '¿Cuál no ilumina nada?') },
  // mojado / seco
  { dimension: 'mojado/seco', clave: 'generalizar', familia: 'ropa', a: p('toalla-mojada', 'toalla mojada', '¿Cuál hay que tender?', '¿Cuál te moja si la tocas?', '¿Cuál gotea?'), b: p('toalla-seca', 'toalla seca', '¿Con cuál te secas después del baño?', '¿Cuál puedes guardar en el armario?', '¿Cuál no gotea?') },
  { dimension: 'mojado/seco', clave: 'generalizar', familia: 'ropa', a: p('camiseta-mojada', 'camiseta mojada', '¿Cuál hay que tender?', '¿Cuál te moja si te la pones?', '¿Cuál gotea?'), b: p('camiseta-seca', 'camiseta seca', '¿Cuál te puedes poner ya?', '¿Cuál puedes guardar en el cajón?', '¿Cuál no gotea?') },
  { dimension: 'mojado/seco', clave: 'generalizar', familia: 'ropa', a: p('perro-mojado', 'perro mojado', '¿A cuál hay que secar con la toalla?', '¿Cuál te moja si lo abrazas?', '¿Cuál deja charcos?'), b: p('perro-seco', 'perro seco', '¿A cuál puedes abrazar sin mojarte?', '¿Cuál puede subir al sofá?', '¿Cuál no deja charcos?') },
  // limpio / sucio
  { dimension: 'limpio/sucio', clave: 'generalizar', familia: 'ropa', a: p('plato-limpio', 'plato limpio', '¿En cuál puedes comer?', '¿Cuál puedes guardar en el armario?', '¿Cuál ya está fregado?'), b: p('plato-sucio', 'plato sucio', '¿Cuál hay que fregar?', '¿Cuál va al fregadero?', '¿En cuál no puedes comer todavía?') },
  { dimension: 'limpio/sucio', clave: 'generalizar', familia: 'ropa', a: p('zapatilla-limpia', 'zapatilla limpia', '¿Con cuál puedes entrar en casa?', '¿Cuál puedes llevar a una fiesta?', '¿Cuál ya está lavada?'), b: p('zapatilla-sucia', 'zapatilla sucia', '¿Cuál hay que lavar?', '¿Con cuál manchas el suelo?', '¿Cuál hay que dejar en la puerta?') },
  { dimension: 'limpio/sucio', clave: 'generalizar', familia: 'ropa', a: p('camiseta-limpia', 'camiseta limpia', '¿Cuál te pones para ir al cole?', '¿Cuál puedes guardar en el cajón?', '¿Cuál huele bien?'), b: p('camiseta-sucia', 'camiseta sucia', '¿Cuál va a la lavadora?', '¿Cuál huele mal?', '¿Cuál no te puedes poner?') },
  // caliente / frío
  { dimension: 'caliente/frío', clave: 'generalizar', familia: 'peligro', a: p('taza-caliente', 'taza caliente', '¿Cuál quema?', '¿Cuál hay que soplar?', '¿Cuál te calienta las manos?'), b: p('taza-fria', 'taza fría', '¿De cuál puedes beber ya?', '¿Cuál te refresca?', '¿Cuál puedes coger sin quemarte?') },
  { dimension: 'caliente/frío', clave: 'generalizar', familia: 'peligro', a: p('olla-caliente', 'olla caliente', '¿Cuál quema?', '¿Cuál no puedes tocar?', '¿De cuál sale humo?'), b: p('olla-fria', 'olla fría', '¿Cuál puedes tocar sin quemarte?', '¿Cuál hay que poner al fuego?', '¿De cuál no sale humo?') },
  // día / noche
  { dimension: 'día/noche', clave: 'generalizar', familia: 'luz', a: p('ventana-de-dia', 'ventana de día', ...DIA), b: p('ventana-de-noche', 'ventana de noche', ...NOCHE) },
  { dimension: 'día/noche', clave: 'generalizar', familia: 'luz', a: p('calle-de-dia', 'calle de día', ...DIA), b: p('calle-de-noche', 'calle de noche', ...NOCHE) },
  { dimension: 'día/noche', clave: 'generalizar', familia: 'luz', a: p('parque-de-dia', 'parque de día', ...DIA), b: p('parque-de-noche', 'parque de noche', ...NOCHE) },
  { dimension: 'día/noche', clave: 'generalizar', familia: 'luz', a: p('casa-de-dia', 'casa de día', ...DIA), b: p('casa-de-noche', 'casa de noche', ...NOCHE) },
  // despierto / dormido
  { dimension: 'despierto/dormido', familia: 'juego', a: p('bebe-despierto', 'bebé despierto', ...DESPIERTO), b: p('bebe-dormido', 'bebé dormido', ...DORMIDO) },
  { dimension: 'despierto/dormido', familia: 'juego', a: p('nino-despierto', 'niño despierto', ...DESPIERTO), b: p('nino-dormido', 'niño dormido', ...DORMIDO) },
  { dimension: 'despierto/dormido', familia: 'juego', a: p('perro-despierto', 'perro despierto', ...DESPIERTO), b: p('perro-dormido', 'perro dormido', ...DORMIDO) },
  { dimension: 'despierto/dormido', familia: 'juego', a: p('gato-despierto', 'gato despierto', ...DESPIERTO), b: p('gato-dormido', 'gato dormido', ...DORMIDO) },
  // roto / entero
  { dimension: 'roto/entero', familia: 'peligro', a: p('vaso-entero', 'vaso entero', '¿Con cuál puedes beber?', '¿Cuál puedes llenar de agua?', '¿Cuál se puede usar?'), b: p('vaso-roto', 'vaso roto', '¿Con cuál te puedes cortar?', '¿Cuál hay que tirar?', '¿Cuál no se puede usar?') },
  { dimension: 'roto/entero', familia: 'peligro', a: p('plato-entero', 'plato entero', '¿En cuál puedes servir la comida?', '¿Cuál se puede usar sin peligro?', '¿Cuál se puede usar?'), b: p('plato-roto', 'plato roto', '¿Con cuál te puedes cortar?', '¿Cuál hay que tirar?', '¿Cuál no se puede usar?') },
  { dimension: 'roto/entero', familia: 'juego', a: p('coche-de-juguete-entero', 'coche de juguete entero', '¿Con cuál puedes jugar?', '¿Cuál anda bien?', '¿Cuál puedes regalar?'), b: p('coche-de-juguete-roto', 'coche de juguete roto', '¿Cuál hay que arreglar?', '¿Con cuál no puedes jugar?', '¿Cuál no anda?') },
  { dimension: 'roto/entero', a: p('silla-entera', 'silla entera', '¿En cuál te puedes sentar?', '¿Cuál puedes poner en la mesa?', '¿Cuál aguanta tu peso?'), b: p('silla-rota', 'silla rota', '¿Cuál hay que arreglar?', '¿En cuál te caerías si te sientas?', '¿Cuál no aguanta tu peso?') },
  // sano / enfermo
  { dimension: 'sano/enfermo', familia: 'juego', a: p('nino-sano', 'niño sano', ...SANO), b: p('nino-enfermo', 'niño enfermo', ...ENFERMO) },
  { dimension: 'sano/enfermo', familia: 'juego', a: p('nina-sana', 'niña sana', ...SANO), b: p('nina-enferma', 'niña enferma', ...ENFERMO) },
  { dimension: 'sano/enfermo', familia: 'juego', a: p('perro-sano', 'perro sano', '¿Cuál puede salir a correr?', '¿Cuál quiere jugar?', '¿Cuál puede ir al parque?'), b: p('perro-enfermo', 'perro enfermo', '¿Cuál tiene que ir al veterinario?', '¿Cuál tiene que descansar?', '¿A cuál hay que cuidar?') },
  // rápido / lento (dos objetos distintos)
  { dimension: 'rápido/lento', a: p('liebre', 'liebre', ...RAPIDO), b: p('tortuga', 'tortuga', ...LENTO) },
  { dimension: 'rápido/lento', a: p('cohete', 'cohete', ...RAPIDO), b: p('caracol', 'caracol', ...LENTO) },
  { dimension: 'rápido/lento', a: p('guepardo', 'guepardo', ...RAPIDO), b: p('perezoso', 'perezoso', ...LENTO) },
  // blando / duro (dos objetos distintos)
  { dimension: 'blando/duro', familia: 'peligro', a: p('almohada', 'almohada', ...BLANDO), b: p('piedra', 'piedra', ...DURO) },
  { dimension: 'blando/duro', familia: 'peligro', a: p('peluche', 'peluche', ...BLANDO), b: p('ladrillo', 'ladrillo', ...DURO) },
  { dimension: 'blando/duro', familia: 'peligro', a: p('esponja', 'esponja', ...BLANDO), b: p('tronco', 'tronco', ...DURO) },
  // contento / triste y semáforo (ya en el banco)
  { dimension: 'contento/triste', familia: 'juego', a: p('emociones/contento', 'contento', '¿Cuál quiere jugar?', '¿A cuál no hay que consolar?', '¿Cuál se lo está pasando bien?'), b: p('emociones/triste', 'triste', '¿A cuál hay que consolar?', '¿Cuál necesita un abrazo?', '¿Cuál puede estar llorando?') },
  { dimension: 'semáforo', a: p('senales/semaforo-en-rojo', 'semáforo en rojo', '¿Con cuál esperas?', '¿Con cuál no puedes cruzar?', '¿Con cuál se paran los peatones?'), b: p('senales/semaforo-en-verde', 'semáforo en verde', '¿Con cuál cruzas?', '¿Con cuál pueden pasar los peatones?', '¿Con cuál no hay que esperar?') },
]
