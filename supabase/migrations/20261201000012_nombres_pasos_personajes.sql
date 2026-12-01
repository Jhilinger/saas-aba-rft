-- Nombres de los pasos de los programas de personajes: se muestran en lugar de
-- las posiciones (A → C, A → D no le dicen nada al terapeuta).
begin;
create temporary table _s on commit drop as
select 'Deícticos con Personajes'::text nombre, $j$[
 {"fase":"entrenamiento","origen":"A","destino":"B","nombre":"quién es cada uno"},
 {"fase":"test_mutuo","origen":"B","destino":"A","nombre":"al revés: quién es PIM, yo o tú"},
 {"fase":"transformacion_funciones","origen":"A","destino":"C","nombre":"lo del personaje pasa a ti o a mí"},
 {"fase":"transformacion_funciones","origen":"A","destino":"D","nombre":"las consecuencias"}
]$j$::jsonb secuencia
union all
select 'Invertir Perspectivas con Personajes', $j$[
 {"fase":"entrenamiento","origen":"A","destino":"B","nombre":"responder desde la otra perspectiva"},
 {"fase":"transformacion_funciones","origen":"A","destino":"C","nombre":"las consecuencias"}
]$j$::jsonb;

update programas_base b set secuencia_rft = s.secuencia from _s s where b.nombre = s.nombre and b.clinica_id is null;
update programas_alumno a set secuencia_rft = s.secuencia
from _s s join programas_base b on b.nombre = s.nombre and b.clinica_id is null
where a.programa_base_id = b.id;
commit;
