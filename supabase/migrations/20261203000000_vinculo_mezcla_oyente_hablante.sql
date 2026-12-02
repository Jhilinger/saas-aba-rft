-- Piloto «Marco de Coordinación»: en «Vincular mutuamente», aprendiendo A–B, el test de
-- vinculación mutua y el repaso mezclan oyente y hablante en el mismo bloque, como la
-- abstracción de la clave (Luciano et al., 2009: oyente y hablante a lo largo del proceso;
-- al final, preguntas y respuestas aleatorizadas). La valoración y el test de
-- transformación siguen siendo de elección.
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_base set secuencia_rft = (
  select jsonb_agg(case
    when x->>'grupo' like 'Vínculo *%' and x->>'eleccion' is null then x || '{"mezcla": true}'::jsonb
    else x end order by o)
  from jsonb_array_elements(secuencia_rft) with ordinality t(x, o)
) where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;
