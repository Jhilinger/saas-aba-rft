-- Se retiran los tres programas antiguos de comparación (usuario, 2026-12-10): los sustituye
-- «Derivar Relaciones de Comparación» (3.2.0), generado por la app. Sus dependientes pasan a
-- requerir el nuevo. «Comparar Números» se queda. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('d6680743-c869-464d-8097-945f18a94b56'::uuid),  -- Abstraer Claves Relacionales de Comparación
  ('49656bc1-e105-4b5d-83c8-80164754d563'::uuid),  -- Vincular Mutuamente Relaciones de Comparación
  ('f9392dd6-ffd1-483a-9469-15bb9cbd83b9'::uuid)   -- Derivar Relaciones de Comparación en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, '33f12086-7eb0-4747-bfea-15eac8a2c848'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> '33f12086-7eb0-4747-bfea-15eac8a2c848'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = '33f12086-7eb0-4747-bfea-15eac8a2c848');

delete from requisitos_programa
where requisito_id in ('d6680743-c869-464d-8097-945f18a94b56', '49656bc1-e105-4b5d-83c8-80164754d563', 'f9392dd6-ffd1-483a-9469-15bb9cbd83b9')
   or programa_base_id in ('d6680743-c869-464d-8097-945f18a94b56', '49656bc1-e105-4b5d-83c8-80164754d563', 'f9392dd6-ffd1-483a-9469-15bb9cbd83b9');

update programas_base set activo = false
where id in ('d6680743-c869-464d-8097-945f18a94b56', '49656bc1-e105-4b5d-83c8-80164754d563', 'f9392dd6-ffd1-483a-9469-15bb9cbd83b9');
