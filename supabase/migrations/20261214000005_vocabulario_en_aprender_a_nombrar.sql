-- El vocabulario por categorías pasa a «Aprender a Nombrar» (decidido con el usuario el
-- 2026-12-14): superado el naming, el terapeuta amplía vocabulario eligiendo categorías,
-- cuántos nombres a la vez y la prueba. Se retiran «Naming: Acciones» y los 22 «Naming: X»
-- de 4.4 Conocimiento del Medio; sus clases siguen siendo el banco de imágenes de Aprender
-- a Nombrar (naming-generado-servidor, objetosBase, también lee los inactivos). Sus requisitos
-- pasan a Aprender a Nombrar y el dominio 4.4, vacío, se borra. Las copias de los PEI no se tocan.
-- Además, las opciones de la ampliación de cada alumno.
begin;
create temp table _categorias(id uuid) on commit drop;
insert into _categorias
  select id from programas_base
  where secuencia_rft @> '[{"grupo":"Naming * · probar oyente"}]'
    and (dominio_id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03' or id = '3a6a2ce4-3ac7-48cb-94de-db52d689617a');

-- Quien pedía una categoría pide ahora Aprender a Nombrar (sin duplicar)
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from requisitos_programa rp
  where rp.requisito_id in (select id from _categorias)
    and rp.programa_base_id not in (select id from _categorias)
    and rp.programa_base_id <> '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
    and not exists (
      select 1 from requisitos_programa x
      where x.programa_base_id = rp.programa_base_id and x.requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
    );
delete from requisitos_programa where programa_base_id in (select id from _categorias) or requisito_id in (select id from _categorias);

-- Los ítems de la evaluación que llevaban a una categoría llevan a Aprender a Nombrar
insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid
  from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _categorias)
    and not exists (
      select 1 from evaluacion_item_programas x
      where x.item_id = eip.item_id and x.programa_base_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
    );
delete from evaluacion_item_programas where programa_base_id in (select id from _categorias);

-- Inactivos en 2.4, después de las demás categorías y en su orden (100 + orden: el banco
-- de Aprender a Nombrar los pone primero, por ser los objetos más comunes)
update programas_base
  set activo = false,
      orden = case when dominio_id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03' then 100 + coalesce(orden, 0) else orden end,
      dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8'
  where id in (select id from _categorias);

update evaluacion_items set dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' where dominio_id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03';
update programas_base set dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' where dominio_id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03';
delete from traducciones where tabla = 'dominios_curriculo' and fila_id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03';
delete from dominios_curriculo where id = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03';

-- Opciones de la ampliación: {categorias: [ids de programa base o «propios»; vacío = variado],
-- tamano: 3, 5 o 10, soloOyente: bool}
alter table programas_alumno add column if not exists naming_ampliacion jsonb;
commit;
