-- Sin datos clínicos (decisión del usuario del 2026-11-29): la app solo guarda las iniciales y la
-- fecha de nacimiento del alumno; cada centro gestiona sus datos clínicos y personales por su cuenta.
-- Se borran la tabla (diagnóstico, medicación, alergias, conductas de riesgo, contacto de emergencia,
-- notas) y el disparador que creaba su fila al dar de alta un alumno. El diagnóstico tampoco se envía
-- ya al modelo que redacta los informes.
begin;
drop trigger if exists alumnos_crear_datos_clinicos on alumnos;
drop function if exists alumnos_crear_datos_clinicos();
drop table if exists alumnos_datos_clinicos;
commit;
