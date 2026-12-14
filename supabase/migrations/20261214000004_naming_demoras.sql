-- Naming: pruebas demoradas (Feder, Luciano y Ruiz, 2015: 5 y 15 min; usuario, 2026-12-14).
-- Cada bloque guarda su demora (null = bloque de presentación con la prueba inmediata) y
-- cada programa del alumno las demoras que usa (por defecto, 5 y 15 min).
alter table bloques_ensayo_rft add column if not exists demora_minutos integer
  check (demora_minutos is null or demora_minutos between 1 and 1440);
alter table programas_alumno add column if not exists naming_demoras integer[] not null default '{5,15}';
