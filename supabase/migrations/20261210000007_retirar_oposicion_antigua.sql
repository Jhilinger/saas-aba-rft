-- Se retiran los tres programas antiguos de oposición (usuario, 2026-12-10): los sustituye
-- «Derivar Relaciones de Oposición» (3.1.0), generado por la app. Los programas que los
-- tenían como requisito pasan a requerir el nuevo. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('9c613ddf-41d1-471b-8608-881d385185b9'::uuid),  -- Abstraer Claves Relacionales de Oposición
  ('eac06fd0-5f18-4ba9-944c-b6156eafd631'::uuid),  -- Vincular Mutuamente Relaciones de Oposición
  ('ba050b10-bac3-4911-8735-dbba0a98e50c'::uuid)   -- Derivar Relaciones de Oposición en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'c5d61854-d435-4fad-81fd-4f02a1d17e63'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> 'c5d61854-d435-4fad-81fd-4f02a1d17e63'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = 'c5d61854-d435-4fad-81fd-4f02a1d17e63');

delete from requisitos_programa
where requisito_id in ('9c613ddf-41d1-471b-8608-881d385185b9', 'eac06fd0-5f18-4ba9-944c-b6156eafd631', 'ba050b10-bac3-4911-8735-dbba0a98e50c')
   or programa_base_id in ('9c613ddf-41d1-471b-8608-881d385185b9', 'eac06fd0-5f18-4ba9-944c-b6156eafd631', 'ba050b10-bac3-4911-8735-dbba0a98e50c');

update programas_base set activo = false
where id in ('9c613ddf-41d1-471b-8608-881d385185b9', 'eac06fd0-5f18-4ba9-944c-b6156eafd631', 'ba050b10-bac3-4911-8735-dbba0a98e50c');
