-- «Derivar Relaciones de Oposición» (3.1.0): programa por marco generado por la app
-- (decidido con el usuario el 2026-12-10). Sustituirá a los tres programas actuales de
-- oposición cuando funcione. Los grupos los crea la app («Oposición NN · <rol>», ver
-- app/dashboard/oposicion-generada.ts); la secuencia solo declara los pasos de cada rol.
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, instrucciones_terapeuta, secuencia_rft
)
select
  'Derivar Relaciones de Oposición', 'rft', 'oposicion', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a las claves «igual» y «contrario» ante el mismo objeto y las generaliza a dimensiones nuevas; relaciona estímulos desconocidos como contrarios de uno conocido, deriva la relación inversa (vinculación mutua) y combinando contrarios e iguales (vinculación combinatoria), y transforma funciones (si es lo contrario de la taza fría, quema). Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera.',
  'La app prepara los grupos y lleva el recorrido: siga las fases con «Empezar». Lea en voz alta la consigna que aparece arriba («¿Cuál es lo contrario de esto?», «¿Cuál quema?»…) y deje que el alumno toque. En la enseñanza, refuerce los aciertos; tras un error, la tableta deja solo la opción correcta para que la toque. En los tests no hay refuerzo ni ayudas.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Oposición * · clave enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'clave: enseñar igual y contrario'),
    jsonb_build_object('grupo', 'Oposición * · clave probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'clave: test con dimensiones nuevas'),
    jsonb_build_object('grupo', 'Oposición * · vínculo nuevo', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'vínculo: enseñar A–B'),
    jsonb_build_object('grupo', 'Oposición * · vínculo nuevo', 'fase', 'test_mutuo', 'origen', 'B', 'destino', 'A', 'nombre', 'vínculo: test mutuo B–A'),
    jsonb_build_object('grupo', 'Oposición * · vínculo nuevo', 'fase', 'transformacion_funciones', 'origen', 'A', 'destino', 'B', 'nombre', 'vínculo: test de transformación'),
    jsonb_build_object('grupo', 'Oposición * · vínculo repaso', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'A', 'nombre', 'vínculo: enseñar B–A'),
    jsonb_build_object('grupo', 'Oposición * · vínculo funciones', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'vínculo: enseñar la transformación'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'red: enseñar A–B'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'test_mutuo', 'origen', 'B', 'destino', 'A', 'nombre', 'red: test mutuo B–A'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'C', 'nombre', 'red: enseñar B–C'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'test_mutuo', 'origen', 'C', 'destino', 'B', 'nombre', 'red: test mutuo C–B'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'test_combinatorio', 'origen', 'C', 'destino', 'A', 'nombre', 'red: test combinatorio C–A'),
    jsonb_build_object('grupo', 'Oposición * · red nueva', 'fase', 'transformacion_funciones', 'origen', 'A', 'destino', 'C', 'nombre', 'red: test de transformación'),
    jsonb_build_object('grupo', 'Oposición * · red repaso A–B', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'A', 'nombre', 'red: enseñar B–A'),
    jsonb_build_object('grupo', 'Oposición * · red repaso B–C', 'fase', 'entrenamiento', 'origen', 'C', 'destino', 'B', 'nombre', 'red: enseñar C–B'),
    jsonb_build_object('grupo', 'Oposición * · red puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente: enseñar A–B con imágenes'),
    jsonb_build_object('grupo', 'Oposición * · red puente', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'C', 'nombre', 'puente: enseñar B–C con imágenes'),
    jsonb_build_object('grupo', 'Oposición * · red puente', 'fase', 'entrenamiento', 'origen', 'C', 'destino', 'A', 'nombre', 'puente: enseñar C–A con imágenes'),
    jsonb_build_object('grupo', 'Oposición * · red funciones', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'C', 'nombre', 'red: enseñar la transformación')
  )
from dominios_curriculo d where d.id = '4cbc44c7-c938-438b-b5fd-aa01ea893695'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones de Oposición');

-- Requisito: «Derivar Relaciones de Coordinación»
insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, '19cb1815-6ea0-4b83-b233-0cacc266e2f3' from programas_base p
where p.nombre = 'Derivar Relaciones de Oposición'
and not exists (select 1 from requisitos_programa r where r.programa_base_id = p.id and r.requisito_id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3');
