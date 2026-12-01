-- Piloto «Marco de Coordinación»: fase «Vincular mutuamente» con grupos que genera la
-- app («Vínculo NN · nuevo» y, tras un fallo, «Vínculo NN · repaso»): valoración de
-- funciones (elección entre los tres conocidos), aprendiendo A–B, test de vinculación
-- mutua y test de transformación (elección entre sus tres símbolos).
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_base set
  secuencia_rft = (
    select jsonb_agg(x) from jsonb_array_elements(secuencia_rft) x where coalesce(x->>'grupo','') like 'Clave%'
  ) || $j$[
    {"fase":"entrenamiento","origen":"A","destino":"A","grupo":"Vínculo * · nuevo","nombre":"valoración de prerrequisitos","eleccion":"valoracion"},
    {"fase":"entrenamiento","origen":"A","destino":"B","grupo":"Vínculo * · nuevo","nombre":"aprendiendo A–B"},
    {"fase":"test_mutuo","origen":"B","destino":"A","grupo":"Vínculo * · nuevo","nombre":"test de vinculación mutua"},
    {"fase":"transformacion_funciones","origen":"A","destino":"B","grupo":"Vínculo * · nuevo","nombre":"test de transformación de funciones","eleccion":"transformacion"},
    {"fase":"entrenamiento","origen":"B","destino":"A","grupo":"Vínculo * · repaso","nombre":"enseñar con retroalimentación"}
  ]$j$::jsonb || (
    select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(secuencia_rft) x where coalesce(x->>'grupo','') not like 'Clave%'
  ),
  consignas = jsonb_set(consignas, '{pasos,entrenamiento:B→A}', '"¿Qué es lo mismo que esto?"')
where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft, consignas = b.consignas
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;
