-- Revisión del dominio 1.2: ayudas de menos a más intrusiva, sin textual ni
-- «Signo» (pasa a modelado), criterio y dirección en los objetivos, «Seleccionar
-- de un Conjunto» retirado (duplicaba «Elegir entre varios estímulos»), escalones
-- en «Aceptar un No» y en «Tolerar Situaciones Necesarias», y conjuntos en los
-- programas que no tenían.
begin;

create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 1 and d.numero = 2;

-- Retirar «Seleccionar de un Conjunto»
insert into evaluacion_item_programas (item_id, programa_base_id)
select ip.item_id, (select id from _p where nombre = 'Elegir entre varios estímulos')
from evaluacion_item_programas ip where ip.programa_base_id = (select id from _p where nombre = 'Seleccionar de un Conjunto')
on conflict do nothing;
delete from evaluacion_item_programas where programa_base_id = (select id from _p where nombre = 'Seleccionar de un Conjunto');
delete from requisitos_programa where requisito_id = (select id from _p where nombre = 'Seleccionar de un Conjunto');
update programas_base set activo = false, orden = null where id = (select id from _p where nombre = 'Seleccionar de un Conjunto');
update programas_base set orden = orden - 1 where id in (select id from _p) and activo and orden > 3;

-- Dirección: todos son conductas a aumentar
update programas_base set direccion_objetivo = 'aumentar' where id in (select id from _p) and activo;

create temporary table _c(t text) on commit drop;
insert into _c values ($t$Conjuntos de estímulos: los estímulos de este programa son un ejemplo. Cree en el PEI del alumno tantos conjuntos como considere oportuno, incluido un conjunto de generalización con estímulos nuevos, y registre su primer bloque en línea base (sin ayudas ni refuerzo diferencial): si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el conjunto ya dominado.$t$);

-- 1. Hacer Pedidos Utilizando Palabras
update programas_base set
  objetivo = 'El alumno emite una palabra para pedir un objeto, alimento o actividad que desea, en presencia del estímulo motivador, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: señalar el objeto mientras se espera la respuesta
- Visual: mostrar una imagen o tarjeta del objeto deseado
- Verbal parcial: dar el sonido inicial o la primera sílaba de la palabra
- Verbal total: modelar la palabra completa para que el alumno la repita
- Modelado: otra persona pide delante del alumno un objeto distinto, como ejemplo$t$,
  instrucciones_terapeuta = $t$1. Identifique un momento de alta motivación (privación momentánea del reforzador o interés espontáneo del alumno hacia un objeto).
2. Coloque el objeto o alimento a la vista del alumno, pero fuera de su alcance.
3. Espere a que el alumno muestre interés (mirada, alcance, acercamiento) antes de dar cualquier ayuda.
4. Si el alumno no emite la palabra de forma espontánea, dé el modelo directo de la palabra ("Galleta"), sin "Di…" ni preguntas como "¿Qué quieres?", para que la respuesta quede bajo control del objeto deseado y no de la pregunta.
5. Entregue inmediatamente el objeto o alimento en cuanto el alumno emita la palabra (o una aproximación aceptada según su nivel).
6. Evite anticipar el pedido: deje que sea el alumno quien inicie la solicitud.
7. Aumente gradualmente el criterio de la respuesta (de aproximaciones a la palabra completa) a medida que el alumno tenga éxito de forma consistente.
8. Alterne los estímulos motivadores utilizados entre ensayos para ampliar el repertorio de peticiones.
9. Varíe el contexto y las personas presentes para promover generalización.

$t$ || (select t from _c)
where id = (select id from _p where nombre = 'Hacer Pedidos Utilizando Palabras');

-- 2. Elegir entre varios estímulos
update programas_base set
  ayudas_posibles = $t$- Gestual: señalar los estímulos alternadamente para resaltar las opciones disponibles
