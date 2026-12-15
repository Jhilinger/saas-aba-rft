-- 3.9 con un solo programa (decidido con el usuario el 2026-12-15): «Derivar Relaciones
-- Deícticas» (fases 1–3) sustituye a los siete programas deícticos. Lo que los pedía pasa a pedir
-- el programa nuevo, salvo «Nombrar Emociones y Sensaciones Propias», que ahora está en Naming
-- (2.4) y solo pide Aprender a Nombrar. Los ítems de la evaluación van al programa nuevo. Las
-- copias de los PEI no se tocan.
begin;
create temp table _viejos(id uuid) on commit drop;
insert into _viejos values
  ('46abf383-02b8-4de8-9c28-b817a5ac2e33'), -- Usar Pronombres y Posesivos (YO–TÚ)
  ('07ce0afb-8dd4-4ad7-8533-34c56e7ab22c'), -- Tomar la Perspectiva Visual
  ('87140aed-793d-4f57-9f6b-e8b635a80429'), -- Relaciones Deícticas Simples
  ('5abdc9fd-2a9e-45c2-8a9d-ca03abcdfe45'), -- Deícticos con Personajes
  ('bf4dbbb4-0e46-49f5-9001-de8b1d63000e'), -- Relaciones Deícticas Invertidas
  ('e91d732a-b5f5-486d-a740-617f25fa9b2c'), -- Relaciones Deícticas Doblemente Invertidas
  ('0a09c187-7e45-4652-be76-0bfb74869f90'); -- Invertir Perspectivas con Personajes

insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90'::uuid
  from requisitos_programa rp
  where rp.requisito_id in (select id from _viejos)
    and rp.programa_base_id not in (select id from _viejos)
    and rp.programa_base_id not in ('6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '9981338c-ced1-4a92-8f2f-f591e843622e')
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90');
delete from requisitos_programa where programa_base_id in (select id from _viejos) or requisito_id in (select id from _viejos);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90'::uuid
  from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _viejos)
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90');
delete from evaluacion_item_programas where programa_base_id in (select id from _viejos);

update programas_base set activo = false, orden = null where id in (select id from _viejos);
commit;
