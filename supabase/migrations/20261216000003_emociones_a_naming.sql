-- Los tres primeros programas del 5.1 pasan a Naming (decidido con el usuario el 2026-12-16):
-- «Naming: Emociones» y «Naming: Sensaciones Corporales» se retiran como programas y quedan como
-- categorías de «Ampliar vocabulario» en Aprender a Nombrar (como los 22 «Naming: X»; su banco
-- sigue en el de Aprender a Nombrar). «Nombrar Emociones y Sensaciones Propias» pasa al 2.4
-- detrás de Aprender a Nombrar. Lo que pedía los dos naming pasa a pedir Aprender a Nombrar. El
-- 5.1 se queda con Inferir Emociones, Falsa Creencia y Engaño. Las copias de los PEI no se tocan.
begin;
create temp table _cat(id uuid) on commit drop;
insert into _cat values ('14c526a8-fb34-4072-8c1e-6f228f98d2c4'), ('581da870-e773-4227-9513-23c6f66eadca');

insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from requisitos_programa rp
  where rp.requisito_id in (select id from _cat) and rp.programa_base_id not in (select id from _cat)
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');
delete from requisitos_programa where programa_base_id in (select id from _cat) or requisito_id in (select id from _cat);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _cat)
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');
delete from evaluacion_item_programas where programa_base_id in (select id from _cat);

update programas_base set activo = false, dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' where id in (select id from _cat);

-- Nombrar emociones propias, al 2.4 detrás de Aprender a Nombrar
update programas_base
  set dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8', orden = 1,
      area = (select area from programas_base where id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01')
  where id = '9981338c-ced1-4a92-8f2f-f591e843622e';

-- 5.1 renumerado
update programas_base set orden = 1 where id = '61925496-1b84-405d-9949-15496ead9372';
update programas_base set orden = 2 where id = '36bde563-904a-4366-bf28-274200fbfccf';
update programas_base set orden = 3 where id = '761d520a-81b1-4543-9cf6-01407c96e0f4';
commit;
