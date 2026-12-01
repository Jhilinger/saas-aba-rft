# Fichas de los estímulos conocidos (borrador para revisión).
# {x} = el estímulo («la manzana», «el FEM»); {o|a} = terminación según su género.
# si: (pregunta, 'c' característica que no se ve | 'v' característica que se ve | 'f' función) → «Sí» para el conocido
# Las 'v' solo sirven para comprobar el conocido: en los tests de transformación
# chocarían con lo que se ve del desconocido («¿Es rojo esto?» ante una figura azul)
# no: preguntas → «No»
import json, sys
F = []
def ficha(tipo, concepto, nombre, si, no, contrario=None):
    F.append(dict(tipo=tipo, concepto=concepto, nombre=nombre, si=si, no=no, contrario=contrario))

T='objetos'
ficha(T,'alimentos/manzana','la manzana',
 [('¿Se come {x}?','f'),('¿Es roj{o|a} {x}?','v'),('¿Es dulce {x}?','c'),('¿Tiene piel {x}?','v'),('¿Se puede morder {x}?','f'),('¿Se guarda en el frutero {x}?','f')],
 ['¿Se bebe {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Se pone en los pies {x}?'])
ficha(T,'alimentos/platano','el plátano',
 [('¿Se come {x}?','f'),('¿Es amarill{o|a} {x}?','v'),('¿Es larg{o|a} {x}?','v'),('¿Hay que pelar {x}?','f'),('¿Es blandit{o|a} por dentro {x}?','c'),('¿Se guarda en el frutero {x}?','f')],
 ['¿Se bebe {x}?','¿Es redond{o|a} {x}?','¿Maúlla {x}?','¿Sirve para cortar {x}?'])
ficha(T,'alimentos/galleta','la galleta',
 [('¿Se come {x}?','f'),('¿Es dulce {x}?','c'),('¿Cruje al morder {x}?','c'),('¿Se puede mojar en la leche {x}?','f'),('¿Es redond{o|a} {x}?','v'),('¿Se come en la merienda {x}?','f')],
 ['¿Se bebe {x}?','¿Tiene ruedas {x}?','¿Sirve para dormir {x}?','¿Nada en el agua {x}?'])
ficha(T,'alimentos/pan','el pan',
 [('¿Se come {x}?','f'),('¿Se compra en la panadería {x}?','f'),('¿Se hacen bocadillos con {x}?','f'),('¿Tiene corteza {x}?','v'),('¿Se puede cortar en rebanadas {x}?','f'),('¿Está hech{o|a} con harina {x}?','c')],
 ['¿Se bebe {x}?','¿Es frí{o|a} como el hielo {x}?','¿Vuela {x}?','¿Sirve para peinarse {x}?'])
ficha(T,'alimentos/leche','la leche',
 [('¿Se bebe {x}?','f'),('¿Es blanc{o|a} {x}?','v'),('¿Se guarda en la nevera {x}?','f'),('¿Se echa en el vaso {x}?','f'),('¿Se toma en el desayuno {x}?','f'),('¿Viene de la vaca {x}?','c')],
 ['¿Se muerde {x}?','¿Es dur{o|a} {x}?','¿Tiene patas {x}?','¿Sirve para escribir {x}?'])
ficha(T,'alimentos/helado','el helado',
 [('¿Se come {x}?','f'),('¿Está frí{o|a} {x}?','c'),('¿Es dulce {x}?','c'),('¿Se derrite al sol {x}?','c'),('¿Se guarda en el congelador {x}?','f'),('¿Se chupa {x}?','f')],
 ['¿Quema {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?','¿Tiene ruedas {x}?'])
ficha(T,'animales-de-granja/perro','el perro',
 [('¿Ladra {x}?','f'),('¿Tiene cuatro patas {x}?','v'),('¿Mueve la cola {x}?','f'),('¿Se le saca a pasear {x}?','f'),('¿Tiene pelo {x}?','v'),('¿Come pienso {x}?','f')],
 ['¿Vuela {x}?','¿Se come {x}?','¿Maúlla {x}?','¿Sirve para escribir {x}?'])
