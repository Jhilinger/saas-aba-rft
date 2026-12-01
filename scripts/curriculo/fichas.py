# Fichas de los estímulos conocidos (borrador para revisión).
# {x} = el estímulo («la manzana», «el FEM»); {o|a} = terminación según su género.
# si: (pregunta, 'c' característica | 'f' función) → «Sí» para el conocido
# no: preguntas → «No»
import json, sys
F = []
def ficha(tipo, concepto, nombre, si, no, contrario=None):
    F.append(dict(tipo=tipo, concepto=concepto, nombre=nombre, si=si, no=no, contrario=contrario))

T='objetos'
ficha(T,'alimentos/manzana','la manzana',
 [('¿Se come {x}?','f'),('¿Es roj{o|a} {x}?','c'),('¿Es dulce {x}?','c'),('¿Tiene piel {x}?','c'),('¿Se puede morder {x}?','f'),('¿Se guarda en el frutero {x}?','f')],
 ['¿Se bebe {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Se pone en los pies {x}?'])
ficha(T,'alimentos/platano','el plátano',
 [('¿Se come {x}?','f'),('¿Es amarill{o|a} {x}?','c'),('¿Es larg{o|a} {x}?','c'),('¿Hay que pelar {x}?','f'),('¿Es blandit{o|a} por dentro {x}?','c'),('¿Se guarda en el frutero {x}?','f')],
 ['¿Se bebe {x}?','¿Es redond{o|a} {x}?','¿Maúlla {x}?','¿Sirve para cortar {x}?'])
ficha(T,'alimentos/galleta','la galleta',
 [('¿Se come {x}?','f'),('¿Es dulce {x}?','c'),('¿Cruje al morder {x}?','c'),('¿Se puede mojar en la leche {x}?','f'),('¿Es redond{o|a} {x}?','c'),('¿Se come en la merienda {x}?','f')],
 ['¿Se bebe {x}?','¿Tiene ruedas {x}?','¿Sirve para dormir {x}?','¿Nada en el agua {x}?'])
ficha(T,'alimentos/pan','el pan',
 [('¿Se come {x}?','f'),('¿Se compra en la panadería {x}?','f'),('¿Se hacen bocadillos con {x}?','f'),('¿Tiene corteza {x}?','c'),('¿Se puede cortar en rebanadas {x}?','f'),('¿Está hech{o|a} con harina {x}?','c')],
 ['¿Se bebe {x}?','¿Es frí{o|a} como el hielo {x}?','¿Vuela {x}?','¿Sirve para peinarse {x}?'])
ficha(T,'alimentos/leche','la leche',
 [('¿Se bebe {x}?','f'),('¿Es blanc{o|a} {x}?','c'),('¿Se guarda en la nevera {x}?','f'),('¿Se echa en el vaso {x}?','f'),('¿Se toma en el desayuno {x}?','f'),('¿Viene de la vaca {x}?','c')],
 ['¿Se muerde {x}?','¿Es dur{o|a} {x}?','¿Tiene patas {x}?','¿Sirve para escribir {x}?'])
ficha(T,'alimentos/helado','el helado',
 [('¿Se come {x}?','f'),('¿Está frí{o|a} {x}?','c'),('¿Es dulce {x}?','c'),('¿Se derrite al sol {x}?','c'),('¿Se guarda en el congelador {x}?','f'),('¿Se chupa {x}?','f')],
 ['¿Quema {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?','¿Tiene ruedas {x}?'])
ficha(T,'animales-de-granja/perro','el perro',
 [('¿Ladra {x}?','f'),('¿Tiene cuatro patas {x}?','c'),('¿Mueve la cola {x}?','f'),('¿Se le saca a pasear {x}?','f'),('¿Tiene pelo {x}?','c'),('¿Come pienso {x}?','f')],
 ['¿Vuela {x}?','¿Se come {x}?','¿Maúlla {x}?','¿Sirve para escribir {x}?'])
ficha(T,'animales-de-granja/gato','el gato',
 [('¿Maúlla {x}?','f'),('¿Tiene bigotes {x}?','c'),('¿Tiene cuatro patas {x}?','c'),('¿Caza ratones {x}?','f'),('¿Ronronea {x}?','f'),('¿Tiene pelo {x}?','c')],
 ['¿Ladra {x}?','¿Vuela {x}?','¿Se come {x}?','¿Tiene ruedas {x}?'])
