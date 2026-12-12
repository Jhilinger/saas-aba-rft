-- Se retiran los tres programas antiguos de jerarquía (usuario, 2026-12-12): los sustituye
-- «Derivar Relaciones Jerárquicas» (3.6.0), generado por la app. «Abstraer Claves Relacionales de
-- Clasificación» también: su nivel de una propiedad ya está en «Igualar Imágenes» y el cambio de
-- criterio pasa a la etapa «Reorganizar», con funciones. Sus dependientes («Completar Analogías
-- Verbales», «Distinguir el Yo que Observa»…) pasan a requerir el nuevo. «Identificar Valores»
-- (4.4) se queda como aplicación. Las copias en los PEI no se tocan.
with antiguos(id) as (values
  ('1e1b60a2-ffe0-40e4-9a3a-045447a76347'::uuid),  -- Abstraer Claves Relacionales de Clasificación
  ('cf000aaa-a6be-4633-8326-598b10628214'::uuid),  -- Vincular Mutuamente Relaciones Jerárquicas
  ('d8c82fed-e062-4b67-adb4-19419f3d7fc3'::uuid)   -- Derivar Relaciones Jerárquicas en Redes Combinatorias
), nuevo as (select id from programas_base where nombre = 'Derivar Relaciones Jerárquicas')
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, (select id from nuevo)
from requisitos_programa r
where r.requisito_id in (select id from antiguos)
  and r.programa_base_id not in (select id from antiguos)
  and r.programa_base_id <> (select id from nuevo)
  and not exists (select 1 from requisitos_programa x where x.programa_base_id = r.programa_base_id and x.requisito_id = (select id from nuevo));

delete from requisitos_programa
where requisito_id in ('1e1b60a2-ffe0-40e4-9a3a-045447a76347', 'cf000aaa-a6be-4633-8326-598b10628214', 'd8c82fed-e062-4b67-adb4-19419f3d7fc3')
   or programa_base_id in ('1e1b60a2-ffe0-40e4-9a3a-045447a76347', 'cf000aaa-a6be-4633-8326-598b10628214', 'd8c82fed-e062-4b67-adb4-19419f3d7fc3');

update programas_base set activo = false
where id in ('1e1b60a2-ffe0-40e4-9a3a-045447a76347', 'cf000aaa-a6be-4633-8326-598b10628214', 'd8c82fed-e062-4b67-adb4-19419f3d7fc3');