ficha(T,'animales-de-granja/gato','el gato',
 [('¿Maúlla {x}?','f'),('¿Tiene bigotes {x}?','v'),('¿Tiene cuatro patas {x}?','v'),('¿Caza ratones {x}?','f'),('¿Ronronea {x}?','f'),('¿Tiene pelo {x}?','v')],
 ['¿Ladra {x}?','¿Vuela {x}?','¿Se come {x}?','¿Tiene ruedas {x}?'])
ficha(T,'animales-de-granja/vaca','la vaca',
 [('¿Muge {x}?','f'),('¿Da leche {x}?','f'),('¿Vive en la granja {x}?','c'),('¿Come hierba {x}?','f'),('¿Tiene cuernos {x}?','v'),('¿Es grande {x}?','v')],
 ['¿Vuela {x}?','¿Cabe en la mano {x}?','¿Ladra {x}?','¿Vive en el mar {x}?'])
ficha(T,'animales-de-granja/pez','el pez',
 [('¿Nada {x}?','f'),('¿Vive en el agua {x}?','c'),('¿Tiene aletas {x}?','v'),('¿Tiene escamas {x}?','v'),('¿Se puede tener en una pecera {x}?','f'),('¿Se muere fuera del agua {x}?','c')],
 ['¿Tiene patas {x}?','¿Ladra {x}?','¿Vuela {x}?','¿Tiene pelo {x}?'])
ficha(T,'animales-de-granja/pato','el pato',
 [('¿Hace cuac {x}?','f'),('¿Tiene plumas {x}?','v'),('¿Tiene pico {x}?','v'),('¿Nada en el estanque {x}?','f'),('¿Pone huevos {x}?','f'),('¿Tiene dos patas {x}?','v')],
 ['¿Ladra {x}?','¿Tiene pelo {x}?','¿Se pone en los pies {x}?','¿Tiene cuatro patas {x}?'])
ficha(T,'animales-de-granja/caballo','el caballo',
 [('¿Relincha {x}?','f'),('¿Se puede montar {x}?','f'),('¿Galopa {x}?','f'),('¿Tiene crin {x}?','v'),('¿Come hierba {x}?','f'),('¿Tiene cuatro patas {x}?','v')],
 ['¿Vuela {x}?','¿Cabe en la mano {x}?','¿Maúlla {x}?','¿Vive en el agua {x}?'])
