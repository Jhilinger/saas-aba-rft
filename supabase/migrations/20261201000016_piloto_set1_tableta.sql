-- Piloto «Marco de Coordinación»: el set 1 del paso 0 pasa a la tableta (imágenes
-- en lugar de objetos), con estímulos que no salen en los otros sets (la pelota
-- estaba también en el set 2, y el set 2 tiene que ser nuevo de verdad).
begin;
create temporary table _p on commit drop as
select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
create temporary table _pa on commit drop as
select id from programas_alumno where programa_base_id in (select id from _p);

create temporary table _g(viejo text, nuevo text) on commit drop;
insert into _g values ('Abstracción 1: objetos','Abstracción 1: primeras imágenes'),('Abstracción 2: imágenes','Abstracción 2: imágenes nuevas'),('Abstracción 3: imágenes nuevas','Abstracción 3: otras imágenes nuevas');
update clases_rft_base k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_base_id in (select id from _p);
update clases_rft k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_alumno_id in (select id from _pa);

create temporary table _i(viejo text, nombre text, concepto text) on commit drop;
insert into _i values ('Cuchara','Imagen de cuchara','utensilios-de-cocina/cuchara'),('Vaso','Imagen de vaso','utensilios-de-cocina/vaso'),('Pelota','Imagen de zapato','prendas-de-vestir/zapatos');
update estimulos_rft_base e set nombre = i.nombre, concepto_imagen = i.concepto from _i i, clases_rft_base k
where e.clase_base_id = k.id and k.programa_base_id in (select id from _p) and k.grupo = 'Abstracción 1: primeras imágenes' and e.nombre = i.viejo;
update estimulos_rft e set nombre = i.nombre, concepto_imagen = i.concepto from _i i, clases_rft k
where e.clase_id = k.id and k.programa_alumno_id in (select id from _pa) and k.grupo = 'Abstracción 1: primeras imágenes' and e.nombre = i.viejo;

create temporary table _s on commit drop as select
 replace(replace(replace(secuencia_rft::text,
   'Abstracción 1: objetos','Abstracción 1: primeras imágenes'),
   '"Abstracción 2: imágenes"','"Abstracción 2: imágenes nuevas"'),
   '"Abstracción 3: imágenes nuevas"','"Abstracción 3: otras imágenes nuevas"')::jsonb secuencia
from programas_base where id in (select id from _p);
update _s set secuencia = replace(secuencia::text, 'enseñar «lo mismo» con objetos', 'enseñar «lo mismo»')::jsonb;
update _s set secuencia = replace(secuencia::text, 'con los mismos objetos', 'con las mismas imágenes')::jsonb;

update programas_base set secuencia_rft = (select secuencia from _s),
  materiales = $t$- Tableta: imágenes del banco en el paso 0 y figuras sin significado en los grupos.$t$,
  instrucciones_terapeuta = replace(replace(replace(instrucciones_terapeuta,
    '1. Abstracción 1: objetos (con material). Enseñe a igualar objetos idénticos («¿Qué es lo mismo que esto?») hasta el criterio y después pase un bloque sin refuerzo con los mismos objetos.',
    '1. Abstracción 1: primeras imágenes. Enseñe a igualar imágenes idénticas («¿Qué es lo mismo que esto?») hasta el criterio y después pase un bloque sin refuerzo con las mismas imágenes.'),
    '2. Abstracción 2: imágenes (en la tableta).', '2. Abstracción 2: imágenes nuevas.'),
    '3. Abstracción 3: imágenes nuevas.', '3. Abstracción 3: otras imágenes nuevas.')
where id in (select id from _p);
update programas_alumno a set secuencia_rft = b.secuencia_rft, materiales = b.materiales, instrucciones_terapeuta = b.instrucciones_terapeuta
from programas_base b where b.id = a.programa_base_id and a.id in (select id from _pa);
commit;
