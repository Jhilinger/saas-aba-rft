-- Se retiran los tres programas antiguos de causales y condicionales (usuario, 2026-12-12): los
-- sustituye «Derivar Relaciones Causales» (3.7.0), generado por la app. Sus dependientes
-- («Seguir Reglas Condicionales», «Diferenciar Seguir Reglas…», «Responder a Preguntas
-- ¿Por qué?») pasan a requerir el nuevo. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('cfff1375-643f-4040-a754-565ab5d073f1'::uuid),  -- Abstraer Claves Relacionales Causales
  ('fec7320f-a472-4091-8833-29359edea527'::uuid),  -- Vincular Mutuamente Relaciones Condicionales
  ('b7c75964-3a99-428a-aa5c-af528d0456fa'::uuid)   -- Derivar Relaciones Causales en Redes Combinatorias
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, '64a1ccfd-6e24-4e6d-b97a-f383347c038b'::uuid
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> '64a1ccfd-6e24-4e6d-b97a-f383347c038b'
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = '64a1ccfd-6e24-4e6d-b97a-f383347c038b');

delete from requisitos_programa
where requisito_id in ('cfff1375-643f-4040-a754-565ab5d073f1', 'fec7320f-a472-4091-8833-29359edea527', 'b7c75964-3a99-428a-aa5c-af528d0456fa')
   or programa_base_id in ('cfff1375-643f-4040-a754-565ab5d073f1', 'fec7320f-a472-4091-8833-29359edea527', 'b7c75964-3a99-428a-aa5c-af528d0456fa');

update programas_base set activo = false
where id in ('cfff1375-643f-4040-a754-565ab5d073f1', 'fec7320f-a472-4091-8833-29359edea527', 'b7c75964-3a99-428a-aa5c-af528d0456fa');
