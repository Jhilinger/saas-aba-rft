-- Revisión del área 5, Social y Emocional (decidido con el usuario el 2026-12-17). El área desaparece.
--   3.9 Deícticos: nueva fase final «Comprender a los demás», con las clases de cuatro programas:
--       emociones, falsa creencia, engaño e ironía. Es aplicar el marco deíctico.
--       Grupos «1 Emociones · Grupo N», «2 Creencias», «3 Engaño», «4 Ironía y bromas».
--   3.10 pasa a llamarse «Analogía y Metáforas». Nueva fase final con las clases de metáforas,
--       expresiones hechas y refranes. Grupos «1 Metáforas · Grupo N», «2 Expresiones hechas»,
--       «3 Refranes».
--   Salen del currículo, sin pasar a otro programa:
--     - Seguir reglas: debe emerger de la respuesta relacional.
--     - ACT (yo que observa, pensamientos y hechos, valores): es intervención clínica.
--     - Peticiones indirectas y adaptar el lenguaje al interlocutor.
-- Las consignas de cada programa pasan a sus clases. Las preguntas de la entrevista de los que se
-- funden pasan al marco; las de los retirados siguen vinculadas. Las copias de los PEI de 3.9 y
-- 3.10 (solo datos de prueba) reciben las clases nuevas; las de los retirados no se tocan.
-- La forma de responder de las fases nuevas es «opciones». La pantalla general solo se usa en estas
-- fases: lo anterior del 3.9 y del 3.10 tiene su propia pantalla.
begin;
create temp table _fuentes(id uuid, destino uuid, prefijo text, pasos jsonb) on commit drop;
insert into _fuentes values
  ('61925496-1b84-405d-9949-15496ead9372', '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '1 Emociones', '[
    {"grupo": "1 Emociones *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "emociones: cómo se siente"},
    {"grupo": "1 Emociones *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "emociones: qué le haría sentirse así"}]'),
  ('36bde563-904a-4366-bf28-274200fbfccf', '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '2 Creencias', '[
    {"grupo": "2 Creencias *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "creencias: qué piensa o qué hará"}]'),
  ('761d520a-81b1-4543-9cf6-01407c96e0f4', '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '3 Engaño', '[
    {"grupo": "3 Engaño *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "engaño"}]'),
  ('bfda2135-9c02-45a9-bd75-63a47a8d2764', '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '4 Ironía y bromas', '[
    {"grupo": "4 Ironía y bromas *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "ironía: en serio o al revés"},
    {"grupo": "4 Ironía y bromas *", "fase": "test_mutuo", "origen": "A", "destino": "B", "nombre": "ironía: con frases nuevas"},
    {"grupo": "4 Ironía y bromas *", "fase": "transformacion_funciones", "origen": "A", "destino": "C", "nombre": "ironía: qué quiere decir y cómo responder"}]'),
  ('0e586176-56d4-4f35-8b02-c00cc0158bcb', '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74', '1 Metáforas', '[
    {"grupo": "1 Metáforas *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "metáforas: qué quiere decir"},
    {"grupo": "1 Metáforas *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "metáforas: desde el significado"},
    {"grupo": "1 Metáforas *", "fase": "transformacion_funciones", "origen": "A", "destino": "B", "nombre": "metáforas: en una situación nueva"}]'),
  ('b124fbc9-592e-4f69-b38d-05a07b5f048f', '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74', '2 Expresiones hechas', '[
    {"grupo": "2 Expresiones hechas *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "expresiones hechas: qué quiere decir"},
    {"grupo": "2 Expresiones hechas *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "expresiones hechas: desde el significado"},
    {"grupo": "2 Expresiones hechas *", "fase": "transformacion_funciones", "origen": "A", "destino": "B", "nombre": "expresiones hechas: en una situación nueva"}]'),
  ('c1e79d52-9985-4439-b3d1-e217dfe53f74', '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74', '3 Refranes', '[
    {"grupo": "3 Refranes *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "refranes: qué quiere decir"},
    {"grupo": "3 Refranes *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "refranes: desde el significado"},
    {"grupo": "3 Refranes *", "fase": "transformacion_funciones", "origen": "A", "destino": "B", "nombre": "refranes: en una situación nueva"}]');

create temp table _mapa(vieja uuid, nueva uuid, destino uuid) on commit drop;
insert into _mapa select c.id, gen_random_uuid(), f.destino from clases_rft_base c join _fuentes f on f.id = c.programa_base_id;
insert into clases_rft_base (id, programa_base_id, nombre, grupo, orden, respuestas_esperadas, consignas, generado, opciones_por_fase)
select m.nueva, f.destino, c.nombre,
       f.prefijo || ' · ' || substring(c.grupo from '^Grupo \d+'),
       1000 + c.orden, c.respuestas_esperadas,
       nullif(coalesce(p.consignas->'pasos', '{}'::jsonb) || coalesce(c.consignas, '{}'::jsonb), '{}'::jsonb),
       c.generado, c.opciones_por_fase
from clases_rft_base c
join _fuentes f on f.id = c.programa_base_id
join programas_base p on p.id = f.id
join _mapa m on m.vieja = c.id;
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, orden, concepto_imagen, pantalla)
select m.nueva, e.etiqueta, e.nombre, e.posicion, e.orden, e.concepto_imagen, e.pantalla
from estimulos_rft_base e join _mapa m on m.vieja = e.clase_base_id;

update programas_base p set
  secuencia_rft = coalesce(p.secuencia_rft, '[]'::jsonb) || (select jsonb_agg(x order by f.prefijo, n) from _fuentes f, jsonb_array_elements(f.pasos) with ordinality as t(x, n) where f.destino = p.id),
  tipo_respuesta = 'opciones',
  contenido_actualizado_at = now()
where p.id in (select destino from _fuentes);

-- 3.9
update programas_base set
  objetivo = objetivo || ' Al final, lo aplica a comprender a los demás: infiere cómo se siente otro por la situación y por lo que quiere, predice lo que hará o pensará según lo que sabe (falsa creencia, apariencia y realidad), engaña y entiende el engaño (primer y segundo orden) y distingue cuándo alguien habla en serio y cuándo en broma o con ironía.',
  instrucciones_terapeuta = instrucciones_terapeuta || '

Comprender a los demás (última fase, tras las anteriores): emociones, creencias, engaño, e ironía y bromas, cada una por grupos (McHugh, Barnes-Holmes y Barnes-Holmes, 2004; Persicke y otros, 2013). Se hace en la tableta: lea en voz alta la historia y la pregunta, y el alumno elige entre las opciones. Haga el primer bloque de cada test sin ayudas.'
where id = '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90';

-- 3.10, que pasa a «Analogía y Metáforas»
update dominios_curriculo set nombre = 'Analogía y Metáforas' where nivel = 3 and numero = 10;
update programas_base set
  nombre = 'Analogía y Metáforas',
  area = '3.10 · Analogía y Metáforas',
  objetivo = objetivo || ' Al final, entiende metáforas, expresiones hechas y refranes como analogías: elige lo que quieren decir frente a la interpretación literal, los reconoce a partir del significado y los aplica a situaciones nuevas.',
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Cuatro fases, en orden.', 'Cinco fases, en orden.') || '
5) Metáforas, expresiones hechas y refranes (Ruiz y Luciano): la metáfora relaciona dos relaciones, como una analogía («Tengo las manos de hielo» → «muy frías», no «hielo en las manos»). Lea la frase y el alumno elige el significado; después se prueba desde el significado y en situaciones nuevas, sin enseñarlo. Haga el primer bloque de cada test sin ayudas.'
where id = '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74';

-- Copias de los PEI de 3.9 y 3.10
create temp table _copias(vieja uuid, nueva uuid, pa uuid) on commit drop;
insert into _copias
select m.nueva, gen_random_uuid(), pa.id
from _mapa m join programas_alumno pa on pa.programa_base_id = m.destino;
insert into clases_rft (id, programa_alumno_id, nombre, tipo_relacion, grupo, respuestas_esperadas, consignas, generado, opciones_por_fase)
select k.nueva, k.pa, c.nombre, pb.tipo_relacion, c.grupo, c.respuestas_esperadas, c.consignas, c.generado, c.opciones_por_fase
from _copias k join clases_rft_base c on c.id = k.vieja join programas_base pb on pb.id = c.programa_base_id;
insert into estimulos_rft (clase_id, etiqueta, nombre, orden, posicion, concepto_imagen, pantalla)
select k.nueva, e.etiqueta, e.nombre, coalesce(e.orden, 0), e.posicion, e.concepto_imagen, e.pantalla
from _copias k join estimulos_rft_base e on e.clase_base_id = k.vieja;
update programas_alumno pa set
  nombre = pb.nombre, area = pb.area, secuencia_rft = pb.secuencia_rft, tipo_respuesta = pb.tipo_respuesta,
  objetivo = pb.objetivo, instrucciones_terapeuta = pb.instrucciones_terapeuta
from programas_base pb where pb.id = pa.programa_base_id and pb.id in (select destino from _fuentes);

-- Requisitos (todos los que piden alguno de estos son del área 5) y entrevista
create temp table _salen(id uuid) on commit drop;
insert into _salen select id from _fuentes;
insert into _salen
  select p.id from programas_base p join dominios_curriculo d on d.id = p.dominio_id
  where d.nivel = 5 and p.activo and p.id not in (select id from _fuentes);
delete from requisitos_programa where programa_base_id in (select id from _salen) or requisito_id in (select id from _salen);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, f.destino from evaluacion_item_programas eip join _fuentes f on f.id = eip.programa_base_id
  where not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = f.destino);
delete from evaluacion_item_programas where programa_base_id in (select id from _fuentes);

update programas_base set activo = false where id in (select id from _salen);
commit;
