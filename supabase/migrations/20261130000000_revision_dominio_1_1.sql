-- Revisión del dominio 1.1 (Atención Conjunta y Control de Estímulo):
-- ayudas en el orden del selector de la app (de menos a más intrusiva), criterio
-- en el objetivo de «Contacto visual», ensayo fallido = «No lo hace» con
-- cronómetro, «alumno» en vez de «niño», escalones de turnos en «Esperar turno»
-- y sin ayuda textual en el nivel 1.
begin;

-- Párrafo común de conjuntos de estímulos (sin cambios)
create temporary table _conjuntos(t text) on commit drop;
insert into _conjuntos values ($t$Conjuntos de estímulos: los estímulos de este programa son un ejemplo. Cree en el PEI del alumno tantos conjuntos como considere oportuno, incluido un conjunto de generalización con estímulos nuevos, y registre su primer bloque en línea base (sin ayudas ni refuerzo diferencial): si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el conjunto ya dominado.$t$);

-- 1. Contacto visual
update programas_base p set
  objetivo = 'El alumno mira a la cara del terapeuta cuando oye su nombre o la instrucción "Mírame" y mantiene la mirada el tiempo del escalón que se trabaja (hasta 3 segundos), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: acercar el reforzador a la altura de los ojos del terapeuta
- Visual: usar una señal o tarjeta que indique "mirar"
- Verbal parcial: dar una pista verbal reducida ("Mira...")
- Verbal total: repetir la instrucción completa "Mírame"
- Modelado: el terapeuta dirige su propia mirada de forma exagerada hacia el alumno$t$,
  instrucciones_terapeuta = $t$1. Siéntese frente al alumno, a la altura de sus ojos.
2. Diga el nombre del alumno o dé la instrucción "Mírame" en tono claro y natural.
3. Espere 3-5 segundos para observar si el alumno dirige la mirada hacia su rostro.
4. Refuerce en cuanto le mire. Al principio basta una mirada breve; el tiempo que se exige lo marca el escalón.
5. Registre como correcto el ensayo si mantiene la mirada el tiempo del escalón que se está trabajando.
6. Cuando domine un escalón, pase al siguiente, con más tiempo.
7. Evite forzar físicamente la mirada (nunca sostenga el mentón o la cabeza del alumno).
8. Varíe el contexto (transiciones, juego, tareas estructuradas) para promover generalización.

$t$ || (select t from _conjuntos) || $t$

Escalones de tiempo: cree en el PEI del alumno un conjunto por escalón, con el tiempo en el nombre, y las formas de pedir la mirada o los contextos como estímulos (por ejemplo «Mirar 1 s», «Mirar 2 s», «Mirar 3 s», con estímulos como «Su nombre», «Mírame», «Durante el juego»). Al tomar datos, la pantalla le ofrece un cronómetro con el tiempo del conjunto. Cuando domine un escalón, pase al siguiente.$t$
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null and p.nombre = 'Contacto visual';

-- 2. Seguir visualmente (solo el orden de las ayudas)
update programas_base p set
  ayudas_posibles = $t$- Gestual: señalar o mirar hacia el recipiente correcto
- Visual: reducir la velocidad de rotación o marcar levemente el recipiente correcto
- Verbal parcial: dar una pista verbal breve ("Aquí...")
- Verbal total: repetir la instrucción completa indicando dónde está el estímulo
- Modelado: el terapeuta realiza la búsqueda primero, mostrando cómo levantar el recipiente correcto
- Física parcial: guiar suavemente la mano del alumno hacia el recipiente correcto$t$
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null and p.nombre = 'Seguir visualmente';

-- 3. Permanecer sentado
update programas_base p set
  objetivo = 'El alumno permanece sentado en la silla, sin levantarse, el tiempo del escalón que se trabaja, ante la instrucción "Siéntate" o de forma espontánea durante una actividad, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: señalar la silla con la mano
- Visual: usar una tarjeta o pictograma que represente "sentado"
- Verbal parcial: dar una pista verbal breve ("Sentado...")
- Verbal total: repetir la instrucción completa "Siéntate" o "Quédate sentado"
- Modelado: el terapeuta se sienta primero para mostrar la conducta esperada
- Física parcial: guiar suavemente al alumno de vuelta a la silla tomando su mano o brazo
- Física total: acompañar físicamente al alumno hasta la silla y ayudarlo a sentarse$t$,
  instrucciones_terapeuta = $t$1. Acompañe al alumno hasta la silla y dé la instrucción "Siéntate".
2. Ponga en marcha el cronómetro en cuanto el alumno quede sentado.
3. Mantenga una actividad de interés disponible durante el intervalo para facilitar la permanencia.
4. Observe si el alumno permanece sentado sin levantarse hasta que se cumpla el tiempo del escalón.
5. Refuerce de forma intermitente durante el intervalo (no solo al final) para mantener la conducta.
6. Si se levanta antes de tiempo, registre el ensayo como «No lo hace». Llévelo de vuelta a la silla con calma, sin reacciones negativas, y empiece un ensayo nuevo.
7. Cuando domine un escalón, pase al siguiente, con más tiempo.
8. Varíe el tipo de actividad y el contexto (mesa de trabajo, círculo, comida) para promover generalización.

$t$ || (select t from _conjuntos) || $t$