ficha(T,'animales-de-granja/vaca','la vaca',
 [('¿Muge {x}?','f'),('¿Da leche {x}?','f'),('¿Vive en la granja {x}?','c'),('¿Come hierba {x}?','f'),('¿Tiene cuernos {x}?','c'),('¿Es grande {x}?','c')],
 ['¿Vuela {x}?','¿Cabe en la mano {x}?','¿Ladra {x}?','¿Vive en el mar {x}?'])
ficha(T,'animales-de-granja/pez','el pez',
 [('¿Nada {x}?','f'),('¿Vive en el agua {x}?','c'),('¿Tiene aletas {x}?','c'),('¿Tiene escamas {x}?','c'),('¿Se puede tener en una pecera {x}?','f'),('¿Se muere fuera del agua {x}?','c')],
 ['¿Tiene patas {x}?','¿Ladra {x}?','¿Vuela {x}?','¿Tiene pelo {x}?'])
ficha(T,'animales-de-granja/pato','el pato',
 [('¿Hace cuac {x}?','f'),('¿Tiene plumas {x}?','c'),('¿Tiene pico {x}?','c'),('¿Nada en el estanque {x}?','f'),('¿Pone huevos {x}?','f'),('¿Tiene dos patas {x}?','c')],
 ['¿Ladra {x}?','¿Tiene pelo {x}?','¿Se pone en los pies {x}?','¿Tiene cuatro patas {x}?'])
ficha(T,'animales-de-granja/caballo','el caballo',
 [('¿Relincha {x}?','f'),('¿Se puede montar {x}?','f'),('¿Galopa {x}?','f'),('¿Tiene crin {x}?','c'),('¿Come hierba {x}?','f'),('¿Tiene cuatro patas {x}?','c')],
 ['¿Vuela {x}?','¿Cabe en la mano {x}?','¿Maúlla {x}?','¿Vive en el agua {x}?'])
