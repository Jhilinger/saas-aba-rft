-- Sets del terapeuta en Naming (usuario, 2026-12-21): cualquier terapeuta del centro puede subir
-- ítems (con sus 4 fotos) al banco de la categoría, aunque no diseñe. Quitar ítems del banco y
-- ocultar imágenes de la app sigue siendo de quien diseña.
begin;
drop policy naming_banco_centro_insert on naming_banco_centro;
create policy naming_banco_centro_insert on naming_banco_centro for insert to authenticated
  with check (clinica_id = auth_clinica_id() and created_by = auth.uid());
commit;
