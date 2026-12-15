-- «Nombrar Emociones y Sensaciones Propias» se retira (decidido con el usuario el 2026-12-16):
-- las emociones y sensaciones quedan como categorías con las imágenes del banco en «Ampliar
-- vocabulario» de Aprender a Nombrar. Lo que lo pedía pasa a pedir Aprender a Nombrar, y su
-- ítem de la evaluación también. Las copias de los PEI no se tocan.
begin;
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from requisitos_programa rp
  where rp.requisito_id = '9981338c-ced1-4a92-8f2f-f591e843622e'
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');
delete from requisitos_programa where programa_base_id = '9981338c-ced1-4a92-8f2f-f591e843622e' or requisito_id = '9981338c-ced1-4a92-8f2f-f591e843622e';

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from evaluacion_item_programas eip
  where eip.programa_base_id = '9981338c-ced1-4a92-8f2f-f591e843622e'
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');
delete from evaluacion_item_programas where programa_base_id = '9981338c-ced1-4a92-8f2f-f591e843622e';

update programas_base set activo = false, orden = null where id = '9981338c-ced1-4a92-8f2f-f591e843622e';
commit;
