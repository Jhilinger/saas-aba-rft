-- Nombres (petición del usuario, 2026-11-28):
-- 1) El nivel 1 se confundía con el dominio 2.1 («Abstracción de Claves Relacionales de Coordinación»).
-- 2) Los programas de abstracción: técnicamente son claves RELACIONALES («Abstraer Claves Relacionales de…»).
begin;
update niveles_curriculo set nombre = 'Fundamentos Operantes: Atención, Peticiones, Imitación y Rutinas' where numero = 1;

-- Copias de los alumnos que conservan el nombre del currículo
update programas_alumno pa set nombre = regexp_replace(pa.nombre, '^Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ')
from programas_base pb
where pa.programa_base_id = pb.id and pb.clinica_id is null and pb.nombre like 'Abstraer Claves %' and pa.nombre = pb.nombre;

update programas_base set nombre = regexp_replace(nombre, '^Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales '), contenido_actualizado_at = now()
where clinica_id is null and nombre ~ '^Abstraer Claves (?!Relacionales)';

-- Menciones en los textos (currículo, programas de la clínica y copias de los alumnos)
update programas_base set
  objetivo = regexp_replace(objetivo, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  materiales = regexp_replace(materiales, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  ayudas_posibles = regexp_replace(ayudas_posibles, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g')
where concat_ws(' ', objetivo, materiales, instrucciones_terapeuta, ayudas_posibles) ~ 'Abstraer Claves (?!Relacionales)';

update programas_alumno set
  objetivo = regexp_replace(objetivo, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  materiales = regexp_replace(materiales, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g'),
  ayudas_posibles = regexp_replace(ayudas_posibles, 'Abstraer Claves (?!Relacionales)', 'Abstraer Claves Relacionales ', 'g')
where concat_ws(' ', objetivo, materiales, instrucciones_terapeuta, ayudas_posibles) ~ 'Abstraer Claves (?!Relacionales)';
commit;
