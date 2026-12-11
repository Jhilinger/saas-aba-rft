-- Se retiran los tres programas antiguos de distinción (usuario, 2026-12-11): los sustituye
-- «Derivar Relaciones de Distinción» (3.3.0), generado por la app. Sus dependientes pasan a
-- requerir el nuevo. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('70054cb6-74a5-49ce-9703-904f80ca5a6d'::uuid),  -- Abstraer Claves Relacionales de Distinción
  ('42c87ab1-0b34-47b9-a4c7-2ac059fa40fa'::uuid),  -- Vincular Mutuamente Relaciones de Distinción
  ('9d55d604-fd35-4e20-b03b-00747db12eef'::uuid)   -- Derivar Relaciones de Distinción en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, '2db90522-fb46-48b5-a062-27688d3b9835'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> '2db90522-fb46-48b5-a062-27688d3b9835'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = '2db90522-fb46-48b5-a062-27688d3b9835');

delete from requisitos_programa
where requisito_id in ('70054cb6-74a5-49ce-9703-904f80ca5a6d', '42c87ab1-0b34-47b9-a4c7-2ac059fa40fa', '9d55d604-fd35-4e20-b03b-00747db12eef')
   or programa_base_id in ('70054cb6-74a5-49ce-9703-904f80ca5a6d', '42c87ab1-0b34-47b9-a4c7-2ac059fa40fa', '9d55d604-fd35-4e20-b03b-00747db12eef');

update programas_base set activo = false
where id in ('70054cb6-74a5-49ce-9703-904f80ca5a6d', '42c87ab1-0b34-47b9-a4c7-2ac059fa40fa', '9d55d604-fd35-4e20-b03b-00747db12eef');
