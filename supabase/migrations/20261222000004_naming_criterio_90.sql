-- Naming (usuario, 2026-12-22): criterio de dominio del 90 % (antes 83 %), en dos bloques seguidos.
-- En los programas base del Naming (también la plantilla de las categorías propias) y en sus copias
-- en los alumnos. Lo usan el dominio de cada fase (actualizar_dominio_grupo_rft) y la prueba de
-- generalización de los sets (guardarBloqueRft).
begin;
update programas_base set porcentaje_dominio = 90 where secuencia_rft::text like '%Naming *%';
update programas_alumno set porcentaje_dominio = 90 where secuencia_rft::text like '%Naming *%';
commit;
