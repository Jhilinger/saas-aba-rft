-- Programas de Naming (2026-12-09, aprobado por el usuario): nombre «Naming: <categoría>»,
-- objetivo con el formato nuevo y paso al formato nuevo de las copias del PEI sin datos.
begin;

-- Categoría: lo que va entre «Vincular Mutuamente » y « con sus Nombres»
create temp table naming_cat on commit drop as
select id, regexp_replace(regexp_replace(nombre, '^Vincular Mutuamente ', ''), ' con sus Nombres$', '') as cat
from programas_base
where secuencia_rft::text like '%Naming *%' and clinica_id is null;

update programas_base p set
  nombre = 'Naming: ' || c.cat,
  objetivo = 'Aprende los nombres de ' || lower(c.cat) || ' a la primera: elige el que se le pide tras oír su nombre una sola vez (oyente generalizado) y los dice (naming), con 5 de 6 aciertos en cada test con objetos nuevos.'
from naming_cat c where c.id = p.id;

-- Copias del PEI en el formato antiguo y sin ningún bloque: al formato nuevo (la app
-- prepara los sets; las clases copiadas del programa base sobran)
create temp table copias_sin_datos on commit drop as
select pa.id, pa.programa_base_id
from programas_alumno pa
join programas_base pb on pb.id = pa.programa_base_id
where pb.secuencia_rft::text like '%Naming *%'
  and pa.secuencia_rft::text not like '%Naming *%'
  and not exists (select 1 from bloques_ensayo_rft b where b.programa_alumno_id = pa.id);

delete from relaciones_entrenadas_rft where clase_id in (select c.id from clases_rft c join copias_sin_datos s on s.id = c.programa_alumno_id);
delete from estimulos_rft where clase_id in (select c.id from clases_rft c join copias_sin_datos s on s.id = c.programa_alumno_id);
delete from clases_rft where programa_alumno_id in (select id from copias_sin_datos);

update programas_alumno pa set
  nombre = pb.nombre,
  objetivo = pb.objetivo,
  secuencia_rft = pb.secuencia_rft,
  porcentaje_dominio = pb.porcentaje_dominio,
  bloques_para_dominio = pb.bloques_para_dominio,
  cruzar_formas = pb.cruzar_formas,
  plantilla_sincronizada_at = now()
from programas_base pb, copias_sin_datos s
where s.id = pa.id and pb.id = s.programa_base_id;

-- Copias ya en el formato nuevo (añadidas hoy): mismo nombre y objetivo que su plantilla
update programas_alumno pa set nombre = pb.nombre, objetivo = pb.objetivo, plantilla_sincronizada_at = now()
from programas_base pb
where pb.id = pa.programa_base_id and pa.secuencia_rft::text like '%Naming *%';

commit;