- Visual: acercar los estímulos al alumno o reducir temporalmente el número de opciones para facilitar la observación
- Verbal parcial: dar una pista verbal breve ("Elige...")
- Verbal total: repetir la instrucción completa "Elige uno" o "¿Cuál quieres?"
- Modelado: el terapeuta demuestra la acción de elegir tomando un objeto de ejemplo (no relacionado con las opciones reales)
- Física parcial: guiar suavemente la mano del alumno hacia el conjunto de estímulos para facilitar el alcance$t$,
  instrucciones_terapeuta = $t$1. Coloque los estímulos frente al alumno, distribuidos de forma equidistante y accesible.
2. Capte la atención del alumno hacia el conjunto completo de estímulos.
3. Dé una instrucción neutra que no dirija hacia ninguna opción (ej. "Elige" o "¿Cuál quieres?").
4. Espere 3-5 segundos para que el alumno se acerque, señale o tome uno de los estímulos.
5. Entregue inmediatamente el estímulo elegido, permitiendo su uso o consumo como consecuencia natural.
6. No corrija ni redirija la elección, ya que cualquier selección es válida al tratarse de una preferencia personal.
7. Alterne la posición de los estímulos de forma aleatoria entre ensayos para evitar respuestas por posición.
8. Registre solo si el alumno elige o no alguno de los estímulos. Lo que elige más a menudo se anota en «Preferencias» del alumno.
9. Cuando domine un escalón, pase al siguiente, con más opciones.
10. Varíe los estímulos y el contexto para ampliar el repertorio de elección.

$t$ || (select t from _c) || $t$

Escalones de opciones: el programa ya trae un conjunto por escalón: «2 opciones», «3 opciones» y «4 opciones». En cada uno, los estímulos son los tipos de opciones que se presentan juntas («Comida», «Juguetes», «Actividades»). Marque «Lo hace» si elige alguna, sea cual sea; si no elige, ayúdele a tomar una. Cuando domine un escalón, pase al siguiente.$t$
where id = (select id from _p where nombre = 'Elegir entre varios estímulos');

-- 4. Solicitar Objetos Necesarios
update programas_base set
  objetivo = 'El alumno pide con una palabra el objeto que le falta para completar una actividad que desea, sin que se le pregunte, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: señalar el objeto mientras se espera la respuesta
- Visual: mostrar una imagen o tarjeta del objeto deseado
- Verbal parcial: dar el sonido inicial o la primera sílaba de la palabra
- Verbal total: modelar la palabra completa para que el alumno la repita
- Modelado: otra persona pide delante del alumno un objeto distinto, como ejemplo$t$,
  instrucciones_terapeuta = replace(replace(instrucciones_terapeuta,
    'omitiendo intencionalmente un elemento indispensable' || chr(10), 'omitiendo intencionalmente un elemento indispensable.' || chr(10)),
    'permita que sea él quien inicie la solicitud', 'deje que sea el alumno quien inicie la solicitud')
where id = (select id from _p where nombre = 'Solicitar Objetos Necesarios');

-- 5. Solicitar Ayuda
update programas_base set
  objetivo = objetivo || ' En el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: extender la mano con la palma hacia arriba, ofreciéndose a recibir el objeto
- Visual: mostrar una tarjeta o pictograma de "Ayuda"
- Verbal parcial: dar el sonido inicial o la primera sílaba ("A…")
- Verbal total: modelar la palabra completa ("Ayuda") para que el alumno la repita
- Modelado: un segundo adulto, situado detrás o al lado del alumno, pide ayuda al terapeuta con la misma tarea (ayuda de dos personas). En alumnos que se comunican por signos, modelar el signo de "ayuda"$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Conjuntos: el programa ya trae el conjunto «Pedir ayuda», con situaciones de bloqueo como estímulos («Bote con tapa apretada», «Juguete a pilas apagado», «Preferido en un sitio alto»). Los ensayos de contraste del paso 8 no se registran en el bloque.$t$
where id = (select id from _p where nombre = 'Solicitar Ayuda');

