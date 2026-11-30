-- Revisión del dominio 1.4 (Intraverbales y Rutinas Verbales): criterio y
-- dirección en los objetivos, ayudas de menos a más intrusiva y sin textual,
-- registro de las aproximaciones, escalones en «Continuar conteo», «Responder Sí
-- o No», «Contar Objetos» (con modo tableta: contar en la pantalla) y «Completar
-- Frases y Refranes».
begin;
create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 1 and d.numero = 4 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta,
  '(\r?\n)(\r?\n)Conjuntos de estímulos: los estímulos',
  '\1\2Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.\1\2Conjuntos de estímulos: los estímulos')
where id in (select id from _p) and instrucciones_terapeuta not like '%Aproximaciones: al principio%';

update programas_base set ayudas_posibles = $t$- Gestual: usar un gesto asociado a la canción (si existe coreografía) para dar la pista
- Visual: mostrar una imagen relacionada con la palabra faltante
- Verbal parcial: dar el sonido inicial o la primera sílaba de la palabra faltante
- Verbal total: modelar la palabra o frase completa para que el alumno la repita
- Modelado: repetir el segmento de la canción más despacio antes de la pausa$t$
where id = (select id from _p where nombre = 'Completar Canciones');

update programas_base set ayudas_posibles = $t$- Gestual: señalar una parte relevante (ej. señalar al alumno al preguntar el nombre)
- Visual: mostrar una imagen o tarjeta relacionada con el dato solicitado
- Verbal parcial: dar el sonido inicial o la primera sílaba de la respuesta
- Verbal total: modelar la respuesta completa para que el alumno la repita
- Modelado: el terapeuta responde primero a la misma pregunta como ejemplo$t$,
  materiales = $t$- Imágenes o tarjetas de apoyo relacionadas con cada dato (opcional)
- Reforzadores identificados en evaluación de preferencias$t$
where id = (select id from _p where nombre = 'Información Personal');

update programas_base set ayudas_posibles = $t$- Gestual: señalar la posición de la letra en el cartel
- Visual: mostrar el cartel o tarjeta del abecedario señalando la letra siguiente
- Verbal parcial: dar el sonido inicial de la letra
- Verbal total: modelar la letra completa para que el alumno la repita
- Modelado: repetir la secuencia completa más despacio antes de la pausa$t$
where id = (select id from _p where nombre = 'Continuar el Alfabeto');

update programas_base set ayudas_posibles = $t$- Gestual: señalar la posición del número en la línea numérica
- Visual: mostrar la línea numérica o la tarjeta del número siguiente
- Verbal parcial: dar el sonido inicial del número
- Verbal total: modelar el número completo para que el alumno lo repita
- Modelado: repetir la secuencia completa más despacio antes de la pausa$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae un conjunto por escalón: «Hasta el 5», «Hasta el 10» y «Hasta el 20». En cada uno, los estímulos son tramos para continuar («Uno, dos…», «Tres, cuatro…»). Cuando domine un escalón, pase al siguiente.$t$
where id = (select id from _p where nombre = 'Continuar conteo');

update programas_base set ayudas_posibles = $t$- Gestual: modelar el gesto de asentir o negar mientras se hace la pregunta
- Visual: mostrar una tarjeta con "sí" o "no" (con apoyo gráfico)
- Verbal parcial: dar una pista con el sonido inicial de la respuesta
- Verbal total: modelar la respuesta ("Sí" o "No") para que el alumno la repita
- Modelado: el terapeuta responde primero a una pregunta similar como ejemplo$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae dos conjuntos. Primero «Sí/No a lo que quiere» («¿Quieres agua?»): responde según lo que desea, como una petición. Después «Sí/No a lo que es» («¿Es esto un perro?»): responde según lo que ve, y exige que ya sepa nombrar esos objetos. Mezcle en cada bloque preguntas de «sí» y de «no».$t$
where id = (select id from _p where nombre = 'Responder Sí o No');

update programas_base set ayudas_posibles = $t$- Gestual: señalar el siguiente objeto a contar
- Visual: usar una bandeja de dos compartimentos para separar los objetos contados de los no contados
- Verbal parcial: dar el sonido inicial del número siguiente
- Verbal total: contar en voz alta junto con el alumno, sincronizando cada número con un objeto
- Modelado: el terapeuta cuenta primero un conjunto distinto como ejemplo
- Física parcial: tocar suavemente el codo o la muñeca del alumno para iniciar el desplazamiento al siguiente objeto
- Física total: guiar la mano del alumno para tocar o desplazar cada objeto mientras cuenta$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae un conjunto por escalón: «De 1 a 3 objetos», «Hasta 5 objetos» y «Hasta 10 objetos», con pelotas, coches y fresas como estímulos (con material, use objetos reales de esos u otros).

