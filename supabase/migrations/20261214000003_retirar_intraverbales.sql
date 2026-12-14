-- Se retira el dominio 2.5 Intraverbales (decidido con el usuario el 2026-12-14): los
-- intraverbales por contingencia directa (canciones, frases, información personal) se enseñan
-- de forma natural y no van en el currículo; el intraverbal derivado queda en 4.3 (Responder a
-- Preguntas). Los programas pasan inactivos a 2.4 y el dominio vacío se borra, como en
-- 20261204000000. Las copias de los PEI no se tocan.
begin;
create temp table _intraverbales(id uuid) on commit drop;
insert into _intraverbales values
  ('36b362b0-e2bd-4053-a2f6-5d137b94d13f'), -- Completar Canciones
  ('2c666865-4cce-4c70-b024-d5f654a0385a'), -- Información Personal
  ('6d06bc6b-5131-4ef8-bfe9-d9c9990480b7'); -- Completar Frases y Refranes

delete from requisitos_programa where programa_base_id in (select id from _intraverbales) or requisito_id in (select id from _intraverbales);
delete from evaluacion_item_programas where programa_base_id in (select id from _intraverbales);
update programas_base set activo = false, orden = null where id in (select id from _intraverbales);

-- Todo lo que colgaba del dominio (programas retirados e ítems antiguos de la evaluación) a 2.4
update programas_base set dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' where dominio_id = 'd8159fcc-ba80-4c8a-b95e-8dc0c4a08675';
update evaluacion_items set dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' where dominio_id = 'd8159fcc-ba80-4c8a-b95e-8dc0c4a08675';
delete from traducciones where tabla = 'dominios_curriculo' and fila_id = 'd8159fcc-ba80-4c8a-b95e-8dc0c4a08675';
delete from dominios_curriculo where id = 'd8159fcc-ba80-4c8a-b95e-8dc0c4a08675';
commit;
