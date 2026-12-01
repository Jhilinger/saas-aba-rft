-- Piloto «Marco de Coordinación»: la clave es la de Luciano et al. (2009, 6.1.1),
-- «¿Qué es lo mismo que esto?» (oyente); no se ve en pantalla: la dice el terapeuta
-- (botón «Instrucciones»). Deshace un cambio provisional a «¿Cuál es lo mismo?».
begin;
create temporary table _p on commit drop as select id from programas_base where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
create temporary table _pa on commit drop as select id from programas_alumno where programa_base_id in (select id from _p);
update programas_base set consignas = replace(consignas::text, '¿Cuál es lo mismo?', '¿Qué es lo mismo que esto?')::jsonb,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, '«¿Cuál es lo mismo?»', '«¿Qué es lo mismo que esto?»')
where id in (select id from _p);
update programas_alumno set consignas = replace(consignas::text, '¿Cuál es lo mismo?', '¿Qué es lo mismo que esto?')::jsonb,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, '«¿Cuál es lo mismo?»', '«¿Qué es lo mismo que esto?»')
where id in (select id from _pa);
update clases_rft_base set consignas = replace(consignas::text, '¿Cuál es lo mismo?', '¿Qué es lo mismo que esto?')::jsonb where programa_base_id in (select id from _p);
update clases_rft set consignas = replace(consignas::text, '¿Cuál es lo mismo?', '¿Qué es lo mismo que esto?')::jsonb where programa_alumno_id in (select id from _pa);
commit;