Modo tableta: en cada escalón puede elegir «En la tableta». La pantalla muestra varios dibujos iguales (cuántos, al azar dentro del escalón) y dice «Cuenta». El alumno cuenta en voz alta tocando cada dibujo, que se marca al tocarlo para que vea cuáles ha contado. Usted escucha y marca «Lo hace» o «No lo hace» en la parte de abajo, donde se ve cuántos hay. No sustituye a contar objetos reales: úsela como un formato más.$t$
where id = (select id from _p where nombre = 'Contar Objetos');

update programas_base set ayudas_posibles = $t$- Visual: mostrar una imagen relacionada con la palabra faltante
- Verbal parcial: dar el sonido inicial o la primera sílaba de la palabra faltante
- Verbal total: modelar la palabra o segmento final para que el alumno lo repita
- Modelado: decir la frase completa una vez y repetirla a continuación con la pausa$t$,
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae dos conjuntos: «Frases de rutina» primero y «Refranes» después. Cámbielos por los que se usan en casa del alumno.$t$
where id = (select id from _p where nombre = 'Completar Frases y Refranes');

-- Continuar conteo y Responder Sí o No: los conjuntos de ejemplo pasan a escalones
delete from conjuntos_estimulos_base where programa_base_id in (select id from _p where nombre in ('Continuar conteo', 'Responder Sí o No'));

create temporary table _e(programa text, conjunto text, orden int, estimulos text[], concepto text[], tablet jsonb) on commit drop;
insert into _e values
  ('Continuar conteo', 'Hasta el 5', 1, array['"Uno, dos..."', '"Dos, tres..."', '"Tres, cuatro..."'], null, null),
  ('Continuar conteo', 'Hasta el 10', 2, array['"Cinco, seis, siete..."', '"Seis, siete..."', '"Ocho, nueve..."'], null, null),
  ('Continuar conteo', 'Hasta el 20', 3, array['"Diez, once, doce..."', '"Catorce, quince..."', '"Diecisiete, dieciocho..."'], null, null),
  ('Responder Sí o No', 'Sí/No a lo que quiere', 1, array['"¿Quieres agua?"', '"¿Quieres jugar?"', '"¿Quieres brócoli?"'], null, null),
  ('Responder Sí o No', 'Sí/No a lo que es', 2, array['"¿Es esto un perro?"', '"¿Es esto una pelota?"', '"¿Es esto un coche?"'], null, null),
  ('Contar Objetos', 'De 1 a 3 objetos', 1, array['Pelotas', 'Coches', 'Fresas'], array['objetos/pelota', 'objetos/coche-de-juguete', 'alimentos/fresa'], '{"tipo": "contar", "min": 1, "max": 3, "disposicion": "fila"}'),
  ('Contar Objetos', 'Hasta 5 objetos', 2, array['Pelotas', 'Coches', 'Fresas'], array['objetos/pelota', 'objetos/coche-de-juguete', 'alimentos/fresa'], '{"tipo": "contar", "min": 3, "max": 5, "disposicion": "fila"}'),
  ('Contar Objetos', 'Hasta 10 objetos', 3, array['Pelotas', 'Coches', 'Fresas'], array['objetos/pelota', 'objetos/coche-de-juguete', 'alimentos/fresa'], '{"tipo": "contar", "min": 5, "max": 10, "disposicion": "fila"}'),
  ('Completar Frases y Refranes', 'Frases de rutina', 1, array['"Buenos..."', '"Hasta..."', '"Colorín colorado..."'], null, null),
  ('Completar Frases y Refranes', 'Refranes', 2, array['"Más vale tarde que..."', '"Al pan, pan y al vino..."', '"Quien la sigue la..."'], null, null);

create temporary table _sin on commit drop as
select pr.id, pr.nombre from _p pr where not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = pr.id);
with nuevos as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select s.id, e.conjunto, e.orden, e.tablet from _e e join _sin s on s.nombre = e.programa
  returning id, programa_base_id, nombre
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select n.id, x.nombre, x.orden, e.concepto[x.orden] from nuevos n join _sin s on s.id = n.programa_base_id
join _e e on e.programa = s.nombre and e.conjunto = n.nombre
cross join lateral unnest(e.estimulos) with ordinality as x(nombre, orden);
commit;
