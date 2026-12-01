-- Piloto «Marco de Coordinación»: el paso del repaso se veía como «Enseñar · enseñar con
-- retroalimentación»; ahora «Enseñar · el grupo que no superó el test, con retroalimentación».
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_base set secuencia_rft = (
  select jsonb_agg(case when x->>'grupo' = 'Vínculo * · repaso'
    then jsonb_set(x, '{nombre}', '"el grupo que no superó el test, con retroalimentación"') else x end order by o)
  from jsonb_array_elements(secuencia_rft) with ordinality t(x, o)
) where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;