-- 6. Evitar Situaciones
update programas_base set
  objetivo = objetivo || ' En el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: modelar el gesto de rechazo (negar con la cabeza o mostrar la palma de la mano en señal de "para")
- Visual: mostrar una tarjeta o pictograma de "No quiero" o "Para"
- Verbal parcial: dar el sonido inicial o la primera sílaba ("No…")
- Verbal total: modelar la expresión completa ("No quiero") para que el alumno la repita
- Modelado: un segundo adulto, situado detrás o al lado del alumno, rechaza el mismo estímulo con la expresión objetivo (ayuda de dos personas). En alumnos que se comunican por signos, modelar el signo de "no" o "parar"$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Conjuntos: el programa ya trae el conjunto «Decir que no quiere», con situaciones poco preferidas como estímulos («Alimento que no le gusta», «Juego que no le interesa», «Sonido molesto»). Cámbielas por las de este alumno.$t$
where id = (select id from _p where nombre = 'Evitar Situaciones');

-- 7. Pedir Permiso
update programas_base set
  objetivo = objetivo || ' En el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: mostrar la palma de la mano en señal de "espera" y señalar al adulto al que debe pedir permiso
- Visual: mostrar una tarjeta o pictograma de "¿Puedo?"
- Verbal parcial: dar el inicio de la petición ("¿Pue…?")
- Verbal total: modelar la petición completa ("¿Puedo coger ___?") para que el alumno la repita
- Modelado: un segundo adulto, situado detrás o al lado del alumno, pide permiso al terapeuta para el mismo objeto (ayuda de dos personas). En alumnos que se comunican por signos, modelar el signo de "poder" o "permiso"$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Conjuntos: el programa ya trae el conjunto «Pedir permiso», con situaciones como estímulos («Juguete de otra persona», «Material del terapeuta», «Salir del espacio»). Los ensayos de contraste del paso 9 no se registran en el bloque.$t$
where id = (select id from _p where nombre = 'Pedir Permiso');

-- 8. Aceptar un No o un Ahora No
update programas_base set
  objetivo = objetivo || ' En el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Gestual: señalar la alternativa disponible
- Visual: temporizador o tarjeta "primero… luego…" para los aplazamientos
- Verbal total: modelar la respuesta de aceptación ("Vale", "Luego")
- Modelado: un segundo adulto acepta un "no" delante del alumno$t$,
  instrucciones_terapeuta = replace(instrucciones_terapeuta,
    '6. Aumente gradualmente la dificultad: de reforzadores moderados a reforzadores muy preferidos, de esperas cortas (5 s) a más largas, y de denegaciones con alternativa a denegaciones sin alternativa.',
    '6. Aumente la dificultad por escalones (ver abajo): de reforzadores moderados a muy preferidos, de denegaciones con alternativa a esperas y, al final, a denegaciones sin alternativa.')
  || $t$

Escalones: el programa ya trae un conjunto por escalón: «Con alternativa: poco preferido», «Con alternativa: muy preferido», «Ahora no: esperar» y «No, sin alternativa». En cada uno, los estímulos son lo que el alumno pide («Juguete», «Comida», «Pantalla»). Marque «Lo hace» si acepta sin conducta problema. Cuando domine un escalón, pase al siguiente.$t$
where id = (select id from _p where nombre = 'Aceptar un No o un Ahora No');

-- 9. Tolerar Situaciones Necesarias
update programas_base set
  objetivo = objetivo || ' En el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.',
  ayudas_posibles = $t$- Visual: tarjeta "primero… luego…" o temporizador
- Verbal total: modelar la expresión de malestar aceptable ("No me gusta")
- Modelado: el terapeuta o un hermano pasa primero por la situación
- Física parcial: solo para guiar la postura, nunca para inmovilizar al alumno$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae un conjunto por paso de la jerarquía: «Paso 1: ver y tocar», «Paso 2: acercarlo al cuerpo» y «Paso 3: hacerlo». En cada uno, los estímulos son las situaciones («Cortar las uñas», «Cepillar los dientes», «Cortar el pelo»). Cambie las situaciones y, si hace falta, añada pasos intermedios en el PEI del alumno. Marque «Lo hace» si tolera el paso sin conducta de escape.$t$
where id = (select id from _p where nombre = 'Tolerar Situaciones Necesarias');