Escalones de tiempo: cree en el PEI del alumno un conjunto por escalón, con el tiempo en el nombre, y las actividades como estímulos (por ejemplo «Sentado 30 s», «Sentado 1 min», «Sentado 3 min»). Empiece por un tiempo que el alumno ya consiga casi siempre. Al tomar datos, la pantalla le ofrece un cronómetro con el tiempo del conjunto: marque «Lo hace» si permanece sentado hasta que se cumpla. Cuando domine un escalón, pase al siguiente.$t$
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null and p.nombre = 'Permanecer sentado';

-- 4. Esperar sin tocar
update programas_base p set
  objetivo = 'El alumno espera sin tocar un objeto o alimento colocado frente a él, tras la instrucción "Espera", el tiempo del escalón que se trabaja (hasta 10 segundos), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: mantener la mano extendida frente al objeto como barrera visual
- Visual: usar una tarjeta o señal que represente "esperar"
- Verbal parcial: dar una pista verbal breve ("Espera...")
- Verbal total: repetir la instrucción completa "Espera" varias veces durante el intervalo
- Modelado: el terapeuta demuestra la conducta de esperar con sus propias manos antes de dar la instrucción
- Física parcial: guiar suavemente las manos del alumno hacia su regazo o hacia abajo$t$,
  instrucciones_terapeuta = $t$1. Coloque el objeto o alimento frente al alumno, a una distancia accesible.
2. Dé la instrucción "Espera" con gesto claro (mano extendida o palma hacia el objeto).
3. Ponga en marcha el cronómetro en el momento de la instrucción.
4. Observe si el alumno mantiene las manos alejadas del objeto hasta que se cumpla el tiempo del escalón.
5. Cuando se cumpla, dígale "¡Ya!" y déjele coger el objeto: ese es el refuerzo.
6. Si lo toca antes de tiempo, registre el ensayo como «No lo hace», retire el objeto un momento y empiece un ensayo nuevo.
7. Cuando domine un escalón, pase al siguiente, con más tiempo.
8. Varíe el tipo de objeto y el contexto (mesa, suelo, actividades de juego) para promover generalización.

$t$ || (select t from _conjuntos) || $t$

Escalones de tiempo: cree en el PEI del alumno un conjunto por escalón, con el tiempo en el nombre, y los objetos o alimentos como estímulos (por ejemplo «Esperar 3 s», «Esperar 5 s», «Esperar 10 s»). Empiece por un tiempo que el alumno ya consiga casi siempre. Al tomar datos, la pantalla le ofrece un cronómetro con el tiempo del conjunto: marque «Lo hace» si espera sin tocar hasta que se cumpla. Cuando domine un escalón, pase al siguiente.$t$
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null and p.nombre = 'Esperar sin tocar';

-- 5. Esperar turno
update programas_base p set
  objetivo = 'El alumno espera su turno sin interrumpir ni intentar participar fuera de orden, durante los turnos de otra persona que marca el escalón que se trabaja (hasta 3 turnos seguidos), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: señalar a la persona que tiene el turno actual
- Visual: usar una tarjeta o señal que represente "espera" o "tu turno"
- Verbal parcial: dar una pista verbal breve ("Espera...")
- Verbal total: repetir la instrucción completa "Espera tu turno"
- Modelado: el terapeuta o un compañero modela cómo esperar el turno de forma adecuada
- Física parcial: guiar suavemente las manos del alumno hacia su regazo mientras espera$t$,
  instrucciones_terapeuta = $t$1. Explique la dinámica de la actividad y establezca claramente el orden de los turnos.
2. Indique verbalmente de quién es el turno actual ("Es el turno de [nombre]", "Ahora espera").
3. Observe si el alumno permanece sin interrumpir ni intentar tomar el objeto o el turno mientras espera.
4. Refuerce cuando el alumno espere de forma adecuada, también durante el turno de otra persona.
5. Cuando llegue el turno del alumno, indíquelo claramente ("Ahora es tu turno") y permita su participación.
6. Si interrumpe o participa fuera de orden, registre el ensayo como «No lo hace» y redirija con calma repitiendo la instrucción de espera.
7. Cuando domine un escalón, pase al siguiente, con más turnos que esperar.
8. Varíe el tipo de actividad y los participantes para promover generalización.

$t$ || (select t from _conjuntos) || $t$

Escalones de turnos: cree en el PEI del alumno un conjunto por escalón, con el número de turnos en el nombre, y las actividades como estímulos (por ejemplo «Esperar 1 turno», «Esperar 2 turnos», «Esperar 3 turnos», con estímulos como «Lanzar la pelota», «Juego de mesa», «Construir una torre»). Empiece por un número que el alumno ya consiga casi siempre. Cada ensayo es una ronda: marque «Lo hace» si espera todos los turnos del escalón sin interrumpir. Cuando domine un escalón, pase al siguiente.$t$,
  direccion_objetivo = 'aumentar',
  materiales = $t$- Juego o actividad que requiera turnos (juego de mesa, lanzar una pelota, completar una tarea por turnos)
- Al menos un compañero o terapeuta adicional para simular la dinámica de turnos
- Reforzadores identificados en evaluación de preferencias
- Tarjeta o señal visual que indique "tu turno" / "espera" (opcional)$t$
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null and p.nombre = 'Esperar turno';

commit;
