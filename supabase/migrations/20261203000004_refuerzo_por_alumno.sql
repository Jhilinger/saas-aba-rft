-- Refuerzo de la tableta por alumno (decidido con el usuario el 2026-12-03): antes se
-- guardaba en cada dispositivo; ahora va con el alumno y vale en cualquier tableta.
-- {"fichas": bool, "sonido": bool}; null = los valores por defecto (los dos activados).
alter table alumnos add column if not exists refuerzo_tableta jsonb;
