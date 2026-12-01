-- «Deícticos con Personajes»: la pregunta sobre la escena (A → C, «¿Qué tienes
-- tú?») no es un test combinatorio sino de transformación de funciones: lo que
-- tiene, mira o dónde está el personaje (una función suya, no otra relación de
-- la red) pasa al pronombre por la coordinación «Tú eres PIM». Se cambia en la
-- plantilla y en las copias de los PEI.
begin;
create temporary table _p on commit drop as
select id from programas_base where nombre = 'Deícticos con Personajes' and clinica_id is null;
create temporary table _pa on commit drop as
select id from programas_alumno where programa_base_id in (select id from _p);

update clases_rft_base set
  consignas = replace(consignas::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb,
  respuestas_esperadas = replace(respuestas_esperadas::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb,
  opciones_por_fase = replace(opciones_por_fase::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb
where programa_base_id in (select id from _p);
update clases_rft set
  consignas = replace(consignas::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb,
  respuestas_esperadas = replace(respuestas_esperadas::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb,
  opciones_por_fase = replace(opciones_por_fase::text, 'test_combinatorio:A→C', 'transformacion_funciones:A→C')::jsonb
where programa_alumno_id in (select id from _pa);

create temporary table _t on commit drop as select
  $a$Fase 3 - Test de vínculo combinatorio (A → C), sin entrenamiento directo: preguntas sobre la escena desde la perspectiva asignada: "¿Qué tienes tú?", "¿Qué estoy mirando yo?", "¿Dónde estoy yo?". Si PIM tiene la pelota y el alumno es PIM, la respuesta a "¿Qué tienes tú?" es la pelota. Elegir lo del otro personaje indica que responde al dibujo y no a la asignación. No refuerce diferencialmente.

Fase 4 - Test de transformación de funciones (A → D), sin entrenamiento directo: lo que le pasa al personaje le pasa al alumno o al terapeuta:$a$::text viejo,
  $b$Fase 3 - Test de transformación de funciones: lo del personaje (A → C), sin entrenamiento directo: lo que tiene, mira o dónde está el personaje pasa al pronombre a través de la coordinación «Tú eres PIM»: "¿Qué tienes tú?", "¿Qué estoy mirando yo?", "¿Dónde estoy yo?". Si PIM tiene la pelota y el alumno es PIM, la respuesta a "¿Qué tienes tú?" es la pelota. No es un test combinatorio: tener la pelota no es otra relación de la red, sino una función de PIM que pasa al «tú». Elegir lo del otro personaje indica que responde al dibujo y no a la asignación. No refuerce diferencialmente.

Fase 4 - Test de transformación de funciones: las consecuencias (A → D), sin entrenamiento directo: lo que le pasa al personaje le pasa al alumno o al terapeuta:$b$::text nuevo;

update programas_base set
  secuencia_rft = replace(secuencia_rft::text, '"test_combinatorio"', '"transformacion_funciones"')::jsonb,
  instrucciones_terapeuta = replace(replace(instrucciones_terapeuta, (select viejo from _t), (select nuevo from _t)),
    '- Test de vínculo combinatorio: A → C (la escena desde la perspectiva asignada)
- Transformación de funciones: A → D (lo que le pasa al personaje)',
    '- Transformación de funciones: A → C (lo que tiene, mira o dónde está el personaje) y A → D (lo que le pasa al personaje)')
where id in (select id from _p);
update programas_alumno set
  secuencia_rft = replace(secuencia_rft::text, '"test_combinatorio"', '"transformacion_funciones"')::jsonb,
  instrucciones_terapeuta = replace(replace(instrucciones_terapeuta, (select viejo from _t), (select nuevo from _t)),
    '- Test de vínculo combinatorio: A → C (la escena desde la perspectiva asignada)
- Transformación de funciones: A → D (lo que le pasa al personaje)',
    '- Transformación de funciones: A → C (lo que tiene, mira o dónde está el personaje) y A → D (lo que le pasa al personaje)')
where id in (select id from _pa);
commit;
