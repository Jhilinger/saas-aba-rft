-- Se retiran los tres programas antiguos de temporales (usuario, 2026-12-12): los sustituye
-- «Derivar Relaciones Temporales» (3.5.0), generado por la app. Sus dependientes pasan a
-- requerir el nuevo. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('444372a0-e02b-4406-b577-c468f7f60e65'::uuid),  -- Abstraer Claves Relacionales Temporales
  ('88a4c9ae-e0ae-4782-8258-58da5dc925c8'::uuid),  -- Vincular Mutuamente Relaciones Temporales
  ('96790586-a478-41bc-82b1-c89c943bc05a'::uuid)   -- Derivar Relaciones Temporales en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'a83aa2a4-2d25-4799-8568-72e33ab14a81'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> 'a83aa2a4-2d25-4799-8568-72e33ab14a81'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = 'a83aa2a4-2d25-4799-8568-72e33ab14a81');

delete from requisitos_programa
where requisito_id in ('444372a0-e02b-4406-b577-c468f7f60e65', '88a4c9ae-e0ae-4782-8258-58da5dc925c8', '96790586-a478-41bc-82b1-c89c943bc05a')
   or programa_base_id in ('444372a0-e02b-4406-b577-c468f7f60e65', '88a4c9ae-e0ae-4782-8258-58da5dc925c8', '96790586-a478-41bc-82b1-c89c943bc05a');

update programas_base set activo = false
where id in ('444372a0-e02b-4406-b577-c468f7f60e65', '88a4c9ae-e0ae-4782-8258-58da5dc925c8', '96790586-a478-41bc-82b1-c89c943bc05a');
