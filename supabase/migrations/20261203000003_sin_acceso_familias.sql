-- Sin perfil para familias (decidido con el usuario el 2026-12-03): las familias no
-- entran en la aplicación; reciben informes y gráficos impresos a través de los
-- terapeutas. Se quitan las políticas que solo daban acceso a familias. Las tablas
-- (alumno_familia, observaciones_familia), la columna visible_familia y las funciones
-- familia_alumnos()/familia_clinicas() se dejan: algunas políticas mixtas las nombran y,
-- sin usuarios de familia, ya no dan acceso a nadie.
begin;
drop policy if exists bloques_duracion_familia on bloques_duracion;
drop policy if exists bloques_intervalo_familia on bloques_intervalo;
drop policy if exists bloques_latencia_familia on bloques_latencia;
drop policy if exists bloques_tasa_familia on bloques_tasa;
drop policy if exists registros_abc_familia on registros_abc;
drop policy if exists clinicas_select_familia on clinicas;
drop policy if exists dominio_rft_fases_select_familia on dominio_rft_fases;
drop policy if exists informes_select_familia on informes;
drop policy if exists observaciones_insert_familia on observaciones_familia;
drop policy if exists programas_alumno_familia_select on programas_alumno;
drop policy if exists programas_base_select_familia on programas_base;
commit;
