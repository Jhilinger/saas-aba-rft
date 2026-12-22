-- Banco del centro en Naming (usuario, 2026-12-22): cada terapeuta puede editar (nombre y fotos) y
-- quitar los ítems que subió él, sin pedírselo a quien diseña. Quien diseña puede con todos.
-- Ocultar imágenes de la app sigue siendo solo de quien diseña.
begin;
drop policy naming_banco_centro_delete on naming_banco_centro;
create policy naming_banco_centro_delete on naming_banco_centro for delete to authenticated
  using (clinica_id = auth_clinica_id() and (auth_puede_disenar() or created_by = auth.uid()));
create policy naming_banco_centro_update on naming_banco_centro for update to authenticated
  using (clinica_id = auth_clinica_id() and (auth_puede_disenar() or created_by = auth.uid()))
  with check (clinica_id = auth_clinica_id());
grant update (nombre, concepto_imagen) on naming_banco_centro to authenticated;
commit;
