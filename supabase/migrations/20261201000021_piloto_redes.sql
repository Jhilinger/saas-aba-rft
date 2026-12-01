-- Piloto «Marco de Coordinación»: los grupos relacionales se llaman por lo que
-- contienen («Red 1 · manzana, perro, pelota»). Se renombran en la plantilla, en
-- los PEI y en los datos ya registrados (bloques y dominio).
begin;
create temporary table _g(viejo text, nuevo text) on commit drop;
insert into _g values
 ('Grupo 1: en cadena','Red 1 · manzana, perro, pelota'),
 ('Grupo 2: el conocido en el centro','Red 2 · chocolate, pompas, globo'),
 ('Grupo 3: un desconocido en el centro','Red 3 · fuego, abeja, cuchillo'),
 ('Grupo 4: dos hacia uno','Red 4 · caras contenta, triste, asustada'),
 ('Grupo 5: generalización','Red 5 · semáforos y silencio (generalización)');
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
create temporary table _pa on commit drop as select id from programas_alumno where programa_base_id in (select id from _p);
update clases_rft_base k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_base_id in (select id from _p);
update clases_rft k set grupo = g.nuevo from _g g where k.grupo = g.viejo and k.programa_alumno_id in (select id from _pa);
update bloques_ensayo_rft b set grupo = g.nuevo from _g g where b.grupo = g.viejo and b.programa_alumno_id in (select id from _pa);
update dominio_rft_fases d set grupo = g.nuevo from _g g where d.grupo = g.viejo and d.programa_alumno_id in (select id from _pa);
create or replace function pg_temp.ren(t text) returns text language plpgsql as $$
declare r record; begin for r in select * from _g loop t := replace(t, '"' || r.viejo || '"', '"' || r.nuevo || '"'); end loop; return t; end $$;
update programas_base set secuencia_rft = pg_temp.ren(secuencia_rft::text)::jsonb where id in (select id from _p);
update programas_alumno set secuencia_rft = pg_temp.ren(secuencia_rft::text)::jsonb where id in (select id from _pa);
update programas_base set instrucciones_terapeuta = replace(replace(replace(replace(instrucciones_terapeuta,
  'Grupo 1 en cadena', 'Red 1 en cadena'), 'Grupo 2 con el conocido', 'Red 2 con el conocido'), 'Grupo 3 con un desconocido', 'Red 3 con un desconocido'), 'Grupo 4 con los dos', 'Red 4 con los dos')
where id in (select id from _p);
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Grupo 5 de generalización', 'Red 5 de generalización') where id in (select id from _p);
update programas_alumno a set instrucciones_terapeuta = b.instrucciones_terapeuta from programas_base b where b.id = a.programa_base_id and a.id in (select id from _pa);
commit;
