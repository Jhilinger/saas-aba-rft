-- Piloto «Marco de Coordinación»: la abstracción de la clave mezcla en cada bloque
-- ensayos de oyente (tocar lo mismo) y de hablante («¿Es esto lo mismo que esto?»,
-- lo dice el alumno) (Luciano et al., 2009: «entremezcle respuestas como hablante y oyente»).
begin;
update programas_base set secuencia_rft = replace(replace(secuencia_rft::text,
  '"grupo": "Clave * · enseñar"', '"grupo": "Clave * · enseñar", "mezcla": true'),
  '"grupo": "Clave * · probar"', '"grupo": "Clave * · probar", "mezcla": true')::jsonb
where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_alumno a set secuencia_rft = b.secuencia_rft
from programas_base b where b.id = a.programa_base_id and b.nombre = 'Marco de Coordinación (piloto)' and b.clinica_id is null;
commit;
