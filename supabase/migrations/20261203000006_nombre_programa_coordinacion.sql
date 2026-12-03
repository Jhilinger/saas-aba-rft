-- Nombre del programa por marco de coordinación (decidido con el usuario el 2026-12-03)
begin;
update programas_alumno a set nombre = 'Entrenamiento en respuesta relacional derivada: coordinación'
from programas_base b
where b.id = a.programa_base_id and b.nombre = 'Marco de Coordinación (piloto)' and b.clinica_id is null;
update programas_base set nombre = 'Entrenamiento en respuesta relacional derivada: coordinación'
where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
commit;