-- Conjuntos nuevos
create temporary table _e(programa text, conjunto text, orden int, estimulos text[]) on commit drop;
insert into _e values
  ('Elegir entre varios estímulos', '2 opciones', 1, array['Comida', 'Juguetes', 'Actividades']),
  ('Elegir entre varios estímulos', '3 opciones', 2, array['Comida', 'Juguetes', 'Actividades']),
  ('Elegir entre varios estímulos', '4 opciones', 3, array['Comida', 'Juguetes', 'Actividades']),
  ('Solicitar Ayuda', 'Pedir ayuda', 1, array['Bote con tapa apretada', 'Juguete a pilas apagado', 'Preferido en un sitio alto']),
  ('Evitar Situaciones', 'Decir que no quiere', 1, array['Alimento que no le gusta', 'Juego que no le interesa', 'Sonido molesto']),
  ('Pedir Permiso', 'Pedir permiso', 1, array['Juguete de otra persona', 'Material del terapeuta', 'Salir del espacio']),
  ('Aceptar un No o un Ahora No', 'Con alternativa: poco preferido', 1, array['Juguete', 'Comida', 'Pantalla']),
  ('Aceptar un No o un Ahora No', 'Con alternativa: muy preferido', 2, array['Juguete', 'Comida', 'Pantalla']),
  ('Aceptar un No o un Ahora No', 'Ahora no: esperar', 3, array['Juguete', 'Comida', 'Pantalla']),
  ('Aceptar un No o un Ahora No', 'No, sin alternativa', 4, array['Juguete', 'Comida', 'Pantalla']),
  ('Tolerar Situaciones Necesarias', 'Paso 1: ver y tocar', 1, array['Cortar las uñas', 'Cepillar los dientes', 'Cortar el pelo']),
  ('Tolerar Situaciones Necesarias', 'Paso 2: acercarlo al cuerpo', 2, array['Cortar las uñas', 'Cepillar los dientes', 'Cortar el pelo']),
  ('Tolerar Situaciones Necesarias', 'Paso 3: hacerlo', 3, array['Cortar las uñas', 'Cepillar los dientes', 'Cortar el pelo']);

create temporary table _sin on commit drop as
select pr.id, pr.nombre from _p pr where not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = pr.id);

with nuevos as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden)
  select s.id, e.conjunto, e.orden from _e e join _sin s on s.nombre = e.programa
  returning id, programa_base_id, nombre
)
insert into estimulos_base (conjunto_id, nombre, orden)
select n.id, x.nombre, x.orden
from nuevos n join _sin s on s.id = n.programa_base_id
join _e e on e.programa = s.nombre and e.conjunto = n.nombre
cross join lateral unnest(e.estimulos) with ordinality as x(nombre, orden);

commit;

-- El criterio, unido a la frase del objetivo
update programas_base p set objetivo = regexp_replace(p.objetivo, '\. En el 90% de las oportunidades', ', en el 90% de las oportunidades')
from dominios_curriculo d where d.id = p.dominio_id and d.nivel = 1 and d.numero = 2 and p.clinica_id is null;

-- Punto final del paso 1 y objetivo de «Elegir» con escalones
update programas_base set instrucciones_terapeuta = regexp_replace(regexp_replace(instrucciones_terapeuta, 'indispensable(\r?\n)', 'indispensable.\1'), 'permita que sea él quien', 'deje que sea el alumno quien') where clinica_id is null and nombre = 'Solicitar Objetos Necesarios'; update programas_base set objetivo = replace(objetivo, 'uno de 3 o más estímulos presentados', 'uno de los estímulos presentados (2, 3 o 4, según el escalón)') where clinica_id is null and nombre = 'Elegir entre varios estímulos';
