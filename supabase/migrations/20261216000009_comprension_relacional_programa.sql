-- 3.12: un solo programa, «Comprensión Relacional (Intraverbal Derivado)» (decidido con el usuario
-- el 2026-12-16), que reúne los ocho anteriores como fases (grupos con el número de fase delante):
--   1.1 Nombrar características y 1.2 Nombrar funciones (nombre ↔ imagen, test mutuo);
--   1.3 Características y 1.4 Funciones; 2 ¿Quién?; 3 ¿Dónde?; 4 ¿Cuándo?; 5 ¿Cómo?
--   (nombre → imagen, imagen → respuesta con la imagen delante, y test sin la imagen: el
--   intraverbal derivado, «¿Qué hace el bombero?», «¿Quién apaga el fuego?»).
-- Las mismas clases, con sus consignas. «Derivar Relaciones Jerárquicas» deja de pedir el
-- antiguo «Vincular Mutuamente Características» (Jerarquía, 3.7, no puede pedir el 3.12).
-- Las copias de los PEI no se tocan.
begin;
create temp table _fuentes(id uuid, prefijo text, consigna_mutuo text) on commit drop;
insert into _fuentes values
  ('5773c46f-0964-4168-a3cc-5cce6b4d5a46', '1.1 Nombrar características', '¿Cómo está?'),
  ('850a8aee-b613-4843-8283-812f68019b11', '1.2 Nombrar funciones', '¿Para qué sirve?'),
  ('089a77d7-93a6-471f-935c-2f8788a48cca', '1.3 Características', null),
  ((select id from programas_base where nombre = 'Responder a Preguntas sobre Funciones de los Objetos' and activo), '1.4 Funciones', null),
  ((select id from programas_base where nombre = 'Responder a Preguntas ¿Quién?' and activo), '2 ¿Quién?', null),
  ((select id from programas_base where nombre = 'Responder a Preguntas ¿Dónde?' and activo), '3 ¿Dónde?', null),
  ((select id from programas_base where nombre = 'Responder a Preguntas ¿Cuándo?' and activo), '4 ¿Cuándo?', null),
  ((select id from programas_base where nombre = 'Responder a Preguntas ¿Cómo?' and activo), '5 ¿Cómo?', null);

insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, criterio_dominio, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales, clinica_id, visibilidad,
  formato_recogida, nivel_rft, dominio_id, contenido_actualizado_at, tipo_respuesta, secuencia_rft, consignas, solo_texto
)
select
  'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25',
  'Comprensión Relacional (Intraverbal Derivado)',
  o.tipo, '3.12 · Comprensión Relacional', o.ayudas_posibles, o.criterio_dominio, o.creado_por, true,
  'Responde a preguntas sobre cosas, personas, lugares y momentos que no están delante («¿Qué hace el bombero?», «¿Quién apaga el fuego?», «¿Dónde se duerme?», «¿Cuándo nos bañamos?»), derivándolo de lo aprendido con la imagen delante: características y funciones, ¿quién?, ¿dónde?, ¿cuándo? y ¿cómo?, con el criterio del programa en cada fase.',
  'Fases en orden, cada una con sus grupos: 1) características y funciones: primero se vincula el nombre de la característica o la función con la imagen, y después se pregunta por ella; 2) ¿Quién?; 3) ¿Dónde?; 4) ¿Cuándo?; 5) ¿Cómo? En cada grupo: «Toca…» (nombre → imagen); con la imagen delante, la pregunta («¿Qué hace?»); y el test sin la imagen («¿Qué hace el bombero?», «¿Quién apaga el fuego?»): eso es el intraverbal derivado, responder a algo que no se ha enseñado así. Las preguntas son las claves de cada marco (¿dónde?, espacial; ¿cuándo?, temporal; ¿cómo?, causal). Fases pendientes: preguntas mezcladas y preguntas sobre historias.',
  o.ensayos_por_bloque, o.bloques_para_dominio, o.porcentaje_dominio, o.tipo_relacion, 1, o.materiales, null, o.visibilidad,
  o.formato_recogida, 'combinatorio', '4215c936-f1f4-4c79-963e-7cdcba40b512', now(), o.tipo_respuesta,
  '[
    {"grupo": "1.1 *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "1.1 *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "1.2 *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "1.2 *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "1.3 *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "1.3 *", "fase": "entrenamiento", "origen": "B", "destino": "C"},
    {"grupo": "1.3 *", "fase": "test_combinatorio", "origen": "A", "destino": "C"},
    {"grupo": "1.4 *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "1.4 *", "fase": "entrenamiento", "origen": "B", "destino": "C"},
    {"grupo": "1.4 *", "fase": "test_combinatorio", "origen": "A", "destino": "C"},
    {"grupo": "1.4 *", "fase": "test_combinatorio", "origen": "C", "destino": "A"},
    {"grupo": "* ¿*", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "* ¿*", "fase": "entrenamiento", "origen": "B", "destino": "C"},
    {"grupo": "* ¿*", "fase": "test_combinatorio", "origen": "A", "destino": "C"},
    {"grupo": "* ¿*", "fase": "test_combinatorio", "origen": "C", "destino": "A"}
  ]'::jsonb,
  o.consignas, false
from programas_base o where o.nombre = 'Responder a Preguntas ¿Quién?' and o.activo;

-- Copia de las clases y sus estímulos, con el grupo renombrado («2 ¿Quién? · Grupo 1»)
create temp table _mapa(vieja uuid, nueva uuid) on commit drop;
insert into _mapa select c.id, gen_random_uuid() from clases_rft_base c join _fuentes f on f.id = c.programa_base_id;
insert into clases_rft_base (id, programa_base_id, nombre, grupo, orden, respuestas_esperadas, consignas, generado, opciones_por_fase)
select m.nueva, 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25', c.nombre, f.prefijo || ' · ' || c.grupo, c.orden, c.respuestas_esperadas,
       coalesce(c.consignas, case when f.consigna_mutuo is not null then jsonb_build_object('test_mutuo:B→A', f.consigna_mutuo) end),
       c.generado, c.opciones_por_fase
from clases_rft_base c join _fuentes f on f.id = c.programa_base_id join _mapa m on m.vieja = c.id;
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, orden, concepto_imagen, pantalla)
select m.nueva, e.etiqueta, e.nombre, e.posicion, e.orden, e.concepto_imagen, e.pantalla
from estimulos_rft_base e join _mapa m on m.vieja = e.clase_base_id;

-- Requisitos: Aprender a Nombrar y Coordinación; lo que pedía alguno de los ocho pide el nuevo,
-- salvo Jerarquía (que ya pide Aprender a Nombrar)
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25'::uuid, rp.requisito_id from requisitos_programa rp
  where rp.programa_base_id in (select id from _fuentes) and rp.requisito_id not in (select id from _fuentes);
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25'::uuid from requisitos_programa rp
  join programas_base p on p.id = rp.programa_base_id
  where rp.requisito_id in (select id from _fuentes) and rp.programa_base_id not in (select id from _fuentes)
    and p.nombre <> 'Derivar Relaciones Jerárquicas'
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25');
delete from requisitos_programa where programa_base_id in (select id from _fuentes) or requisito_id in (select id from _fuentes);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25'::uuid from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _fuentes)
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25');
delete from evaluacion_item_programas where programa_base_id in (select id from _fuentes);

update programas_base set activo = false, orden = null where id in (select id from _fuentes);
commit;
