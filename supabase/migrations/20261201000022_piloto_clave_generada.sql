-- Piloto «Marco de Coordinación»: el paso 0 pasa a ser un único paso con sets que
-- genera la app (Luciano et al., 2009, 6.1.1): enseñar un set hasta el criterio y
-- probar con sets de imágenes nuevas; con dos pruebas seguidas superadas a la
-- primera, la clave está abstraída. Los sets fijos de la plantilla se retiran; en
-- los PEI se convierten los que ya tienen datos.
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
create temporary table _pa on commit drop as select id from programas_alumno where programa_base_id in (select id from _p);

-- Plantilla: sin sets fijos de abstracción
delete from estimulos_rft_base where clase_base_id in (select id from clases_rft_base where programa_base_id in (select id from _p) and grupo like 'Abstracción%');
delete from clases_rft_base where programa_base_id in (select id from _p) and grupo like 'Abstracción%';

-- Secuencia: pasos genéricos para los sets de la clave + los de las redes
update programas_base set secuencia_rft = $j$[
  {"fase":"entrenamiento","origen":"A","destino":"A","grupo":"Clave * · enseñar","nombre":"la clave relacional de coordinación"},
  {"fase":"generalizacion","origen":"A","destino":"A","grupo":"Clave * · probar","nombre":"con imágenes nuevas, que no se han enseñado"}
]$j$::jsonb || (select coalesce(jsonb_agg(x), '[]'::jsonb) from jsonb_array_elements(secuencia_rft) x where coalesce(x->>'grupo','') not like 'Abstracción%'),
  instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta, 'Paso 0 - Abstraer la clave.*?(\n\nGrupos:)', $t$Paso 0 - Abstraer la clave (Luciano et al., 2009, 6.1.1). Es un solo paso: la app elige las imágenes del banco y lleva el recorrido.
- Primero se enseña la clave («¿Qué es lo mismo que esto?») con un set de tres imágenes, con refuerzo y ayudas, hasta 2 bloques seguidos al 90 %.
- Después, test de generalización con imágenes que nunca se han enseñado, sin ayudas ni refuerzo. Con las imágenes reforzadas no sería generalización.
- Con dos tests seguidos superados a la primera (90 % en un solo bloque, cada uno con imágenes nuevas), la clave está abstraída y se abren las redes.
- Si un test no se supera, esas imágenes se enseñan hasta el criterio y se vuelve a probar con imágenes nuevas.
Sin la clave abstraída no se puede aplicar a estímulos arbitrarios.\1$t$)
where id in (select id from _p);

-- PEI: los sets fijos pasan a sets de la clave (con sus datos)
create temporary table _g(viejo text, nuevo text) on commit drop;
insert into _g values ('Abstracción 1: primeras imágenes','Clave 01 · enseñar'),('Abstracción 2: imágenes nuevas','Clave 02 · probar'),('Abstracción 3: otras imágenes nuevas','Clave 03 · probar');
-- El set 3 sin datos se quita
delete from estimulos_rft where clase_id in (select k.id from clases_rft k where k.programa_alumno_id in (select id from _pa) and k.grupo = 'Abstracción 3: otras imágenes nuevas'
  and not exists (select 1 from bloques_ensayo_rft b where b.programa_alumno_id = k.programa_alumno_id and b.grupo = k.grupo));
delete from clases_rft k where k.programa_alumno_id in (select id from _pa) and k.grupo = 'Abstracción 3: otras imágenes nuevas'
  and not exists (select 1 from bloques_ensayo_rft b where b.programa_alumno_id = k.programa_alumno_id and b.grupo = k.grupo);
update clases_rft k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_alumno_id in (select id from _pa);
update bloques_ensayo_rft b set grupo = g.nuevo from _g g where b.grupo = g.viejo and b.programa_alumno_id in (select id from _pa);
update dominio_rft_fases d set grupo = g.nuevo from _g g where d.grupo = g.viejo and d.programa_alumno_id in (select id from _pa);
update programas_alumno a set secuencia_rft = b.secuencia_rft, instrucciones_terapeuta = b.instrucciones_terapeuta
from programas_base b where b.id = a.programa_base_id and a.id in (select id from _pa);
commit;
