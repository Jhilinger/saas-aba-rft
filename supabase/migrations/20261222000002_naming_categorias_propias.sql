-- Categorías propias en el Naming (usuario, 2026-12-22): cualquier terapeuta crea una categoría
-- nueva, para todo el centro o solo para un alumno. Es un programa base del centro (clinica_id,
-- visibilidad «clinica») con la configuración de un Naming de la app, en el grupo nuevo
-- «Categorías propias». alumno_id: solo para ese alumno (null = todo el centro). Las crea el
-- servidor tras comprobar el acceso (sets-actions / categorias-actions).
begin;
alter table programas_base add column alumno_id uuid references alumnos(id) on delete cascade;
create index programas_base_alumno_idx on programas_base (alumno_id) where alumno_id is not null;
insert into dominios_curriculo (nivel, numero, nombre) values (2, 8, 'Categorías propias');
commit;