ficha(T,'objetos/pelota','la pelota',
 [('¿Es redond{o|a} {x}?','c'),('¿Bota {x}?','f'),('¿Se juega con {x}?','f'),('¿Se puede lanzar {x}?','f'),('¿Rueda {x}?','f'),('¿Se puede dar una patada a {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?','¿Se bebe {x}?'])
ficha(T,'vehiculos/coche','el coche',
 [('¿Tiene ruedas {x}?','c'),('¿Sirve para viajar {x}?','f'),('¿Va por la carretera {x}?','f'),('¿Tiene volante {x}?','c'),('¿Hace brum brum {x}?','f'),('¿Necesita gasolina {x}?','f')],
 ['¿Se come {x}?','¿Vuela {x}?','¿Ladra {x}?','¿Cabe en un bolsillo {x}?'])
ficha(T,'muebles/cama','la cama',
 [('¿Sirve para dormir {x}?','f'),('¿Tiene almohada {x}?','c'),('¿Está en el dormitorio {x}?','c'),('¿Es blandit{o|a} {x}?','c'),('¿Se tapa con una manta {x}?','f'),('¿Te acuestas en {x}?','f')],
 ['¿Se come {x}?','¿Tiene ruedas {x}?','¿Vuela {x}?','¿Se bebe {x}?'])
ficha(T,'muebles/silla','la silla',
 [('¿Sirve para sentarse {x}?','f'),('¿Tiene cuatro patas {x}?','c'),('¿Tiene respaldo {x}?','c'),('¿Se pone junto a la mesa {x}?','f'),('¿Se puede mover {x}?','f'),('¿Está en la clase {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Vuela {x}?','¿Sirve para dormir {x}?'])
ficha(T,'utensilios-de-cocina/vaso','el vaso',
 [('¿Sirve para beber {x}?','f'),('¿Se llena de agua {x}?','f'),('¿Se puede romper {x}?','c'),('¿Se pone en la mesa {x}?','f'),('¿Se lava después de usarlo {x}?','f'),('¿Es transparente {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para cortar {x}?','¿Tiene ruedas {x}?'])
ficha(T,'utensilios-de-cocina/cuchara','la cuchara',
 [('¿Sirve para comer sopa {x}?','f'),('¿Se coge con la mano {x}?','f'),('¿Se mete en la boca {x}?','f'),('¿Se pone en la mesa {x}?','f'),('¿Tiene mango {x}?','c'),('¿Es de metal {x}?','c')],
 ['¿Se come {x}?','¿Sirve para cortar {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?'])
ficha(T,'prendas-de-vestir/zapatos','el zapato',
 [('¿Se pone en el pie {x}?','f'),('¿Tiene cordones {x}?','c'),('¿Sirve para andar {x}?','f'),('¿Se quita para dormir {x}?','f'),('¿Tiene suela {x}?','c'),('¿Se guarda en el zapatero {x}?','f')],
 ['¿Se come {x}?','¿Se pone en la cabeza {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?'])
ficha(T,'material-escolar/lapiz','el lápiz',
 [('¿Sirve para escribir {x}?','f'),('¿Tiene punta {x}?','c'),('¿Se borra con la goma {x}?','f'),('¿Se guarda en el estuche {x}?','f'),('¿Se le saca punta {x}?','f'),('¿Es larg{o|a} y fin{o|a} {x}?','c')],
 ['¿Se come {x}?','¿Bota {x}?','¿Ladra {x}?','¿Sirve para dormir {x}?'])
ficha(T,'material-escolar/tijeras','las tijeras',
 [('¿{Sirve/Sirven} para cortar {x}?','f'),('¿{Tiene/Tienen} dos agujeros para los dedos {x}?','c'),('¿{Se usa/Se usan} con cuidado {x}?','f'),('¿{Corta/Cortan} papel {x}?','f'),('¿{Se abre y se cierra/Se abren y se cierran} {x}?','f'),('¿{Es/Son} de metal {x}?','c')],
 ['¿{Se come/Se comen} {x}?','¿{Sirve/Sirven} para escribir {x}?','¿{Ladra/Ladran} {x}?','¿{Bota/Botan} {x}?'])
ficha(T,'material-escolar/libro','el libro',
 [('¿Se lee {x}?','f'),('¿Tiene hojas {x}?','c'),('¿Tiene dibujos y letras {x}?','c'),('¿Se abre y se cierra {x}?','f'),('¿Se guarda en la estantería {x}?','f'),('¿Se pasan las páginas {x}?','f')],
 ['¿Se come {x}?','¿Se bebe {x}?','¿Ladra {x}?','¿Tiene ruedas {x}?'])
ficha(T,'objetos/llave','la llave',
 [('¿Sirve para abrir la puerta {x}?','f'),('¿Es pequeñ{o|a} {x}?','c'),('¿Es de metal {x}?','c'),('¿Se mete en la cerradura {x}?','f'),('¿Se gira {x}?','f'),('¿Se guarda en el llavero {x}?','f')],
 ['¿Se come {x}?','¿Bota {x}?','¿Sirve para dormir {x}?','¿Ladra {x}?'])
ficha(T,'objetos/paraguas','el paraguas',
 [('¿Sirve para no mojarse {x}?','f'),('¿Se usa cuando llueve {x}?','f'),('¿Se abre y se cierra {x}?','f'),('¿Tiene mango {x}?','c'),('¿Se lleva en la mano {x}?','f'),('¿Se moja por fuera {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Se pone en los pies {x}?'])
ficha(T,'objetos/cepillo-de-dientes','el cepillo de dientes',
 [('¿Sirve para lavarse los dientes {x}?','f'),('¿Se usa con pasta de dientes {x}?','f'),('¿Tiene cerdas {x}?','c'),('¿Se usa después de comer {x}?','f'),('¿Está en el baño {x}?','c'),('¿Se mete en la boca {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Bota {x}?','¿Sirve para cortar {x}?'])
ficha(T,'objetos/toalla','la toalla',
 [('¿Sirve para secarse {x}?','f'),('¿Se usa después de la ducha {x}?','f'),('¿Es suave {x}?','c'),('¿Se moja al usarla {x}?','c'),('¿Está en el baño {x}?','c'),('¿Se cuelga {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para escribir {x}?','¿Tiene ruedas {x}?'])
ficha(T,'objetos/reloj','el reloj',
 [('¿Sirve para saber la hora {x}?','f'),('¿Tiene agujas o números {x}?','c'),('¿Hace tic tac {x}?','f'),('¿Se pone en la muñeca {x}?','f'),('¿Es redond{o|a} {x}?','c'),('¿Funciona con pila {x}?','c')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Sirve para cortar {x}?','¿Se bebe {x}?'])
ficha(T,'universo/sol','el sol',
 [('¿Da calor {x}?','f'),('¿Da luz {x}?','f'),('¿Está en el cielo {x}?','c'),('¿Es amarill{o|a} {x}?','c'),('¿Sale por la mañana {x}?','f'),('¿Hace que el helado se derrita {x}?','f')],
 ['¿Se come {x}?','¿Se coge con la mano {x}?','¿Ladra {x}?','¿Sale de noche {x}?'])

T='apetitivas'
ficha(T,'alimentos/chocolate','el chocolate',
 [('¿Se come {x}?','f'),('¿Es dulce {x}?','c'),('¿Está muy ric{o|a} {x}?','c'),('¿Es marrón {x}?','c'),('¿Se derrite con el calor {x}?','c'),('¿Te gustaría tener {x}?','f')],
 ['¿Ladra {x}?','¿Pica como el limón {x}?','¿Sirve para escribir {x}?','¿Hace daño {x}?'])
ficha(T,'objetos/pompas-de-jabon','las pompas de jabón',
 [('¿{Se sopla/Se soplan} {x}?','f'),('¿{Vuela/Vuelan} {x}?','f'),('¿{Explota/Explotan} al tocar{lo/la/los/las} {x}?','c'),('¿{Es/Son} redond{o|a}{s} {x}?','c'),('¿{Es/Son} divertid{o|a}{s} {x}?','c'),('¿Te gustaría jugar con {x}?','f')],
 ['¿{Se come/Se comen} {x}?','¿{Hace/Hacen} daño {x}?','¿{Ladra/Ladran} {x}?','¿{Pesa/Pesan} mucho {x}?'])
ficha(T,'objetos/globo','el globo',
 [('¿Se hincha {x}?','f'),('¿Vuela si se suelta {x}?','f'),('¿Puede explotar {x}?','c'),('¿Se ata con una cuerda {x}?','f'),('¿Se da en los cumpleaños {x}?','f'),('¿Te gustaría tener {x}?','f')],
 ['¿Se come {x}?','¿Ladra {x}?','¿Hace daño {x}?','¿Es dur{o|a} como una piedra {x}?'])
ficha(T,'objetos/peluche','el peluche',
 [('¿Es suave {x}?','c'),('¿Se abraza {x}?','f'),('¿Se lleva a la cama {x}?','f'),('¿Se juega con {x}?','f'),('¿Es blandit{o|a} {x}?','c'),('¿Te gustaría tener {x}?','f')],
 ['¿Se come {x}?','¿Hace daño {x}?','¿Pincha {x}?','¿Está vivo de verdad {x}?'])

T='evitacion'
ficha(T,'peligros/fuego','el fuego',
 [('¿Quema {x}?','f'),('¿Hace daño si se toca {x}?','f'),('¿Da calor {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Echa humo {x}?','c')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Es frí{o|a} {x}?','¿Se juega con {x}?'])
ficha(T,'peligros/abeja','la abeja',
 [('¿Pica {x}?','f'),('¿Vuela {x}?','f'),('¿Hace bzzz {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Hace miel {x}?','f'),('¿Es peligros{o|a} si se toca {x}?','c')],
 ['¿Se puede coger con la mano {x}?','¿Se come {x}?','¿Ladra {x}?','¿Se abraza {x}?'])
ficha(T,'peligros/cuchillo','el cuchillo',
 [('¿Corta {x}?','f'),('¿Hace daño si se toca el filo {x}?','f'),('¿Lo usan los mayores {x}?','f'),('¿Hay que tener cuidado con {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Tiene filo {x}?','c')],
 ['¿Se juega con {x}?','¿Se come {x}?','¿Es blandit{o|a} {x}?','¿Se abraza {x}?'])
ficha(T,'peligros/enchufe','el enchufe',
 [('¿Da calambre {x}?','f'),('¿Tiene electricidad {x}?','c'),('¿Hace daño si se mete el dedo {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c'),('¿Está en la pared {x}?','c')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Se juega con {x}?','¿Es suave {x}?'])
ficha(T,'peligros/plancha-caliente','la plancha caliente',
 [('¿Quema {x}?','f'),('¿Está caliente {x}?','c'),('¿Hace daño si se toca {x}?','f'),('¿La usan los mayores {x}?','f'),('¿Hay que alejarse de {x}?','f'),('¿Es peligros{o|a} {x}?','c')],
 ['¿Se puede tocar {x}?','¿Se come {x}?','¿Se juega con {x}?','¿Está frí{o|a} {x}?'])

T='emociones'
ficha(T,'emociones/contento','la cara contenta',
 [('¿Sonríe {x}?','c'),('¿Está content{o|a} {x}?','c'),('¿Le ha pasado algo bueno a {x}?','f'),('¿Quiere jugar {x}?','f'),('¿Se ríe {x}?','c'),('¿Está a gusto {x}?','c')],
 ['¿Llora {x}?','¿Está enfadad{o|a} {x}?','¿Necesita consuelo {x}?','¿Tiene miedo {x}?'], contrario='emociones/triste')
ficha(T,'emociones/triste','la cara triste',
 [('¿Está triste {x}?','c'),('¿Puede llorar {x}?','c'),('¿Le ha pasado algo malo a {x}?','f'),('¿Necesita un abrazo {x}?','f'),('¿Tiene la boca hacia abajo {x}?','c'),('¿Necesita consuelo {x}?','f')],
 ['¿Sonríe {x}?','¿Está content{o|a} {x}?','¿Se ríe {x}?','¿Está enfadad{o|a} {x}?'], contrario='emociones/contento')
ficha(T,'emociones/enfadado','la cara enfadada',
 [('¿Está enfadad{o|a} {x}?','c'),('¿Frunce el ceño {x}?','c'),('¿Puede gritar {x}?','c'),('¿Algo le ha molestado a {x}?','f'),('¿Necesita calmarse {x}?','f'),('¿Tiene la cara seria {x}?','c')],
 ['¿Sonríe {x}?','¿Está content{o|a} {x}?','¿Tiene sueño {x}?','¿Se ríe {x}?'])
ficha(T,'emociones/asustado','la cara asustada',
 [('¿Tiene miedo {x}?','c'),('¿Tiene los ojos muy abiertos {x}?','c'),('¿Quiere escapar {x}?','f'),('¿Algo le ha asustado a {x}?','f'),('¿Necesita que le protejan {x}?','f'),('¿Está nervios{o|a} {x}?','c')],
 ['¿Sonríe {x}?','¿Está tranquil{o|a} {x}?','¿Se ríe {x}?','¿Está enfadad{o|a} {x}?'])

T='senales'
ficha(T,'senales/semaforo-en-rojo','el semáforo en rojo',
 [('¿Hay que parar con {x}?','f'),('¿Hay que esperar con {x}?','f'),('¿Es roj{o|a} {x}?','c'),('¿Está en la calle {x}?','c'),('¿Los coches paran con {x}?','f'),('¿Hay que mirarlo antes de cruzar {x}?','f')],
 ['¿Se puede cruzar con {x}?','¿Se come {x}?','¿Es verde {x}?','¿Hay que correr con {x}?'], contrario='senales/semaforo-en-verde')
ficha(T,'senales/semaforo-en-verde','el semáforo en verde',
 [('¿Se puede cruzar con {x}?','f'),('¿Es verde {x}?','c'),('¿Hay que andar con {x}?','f'),('¿Está en la calle {x}?','c'),('¿Los peatones pasan con {x}?','f'),('¿Hay que mirarlo antes de cruzar {x}?','f')],
 ['¿Hay que parar con {x}?','¿Se come {x}?','¿Es roj{o|a} {x}?','¿Hay que esperar con {x}?'], contrario='senales/semaforo-en-rojo')
ficha(T,'senales/gesto-de-ven','el gesto de «ven»',
 [('¿Te dice que vayas {x}?','f'),('¿Hay que acercarse con {x}?','f'),('¿Se hace con la mano {x}?','c'),('¿Te llama {x}?','f'),('¿Mueve los dedos hacia sí {x}?','c'),('¿Lo hace alguien que te quiere cerca {x}?','f')],
 ['¿Te dice que te vayas lejos {x}?','¿Te dice que te calles {x}?','¿Se come {x}?','¿Hay que sentarse con {x}?'])
ficha(T,'senales/gesto-de-silencio','el gesto de «silencio»',
 [('¿Te dice que te calles {x}?','f'),('¿Hay que hablar bajito con {x}?','f'),('¿Se hace con el dedo en los labios {x}?','c'),('¿Se usa en la biblioteca {x}?','f'),('¿Se hace cuando alguien duerme {x}?','f'),('¿Pide no hacer ruido {x}?','f')],
 ['¿Te dice que grites {x}?','¿Te dice que vengas {x}?','¿Se come {x}?','¿Te dice que cantes {x}?'])

json.dump(F, open(sys.argv[1],'w'), ensure_ascii=False, indent=1)
print(len(F), {t: sum(f['tipo']==t for f in F) for t in ['objetos','apetitivas','evitacion','emociones','senales']})
