-- Piloto «Marco de Coordinación»: nombres de los pasos más claros para el terapeuta
-- («Enseñar: la clave relacional de coordinación», «Test de generalización»).
begin;
create temporary table _r(viejo text, nuevo text) on commit drop;
insert into _r values
 ('"nombre": "enseñar «lo mismo»", ', ''),
 ('"nombre": "con las mismas imágenes", ', ''),
 ('"nombre": "con un set nuevo, sin entrenarlo"', '"nombre": "con imágenes nuevas, que no se han enseñado"'),
 ('"nombre": "con otro set nuevo (solo si el anterior hubo que enseñarlo)"', '"nombre": "con otras imágenes nuevas (solo si las anteriores hubo que enseñarlas)"'),
 ('"nombre": "comprobar lo que sabe de los conocidos"', '"nombre": "lo que es y lo que hace cada conocido (primero se comprueba si ya lo sabe)"');
create or replace function pg_temp.renombrar(t text) returns text language plpgsql as $$
declare r record; begin for r in select * from _r loop t := replace(t, r.viejo, r.nuevo); end loop; return t; end $$;
update programas_base set secuencia_rft = pg_temp.renombrar(secuencia_rft::text)::jsonb where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_alumno a set secuencia_rft = pg_temp.renombrar(a.secuencia_rft::text)::jsonb
from programas_base b where b.id = a.programa_base_id and b.nombre = 'Marco de Coordinación (piloto)' and b.clinica_id is null;
-- La primera enseñanza del paso 0 se llama por lo que enseña
update programas_base set secuencia_rft = replace(secuencia_rft::text, '{"fase": "entrenamiento", "grupo": "Abstracción 1: primeras imágenes", "origen": "A", "destino": "A"}', '{"fase": "entrenamiento", "grupo": "Abstracción 1: primeras imágenes", "nombre": "la clave relacional de coordinación", "origen": "A", "destino": "A"}')::jsonb where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_alumno a set secuencia_rft = b.secuencia_rft from programas_base b where b.id = a.programa_base_id and b.nombre = 'Marco de Coordinación (piloto)' and b.clinica_id is null;
commit;
