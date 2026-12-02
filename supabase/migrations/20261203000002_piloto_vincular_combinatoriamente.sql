-- Piloto «Marco de Coordinación»: fase «Vincular combinatoriamente» con redes que genera
-- la app (decidido con el usuario el 2026-12-03; Luciano et al., 2009). Sustituye a las
-- «Red 1–5» preparadas a mano (sin datos en ningún PEI).
-- Serie lineal con el conocido como A (A–B, B–C), solo oyente, sin transformación de
-- funciones hasta superar el combinatorio. Repasos tras un fallo (y después red nueva):
--   test mutuo B–A → «Red NN · repaso A–B»; test mutuo C–B → «Red NN · repaso B–C»;
--   combinatorio → «Red NN · puente 1» (C = la misma foto del conocido; se enseñan B–C y
--   A–C) y «Red NN · puente 2» (C = otra foto del conocido; se enseña B–C y se prueba A–C),
--   Luciano 6.2.1–6.2.2; transformación → «Red NN · funciones».
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;

-- Las redes hechas a mano: fuera de la base y de los PEI
delete from estimulos_rft_base where clase_base_id in (select c.id from clases_rft_base c where c.programa_base_id in (select id from _p) and c.grupo like 'Red %');
delete from clases_rft_base where programa_base_id in (select id from _p) and grupo like 'Red %';
delete from estimulos_rft where clase_id in (
  select c.id from clases_rft c join programas_alumno a on a.id = c.programa_alumno_id
  where a.programa_base_id in (select id from _p) and c.grupo !~ '^Red \d{2,} · ' and c.grupo like 'Red %');
delete from clases_rft c using programas_alumno a
where a.id = c.programa_alumno_id and a.programa_base_id in (select id from _p) and c.grupo !~ '^Red \d{2,} · ' and c.grupo like 'Red %';

update programas_base set
  secuencia_rft = (
    select coalesce(jsonb_agg(x order by o), '[]'::jsonb) from jsonb_array_elements(secuencia_rft) with ordinality t(x, o)
    where coalesce(x->>'grupo', '') not like 'Red %'
  ) || $j$[
    {"fase":"entrenamiento","origen":"A","destino":"A","grupo":"Red * · nueva","nombre":"valoración de prerrequisitos","eleccion":"valoracion"},
    {"fase":"entrenamiento","origen":"A","destino":"B","grupo":"Red * · nueva","nombre":"aprendiendo A–B"},
    {"fase":"test_mutuo","origen":"B","destino":"A","grupo":"Red * · nueva","nombre":"test de vinculación mutua B–A"},
    {"fase":"entrenamiento","origen":"B","destino":"C","grupo":"Red * · nueva","nombre":"aprendiendo B–C"},
    {"fase":"test_mutuo","origen":"C","destino":"B","grupo":"Red * · nueva","nombre":"test de vinculación mutua C–B"},
    {"fase":"test_combinatorio","origen":"A","destino":"C","grupo":"Red * · nueva","nombre":"test de vinculación combinatoria A–C"},
    {"fase":"test_combinatorio","origen":"C","destino":"A","grupo":"Red * · nueva","nombre":"test de vinculación combinatoria C–A"},
    {"fase":"transformacion_funciones","origen":"A","destino":"C","grupo":"Red * · nueva","nombre":"test de transformación de funciones","eleccion":"transformacion"},
    {"fase":"entrenamiento","origen":"B","destino":"A","grupo":"Red * · repaso A–B","nombre":"el último grupo, B–A, con retroalimentación"},
    {"fase":"entrenamiento","origen":"C","destino":"B","grupo":"Red * · repaso B–C","nombre":"el último grupo, C–B, con retroalimentación"},
    {"fase":"entrenamiento","origen":"B","destino":"C","grupo":"Red * · puente 1","nombre":"B–C con la misma foto del conocido"},
    {"fase":"entrenamiento","origen":"A","destino":"C","grupo":"Red * · puente 1","nombre":"A–C con la misma foto del conocido"},
    {"fase":"entrenamiento","origen":"B","destino":"C","grupo":"Red * · puente 2","nombre":"B–C con otra foto del conocido"},
    {"fase":"test_combinatorio","origen":"A","destino":"C","grupo":"Red * · puente 2","nombre":"test A–C con otra foto del conocido"},
    {"fase":"entrenamiento","origen":"A","destino":"C","grupo":"Red * · funciones","nombre":"las funciones del último grupo, con retroalimentación","eleccion":"transformacion"}
  ]$j$::jsonb,
  consignas = jsonb_set(consignas, '{pasos}', coalesce(consignas->'pasos', '{}'::jsonb) || $j${
    "test_mutuo:C→B": "¿Qué es lo mismo que esto?",
    "entrenamiento:C→B": "¿Qué es lo mismo que esto?",
    "entrenamiento:A→C": "¿Qué es lo mismo que esto?"
  }$j$::jsonb)
where id in (select id from _p);

update programas_alumno a set secuencia_rft = b.secuencia_rft, consignas = b.consignas
from programas_base b where b.id = a.programa_base_id and b.id in (select id from _p);
commit;
