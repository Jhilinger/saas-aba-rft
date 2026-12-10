-- Naming: ampliar a un nuevo conjunto de estímulos (usuario, 2026-12-10). Superada la
-- categoría, el terapeuta puede seguir con objetos nuevos: cada set se presenta una vez y se
-- prueba primero como oyente («Toca…») y más tarde como hablante («¿Qué es esto?»). Si no
-- lo supera, se enseñan esos objetos en las dos funciones y se prueba con otros nuevos.
-- Cada set guarda dos bloques (oyente A→B y hablante B→A): un paso por función.
with pasos as (
  select jsonb_build_array(
    jsonb_build_object('grupo', 'Naming * · probar ampliación', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'ampliación: test de oyente con estímulos nuevos'),
    jsonb_build_object('grupo', 'Naming * · probar ampliación', 'fase', 'generalizacion', 'origen', 'B', 'destino', 'A', 'nombre', 'ampliación: test de hablante con estímulos nuevos'),
    jsonb_build_object('grupo', 'Naming * · enseñar ampliación', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'ampliación: enseñar oyente'),
    jsonb_build_object('grupo', 'Naming * · enseñar ampliación', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'A', 'nombre', 'ampliación: enseñar hablante')
  ) p
)
update programas_base set secuencia_rft = secuencia_rft || (select p from pasos)
where secuencia_rft::text like '%Naming * · probar oyente%' and secuencia_rft::text not like '%ampliación%';

with pasos as (
  select jsonb_build_array(
    jsonb_build_object('grupo', 'Naming * · probar ampliación', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'ampliación: test de oyente con estímulos nuevos'),
    jsonb_build_object('grupo', 'Naming * · probar ampliación', 'fase', 'generalizacion', 'origen', 'B', 'destino', 'A', 'nombre', 'ampliación: test de hablante con estímulos nuevos'),
    jsonb_build_object('grupo', 'Naming * · enseñar ampliación', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'ampliación: enseñar oyente'),
    jsonb_build_object('grupo', 'Naming * · enseñar ampliación', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'A', 'nombre', 'ampliación: enseñar hablante')
  ) p
)
update programas_alumno set secuencia_rft = secuencia_rft || (select p from pasos)
where secuencia_rft::text like '%Naming * · probar oyente%' and secuencia_rft::text not like '%ampliación%';
