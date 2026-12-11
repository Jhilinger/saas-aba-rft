-- Se retiran los tres programas antiguos de espaciales (usuario, 2026-12-11): los sustituye
-- «Derivar Relaciones Espaciales» (3.4.0), generado por la app. Sus dependientes pasan a
-- requerir el nuevo. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('a57b144a-4652-4d27-9854-5e160dba9c5b'::uuid),  -- Abstraer Claves Relacionales Espaciales
  ('cd41e8ff-6dfb-48a1-93e2-c819f5d5b4f4'::uuid),  -- Vincular Mutuamente Relaciones Espaciales
  ('bd3d1525-a938-46ab-8eba-4c0b86a7d083'::uuid)   -- Derivar Relaciones Espaciales en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'efc9f2f7-89a5-4476-9da7-1528fa85b43b'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> 'efc9f2f7-89a5-4476-9da7-1528fa85b43b'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = 'efc9f2f7-89a5-4476-9da7-1528fa85b43b');

delete from requisitos_programa
where requisito_id in ('a57b144a-4652-4d27-9854-5e160dba9c5b', 'cd41e8ff-6dfb-48a1-93e2-c819f5d5b4f4', 'bd3d1525-a938-46ab-8eba-4c0b86a7d083')
   or programa_base_id in ('a57b144a-4652-4d27-9854-5e160dba9c5b', 'cd41e8ff-6dfb-48a1-93e2-c819f5d5b4f4', 'bd3d1525-a938-46ab-8eba-4c0b86a7d083');

update programas_base set activo = false
where id in ('a57b144a-4652-4d27-9854-5e160dba9c5b', 'cd41e8ff-6dfb-48a1-93e2-c819f5d5b4f4', 'bd3d1525-a938-46ab-8eba-4c0b86a7d083');