ficha(T,'objetos/pelota','la pelota',
 [('¿Es redond{o|a} {x}?','v'),('¿Bota {x}?','f'),('¿Se juega con {x}?','f'),('¿Se puede lanzar {x}?','f'),('¿Rueda {x}?','f'),('¿Se puede dar una patada a {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?','¿Se bebe {x}?'])
ficha(T,'vehiculos/coche','el coche',
 [('¿Tiene ruedas {x}?','v'),('¿Sirve para viajar {x}?','f'),('¿Va por la carretera {x}?','f'),('¿Tiene volante {x}?','v'),('¿Hace brum brum {x}?','f'),('¿Necesita gasolina {x}?','f')],
 ['¿Se come {x}?','¿Vuela {x}?','¿Ladra {x}?','¿Cabe en un bolsillo {x}?'])
ficha(T,'muebles/cama','la cama',
 [('¿Sirve para dormir {x}?','f'),('¿Tiene almohada {x}?','v'),('¿Está en el dormitorio {x}?','c'),('¿Es blandit{o|a} {x}?','c'),('¿Se tapa con una manta {x}?','f'),('¿Te acuestas en {x}?','f')],
 ['¿Se come {x}?','¿Tiene ruedas {x}?','¿Vuela {x}?','¿Se bebe {x}?'])
ficha(T,'muebles/silla','la silla',
 [('¿Sirve para sentarse {x}?','f'),('¿Tiene cuatro patas {x}?','v'),('¿Tiene respaldo {x}?','v'),('¿Se pone junto a la mesa {x}?','f'),('¿Se puede mover {x}?','f'),('¿Está en la clase {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Vuela {x}?','¿Sirve para dormir {x}?'])
ficha(T,'utensilios-de-cocina/vaso','el vaso',
 [('¿Sirve para beber {x}?','f'),('¿Se llena de agua {x}?','f'),('¿Se puede romper {x}?','c'),('¿Se pone en la mesa {x}?','f'),('¿Se lava después de usarlo {x}?','f'),('¿Es transparente {x}?','v')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para cortar {x}?','¿Tiene ruedas {x}?'])
ficha(T,'utensilios-de-cocina/cuchara','la cuchara',
 [('¿Sirve para comer sopa {x}?','f'),('¿Se coge con la mano {x}?','f'),('¿Se mete en la boca {x}?','f'),('¿Se pone en la mesa {x}?','f'),('¿Tiene mango {x}?','v'),('¿Es de metal {x}?','v')],
 ['¿Se come {x}?','¿Sirve para cortar {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?'])
ficha(T,'prendas-de-vestir/zapatos','el zapato',
 [('¿Se pone en el pie {x}?','f'),('¿Tiene cordones {x}?','v'),('¿Sirve para andar {x}?','f'),('¿Se quita para dormir {x}?','f'),('¿Tiene suela {x}?','v'),('¿Se guarda en el zapatero {x}?','f')],
 ['¿Se come {x}?','¿Se pone en la cabeza {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?'])
ficha(T,'material-escolar/lapiz','el lápiz',
 [('¿Sirve para escribir {x}?','f'),('¿Tiene punta {x}?','v'),('¿Se borra con la goma {x}?','f'),('¿Se guarda en el estuche {x}?','f'),('¿Se le saca punta {x}?','f'),('¿Es larg{o|a} y fin{o|a} {x}?','v')],
 ['¿Se come {x}?','¿Bota {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?'])
ficha(T,'material-escolar/tijeras','las tijeras',
 [('¿{Sirve/Sirven} para cortar {x}?','f'),('¿{Tiene/Tienen} dos agujeros para los dedos {x}?','v'),('¿{Se usa/Se usan} con cuidado {x}?','f'),('¿{Corta/Cortan} papel {x}?','f'),('¿{Se abre y se cierra/Se abren y se cierran} {x}?','f'),('¿{Es/Son} de metal {x}?','v')],
 ['¿{Se come/Se comen} {x}?','¿{Sirve/Sirven} para escribir {x}?','¿{Ladra/Ladran} {x}?','¿{Bota/Botan} {x}?'])
ficha(T,'material-escolar/libro','el libro',
 [('¿Se lee {x}?','f'),('¿Tiene hojas {x}?','v'),('¿Tiene dibujos y letras {x}?','v'),('¿Se abre y se cierra {x}?','f'),('¿Se guarda en la estantería {x}?','f'),('¿Se pasan las páginas {x}?','f')],
 ['¿Se come {x}?','¿Se bebe {x}?','¿Ladra {x}?','¿Tiene ruedas {x}?'])
ficha(T,'objetos/llave','la llave',
 [('¿Sirve para abrir la puerta {x}?','f'),('¿Es pequeñ{o|a} {x}?','v'),('¿Es de metal {x}?','v'),('¿Se mete en la cerradura {x}?','f'),('¿Se gira {x}?','f'),('¿Se guarda en el llavero {x}?','f')],
 ['¿Se come {x}?','¿Bota {x}?','¿Sirve para dormir {x}?','¿Ladra {x}?'])
ficha(T,'objetos/paraguas','el paraguas',
 [('¿Sirve para no mojarse {x}?','f'),('¿Se usa cuando llueve {x}?','f'),('¿Se abre y se cierra {x}?','f'),('¿Tiene mango {x}?','v'),('¿Se lleva en la mano {x}?','f'),('¿Se moja por fuera {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Se pone en los pies {x}?'])
ficha(T,'objetos/cepillo-de-dientes','el cepillo de dientes',
 [('¿Sirve para lavarse los dientes {x}?','f'),('¿Se usa con pasta de dientes {x}?','f'),('¿Tiene cerdas {x}?','v'),('¿Se usa después de comer {x}?','f'),('¿Está en el baño {x}?','c'),('¿Se mete en la boca {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Bota {x}?','¿Sirve para cortar {x}?'])
ficha(T,'objetos/toalla','la toalla',
 [('¿Sirve para secarse {x}?','f'),('¿Se usa después de la ducha {x}?','f'),('¿Es suave {x}?','c'),('¿Se moja al usarla {x}?','c'),('¿Está en el baño {x}?','c'),('¿Se cuelga {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Tiene ruedas {x}?'])
ficha(T,'objetos/reloj','el reloj',
 [('¿Sirve para saber la hora {x}?','f'),('¿Tiene agujas o números {x}?','v'),('¿Hace tic tac {x}?','f'),('¿Se pone en la muñeca {x}?','f'),('¿Es redond{o|a} {x}?','v'),('¿Funciona con pila {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para cortar {x}?','¿Se bebe {x}?'])
ficha(T,'universo/sol','el sol',
 [('¿Da calor {x}?','f'),('¿Da luz {x}?','f'),('¿Está en el cielo {x}?','c'),('¿Es amarill{o|a} {x}?','v'),('¿Sale por la mañana {x}?','f'),('¿Hace que el helado se derrita {x}?','f')],
 ['¿Se come {x}?','¿Se coge con la mano {x}?','¿Ladra {x}?','¿Sale de noche {x}?'])

T='apetitivas'
ficha(T,'alimentos/chocolate','el chocolate',
 [('¿Se come {x}?','f'),('¿Es dulce {x}?','c'),('¿Está muy ric{o|a} {x}?','c'),('¿Es marrón {x}?','v'),('¿Se derrite con el calor {x}?','c'),('¿Te gustaría tener {x}?','f')],
 ['¿Ladra {x}?','¿Pica como el limón {x}?','¿Sirve para escribir {x}?','¿Hace daño {x}?'])
ficha(T,'objetos/pompas-de-jabon','las pompas de jabón',
 [('¿{Se sopla/Se soplan} {x}?','f'),('¿{Vuela/Vuelan} {x}?','f'),('¿{Explota/Explotan} al tocar{lo/la/los/las} {x}?','c'),('¿{Es/Son} redond{o|a}{s} {x}?','v'),('¿{Es/Son} divertid{o|a}{s} {x}?','c'),('¿Te gustaría jugar con {x}?','f')],
 ['¿{Se come/Se comen} {x}?','¿{Hace/Hacen} daño {x}?','¿{Ladra/Ladran} {x}?','¿{Pesa/Pesan} mucho {x}?'])
ficha(T,'objetos/globo','el globo',
 [('¿Se hincha {x}?','f'),('¿Vuela si se suelta {x}?','f'),('¿Puede explotar {x}?','c'),('¿Se ata con una cuerda {x}?','f'),('¿Se da en los cumpleaños {x}?','f'),('¿Te gustaría tener {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Hace daño {x}?','¿Es dur{o|a} como una piedra {x}?'])
ficha(T,'objetos/peluche','el peluche',
 [('¿Es suave {x}?','c'),('¿Se abraza {x}?','f'),('¿Se lleva a la cama {x}?','f'),('¿Se juega con {x}?','f'),('¿Es blandit{o|a} {x}?','c'),('¿Te gustaría tener {x}?','f')],
 ['¿Se come {x}?','¿Hace daño {x}?','¿Pincha {x}?','¿Está vivo de verdad {x}?'])

T='evitacion'
ficha(T,'peligros/fuego','el fuego',
 [('¿Quema {x}?','f'),('¿Hace daño si se toca {x}?','f'),('¿Da calor {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Echa humo {x}?','v')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Es frí{o|a} {x}?','¿Se juega con {x}?'])
ficha(T,'peligros/abeja','la abeja',
 [('¿Pica {x}?','f'),('¿Vuela {x}?','f'),('¿Hace bzzz {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Hace miel {x}?','f'),('¿Es peligros{o|a} si se toca {x}?','c')],
 ['¿Se puede coger con la mano {x}?','¿Se come {x}?','¿Ladra {x}?','¿Se abraza {x}?'])
ficha(T,'peligros/cuchillo','el cuchillo',
 [('¿Corta {x}?','f'),('¿Hace daño si se toca el filo {x}?','f'),('¿Lo usan los mayores {x}?','f'),('¿Hay que tener cuidado con {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Tiene filo {x}?','v')],
 ['¿Se juega con {x}?','¿Se come {x}?','¿Es blandit{o|a} {x}?','¿Se abraza {x}?'])
ficha(T,'peligros/enchufe','el enchufe',
 [('¿Da calambre {x}?','f'),('¿Tiene electricidad {x}?','c'),('¿Hace daño si se mete el dedo {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Está en la pared {x}?','c')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Se juega con {x}?','¿Es suave {x}?'])
ficha(T,'peligros/plancha-caliente','la plancha caliente',
 [('¿Quema {x}?','f'),('¿Está caliente {x}?','c'),('¿Hace daño si se toca {x}?','f'),('¿La usan los mayores {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Se juega con {x}?','¿Está frí{o|a} {x}?'])

T='emociones'
ficha(T,'emociones/contento','la cara contenta',
 [('¿Sonríe {x}?','v'),('¿Está content{o|a} {x}?','c'),('¿Le ha pasado algo bueno a {x}?','f'),('¿Quiere jugar {x}?','f'),('¿Se ríe {x}?','c'),('¿Está a gusto {x}?','c')],
 ['¿Llora {x}?','¿Está enfadad{o|a} {x}?','¿Necesita consuelo {x}?','¿Tiene miedo {x}?'], contrario='emociones/triste')
ficha(T,'emociones/triste','la cara triste',
 [('¿Está triste {x}?','c'),('¿Puede llorar {x}?','c'),('¿Le ha pasado algo malo a {x}?','f'),('¿Necesita un abrazo {x}?','f'),('¿Tiene la boca hacia abajo {x}?','v'),('¿Necesita consuelo {x}?','f')],
 ['¿Sonríe {x}?','¿Está content{o|a} {x}?','¿Se ríe {x}?','¿Está enfadad{o|a} {x}?'], contrario='emociones/contento')
ficha(T,'emociones/enfadado','la cara enfadada',
 [('¿Está enfadad{o|a} {x}?','c'),('¿Frunce el ceño {x}?','v'),('¿Puede gritar {x}?','c'),('¿Le ha molestado algo a {x}?','f'),('¿Necesita calmarse {x}?','f'),('¿Tiene la cara seria {x}?','v')],
 ['¿Sonríe {x}?','¿Está content{o|a} {x}?','¿Tiene sueño {x}?','¿Se ríe {x}?'])
ficha(T,'emociones/asustado','la cara asustada',
 [('¿Tiene miedo {x}?','c'),('¿Tiene los ojos muy abiertos {x}?','v'),('¿Quiere escapar {x}?','f'),('¿Le ha asustado algo a {x}?','f'),('¿Necesita que le protejan {x}?','f'),('¿Está nervios{o|a} {x}?','c')],
 ['¿Sonríe {x}?','¿Está tranquil{o|a} {x}?','¿Se ríe {x}?','¿Está enfadad{o|a} {x}?'])

T='senales'
ficha(T,'senales/semaforo-en-rojo','el semáforo en rojo',
 [('¿Hay que parar con {x}?','f'),('¿Hay que esperar con {x}?','f'),('¿Es roj{o|a} {x}?','v'),('¿Está en la calle {x}?','c'),('¿Los coches paran con {x}?','f'),('¿Hay que mirarlo antes de cruzar {x}?','f')],
 ['¿Se puede cruzar con {x}?','¿Se come {x}?','¿Es verde {x}?','¿Hay que correr con {x}?'], contrario='senales/semaforo-en-verde')
ficha(T,'senales/semaforo-en-verde','el semáforo en verde',
 [('¿Se puede cruzar con {x}?','f'),('¿Es verde {x}?','v'),('¿Hay que andar con {x}?','f'),('¿Está en la calle {x}?','c'),('¿Los peatones pasan con {x}?','f'),('¿Hay que mirarlo antes de cruzar {x}?','f')],
 ['¿Hay que parar con {x}?','¿Se come {x}?','¿Es roj{o|a} {x}?','¿Hay que esperar con {x}?'], contrario='senales/semaforo-en-rojo')
ficha(T,'senales/gesto-de-ven','el gesto de «ven»',
 [('¿{X} te dice que vayas?','f'),('¿Hay que acercarse con {x}?','f'),('¿Se hace con la mano {x}?','v'),('¿{X} te llama?','f'),('¿Mueve los dedos hacia sí {x}?','v'),('¿{X} lo hace quien te quiere cerca?','f')],
 ['¿{X} te dice que te vayas lejos?','¿{X} te dice que te calles?','¿Se come {x}?','¿Hay que sentarse con {x}?'])
ficha(T,'senales/gesto-de-silencio','el gesto de «silencio»',
 [('¿{X} te dice que te calles?','f'),('¿Hay que hablar bajito con {x}?','f'),('¿Se hace con el dedo en los labios {x}?','v'),('¿Se usa en la biblioteca {x}?','f'),('¿Se hace cuando alguien duerme {x}?','f'),('¿Pide no hacer ruido {x}?','f')],
 ['¿{X} te dice que grites?','¿{X} te dice que vengas?','¿Se come {x}?','¿{X} te dice que cantes?'])


# Ampliación (2026-12-01): al menos 6 «sí» y 6 «no» que no se respondan mirando,
# para repartir en los tests de transformación (2 sobre B, 2 sobre C, 2 de reserva)
EXTRA = {
 'alimentos/manzana': (['¿Se puede hacer zumo con {x}?','¿Se puede llevar al cole para el recreo {x}?'], ['¿Se pone en la cabeza {x}?','¿Hace ruido {x}?']),
 'alimentos/platano': (['¿Lo comen los monos {x}?','¿Se puede llevar al cole para el recreo {x}?'], ['¿Ladra {x}?','¿Sirve para dormir {x}?','¿Se pone en los pies {x}?']),
 'alimentos/galleta': (['¿Se compra en el supermercado {x}?'], ['¿Se pone en la cabeza {x}?','¿Quema {x}?','¿Sirve para escribir {x}?']),
 'alimentos/pan': (['¿Se come con la comida {x}?'], ['¿Ladra {x}?','¿Sirve para escribir {x}?']),
 'alimentos/leche': (['¿Se toma con cereales {x}?'], ['¿Ladra {x}?','¿Sirve para dormir {x}?','¿Se pone en los pies {x}?']),
 'alimentos/helado': ([], ['¿Se pone en los pies {x}?','¿Sirve para escribir {x}?','¿Se bebe {x}?']),
 'animales-de-granja/perro': (['¿Es amigo de las personas {x}?','¿Juega a buscar la pelota {x}?'], ['¿Pone huevos {x}?','¿Sirve para dormir {x}?']),
 'animales-de-granja/gato': (['¿Bebe leche {x}?','¿Duerme mucho {x}?','¿Le gusta el pescado {x}?'], ['¿Pone huevos {x}?','¿Sirve para escribir {x}?','¿Se bebe {x}?']),
 'animales-de-granja/vaca': (['¿Hace muuu {x}?','¿La cuida el granjero {x}?'], ['¿Pone huevos {x}?','¿Sirve para escribir {x}?']),
 'animales-de-granja/pez': (['¿Come comida de pez {x}?','¿Respira bajo el agua {x}?'], ['¿Ladra {x}?','¿Anda {x}?','¿Se pone en los pies {x}?','¿Sirve para dormir {x}?']),
 'animales-de-granja/pato': (['¿Vive en la granja {x}?','¿Le gusta el agua {x}?','¿Come pan {x}?'], ['¿Maúlla {x}?','¿Sirve para escribir {x}?','¿Se bebe {x}?','¿Da leche {x}?']),
 'animales-de-granja/caballo': (['¿Vive en la granja o en el establo {x}?','¿Corre muy rápido {x}?'], ['¿Pone huevos {x}?','¿Sirve para escribir {x}?']),
 'objetos/pelota': (['¿Se usa para jugar al fútbol {x}?'], ['¿Sirve para escribir {x}?','¿Se bebe {x}?']),
 'vehiculos/coche': (['¿Se aparca {x}?','¿Lo conduce una persona mayor {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'muebles/cama': (['¿Se hace por la mañana {x}?'], ['¿Ladra {x}?','¿Sirve para escribir {x}?','¿Se lleva en el bolsillo {x}?']),
 'muebles/silla': (['¿Sirve para comer sentado {x}?','¿Hay muchas en el colegio {x}?'], ['¿Se bebe {x}?','¿Sirve para escribir {x}?']),
 'utensilios-de-cocina/vaso': (['¿Se usa en la comida {x}?'], ['¿Ladra {x}?','¿Sirve para dormir {x}?','¿Se pone en los pies {x}?']),
 'utensilios-de-cocina/cuchara': (['¿Sirve para comer yogur {x}?','¿Se guarda en el cajón de la cocina {x}?'], ['¿Se bebe {x}?','¿Se pone en los pies {x}?']),
 'prendas-de-vestir/zapatos': (['¿Se ata {x}?','¿Se pone después de los calcetines {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'material-escolar/lapiz': (['¿Sirve para dibujar {x}?','¿Se usa en el cole {x}?'], ['¿Se bebe {x}?','¿Se pone en los pies {x}?']),
 'material-escolar/tijeras': (['¿Se usan en el cole {x}?','¿Hay que pedírselas a un mayor {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'material-escolar/libro': (['¿Se lee antes de dormir {x}?','¿Cuenta cuentos {x}?'], ['¿Ladra {x}?','¿Sirve para cortar {x}?','¿Se pone en los pies {x}?']),
 'objetos/llave': (['¿Se puede perder {x}?','¿Sirve para cerrar con llave {x}?'], ['¿Se bebe {x}?','¿Se pone en los pies {x}?']),
 'objetos/paraguas': (['¿Se lleva cuando está nublado {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'objetos/cepillo-de-dientes': (['¿Se usa antes de dormir {x}?'], ['¿Se bebe {x}?','¿Se pone en los pies {x}?']),
 'objetos/toalla': ([], ['¿Se come {x}?','¿Sirve para escribir {x}?','¿Se bebe {x}?']),
 'objetos/reloj': (['¿Te dice cuándo es la hora de comer {x}?','¿Suena como despertador {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'universo/sol': (['¿Calienta el agua de la piscina {x}?'], ['¿Sirve para escribir {x}?','¿Se bebe {x}?','¿Hace frío cuando está {x}?']),
 'alimentos/chocolate': (['¿Se come en la merienda {x}?'], ['¿Se pone en los pies {x}?','¿Sirve para dormir {x}?']),
 'objetos/pompas-de-jabon': (['¿Se hacen con jabón {x}?'], ['¿{Sirve/Sirven} para escribir {x}?','¿{Se bebe/Se beben} {x}?']),
 'objetos/globo': ([], ['¿Sirve para escribir {x}?','¿Se bebe {x}?','¿Pica {x}?']),
 'objetos/peluche': ([], ['¿Ladra de verdad {x}?','¿Se bebe {x}?']),
 'peligros/fuego': (['¿Lo apagan los bomberos {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'peligros/abeja': ([], ['¿Se juega con {x}?','¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'peligros/cuchillo': (['¿Se guarda donde no llegan los niños {x}?'], ['¿Se bebe {x}?','¿Sirve para dormir {x}?','¿Sirve para jugar {x}?']),
 'peligros/enchufe': ([], ['¿Se juega con {x}?','¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'peligros/plancha-caliente': ([], ['¿Se bebe {x}?','¿Sirve para dormir {x}?']),
 'emociones/contento': (['¿Quiere seguir jugando {x}?'], ['¿Quiere irse a llorar {x}?','¿Necesita un abrazo porque está mal {x}?']),
 'emociones/triste': (['¿Quiere estar solo un rato {x}?'], ['¿Quiere celebrar algo {x}?','¿Se lo está pasando bien {x}?','¿Está content{o|a} de verdad {x}?']),
 'emociones/enfadado': (['¿Quiere que le dejen en paz {x}?','¿Puede dar un portazo {x}?'], ['¿Quiere jugar contigo ahora {x}?','¿Está tranquil{o|a} {x}?','¿Está content{o|a} {x}?']),
 'emociones/asustado': (['¿Quiere esconderse {x}?'], ['¿Quiere seguir jugando {x}?','¿Está content{o|a} {x}?','¿Está a gusto {x}?']),
 'senales/semaforo-en-rojo': (['¿{X} te dice que esperes en la acera?'], ['¿{X} te dice que pases?','¿Sirve para dormir {x}?','¿Se bebe {x}?']),
 'senales/semaforo-en-verde': (['¿{X} te dice que puedes pasar?'], ['¿{X} te dice que te quedes quieto?','¿Sirve para dormir {x}?','¿Se bebe {x}?']),
 'senales/gesto-de-ven': (['¿{X} te pide que te acerques?','¿Lo hace mamá cuando te llama {x}?'], ['¿{X} te pide silencio?','¿Se bebe {x}?']),
 'senales/gesto-de-silencio': (['¿{X} te pide que no grites?'], ['¿{X} te pide que corras?','¿Se bebe {x}?']),
}
# Preguntas «no» que se responderían mirando el desconocido: solo para comprobar el conocido
VISIBLE = r"roj|amarill|blanc|marrón|verde|transparente|redond|larg|grande|pequeñ|patas|bigotes|pelo|plumas|pico|aletas|escamas|cuernos|crin|piel|cordones|suela|volante|ruedas|mango|cerdas|hojas|dibujos|agujeros|filo|respaldo|almohada|agujas|punta|corteza|sonríe|boca hacia abajo|ceño|ojos muy abiertos|cara seria|de metal|dedo en los labios|mueve los dedos|echa humo|blandit|suave"
for f in F:
    mas_si, mas_no = EXTRA.get(f['concepto'], ([], []))
    f['si'] = f['si'] + [(q, 'f') for q in mas_si]
    f['no'] = f['no'] + mas_no

json.dump(F, open(sys.argv[1],'w'), ensure_ascii=False, indent=1)
print(len(F), {t: sum(f['tipo']==t for f in F) for t in ['objetos','apetitivas','evitacion','emociones','senales']})
