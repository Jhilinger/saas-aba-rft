-- Naming con el formato de Feder, Luciano y Ruiz (2015) (decidido con el usuario el
-- 2026-12-09): sets que genera la app («Naming NN · probar oyente | enseñar oyente |
-- hablante | probar naming»). Las clases del programa base son el banco de objetos de la
-- categoría: las copias nuevas no las copian. Criterio 83 %: 5 de 6 en las pruebas.
begin;

-- Objetos que el alumno ya conoce (los marca el terapeuta): no salen en las pruebas
alter table programas_alumno add column if not exists naming_conocidos text[] not null default '{}';

update programas_base set
  secuencia_rft = jsonb_build_array(
    jsonb_build_object('grupo', 'Naming * · probar oyente', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test de oyente: objetos nuevos, presentados una vez'),
    jsonb_build_object('grupo', 'Naming * · enseñar oyente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar oyente: presentar, pedir enseguida y más tarde'),
    jsonb_build_object('grupo', 'Naming * · hablante', 'fase', 'entrenamiento', 'origen', 'B', 'destino', 'A', 'nombre', 'hablante: «¿Qué es esto?»'),
    jsonb_build_object('grupo', 'Naming * · probar naming', 'fase', 'generalizacion', 'origen', 'B', 'destino', 'A', 'nombre', 'test de naming: objetos nuevos, presentados una vez')
  ),
  porcentaje_dominio = 83,
  bloques_para_dominio = 2,
  cruzar_formas = false
where dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' and activo and clinica_id is null
  and id not in ('8d082d39-7314-4440-8182-20be736cbbb9', '8976c6de-cab4-4895-b5ea-48a84d9c3854');

commit;
