-- Piloto «Marco de Coordinación», fase «Vincular mutuamente» (decidido con el usuario el
-- 2026-12-03):
-- 1) Solo oyente: la clave ya se abstrajo como oyente y como hablante (se quita la mezcla).
-- 2) Si falla el test de transformación, «Vínculo NN · funciones» enseña las funciones con
--    retroalimentación (las preguntas «¿cuál…?» con los símbolos; lo esperado, lo que eligió
--    el niño en la valoración) y después se prueba con un grupo nuevo (Luciano et al., 2009,
--    6.1.1). Si falla el test mutuo, sigue el repaso de B→A.
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_base set secuencia_rft = (
  select jsonb_agg(x order by o) from (
    select (case when x->>'grupo' like 'Vínculo *%' then x - 'mezcla' else x end) x, o::numeric o
    from jsonb_array_elements(secuencia_rft) with ordinality t(x, o)
    where coalesce(x->>'grupo', '') <> 'Vínculo * · funciones'
    union all
    -- justo después del repaso de B→A
    select $j${"fase":"entrenamiento","origen":"A","destino":"B","grupo":"Vínculo * · funciones","nombre":"las funciones del grupo que no superó el test, con retroalimentación","eleccion":"transformacion"}$j$::jsonb,
      (select o from jsonb_array_elements(secuencia_rft) with ordinality t2(y, o) where y->>'grupo' = 'Vínculo * · repaso') + 0.5
  ) s
) where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;

-- Nombres de los dos repasos
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_base set secuencia_rft = (
  select jsonb_agg(case
    when x->>'grupo' = 'Vínculo * · repaso' then jsonb_set(x, '{nombre}', '"el último grupo, con retroalimentación (falló el test mutuo)"')
    when x->>'grupo' = 'Vínculo * · funciones' then jsonb_set(x, '{nombre}', '"las funciones del último grupo, con retroalimentación"')
    else x end order by o)
  from jsonb_array_elements(secuencia_rft) with ordinality t(x, o)
) where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;
