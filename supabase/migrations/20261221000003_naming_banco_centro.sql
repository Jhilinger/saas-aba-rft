-- Banco del centro en Naming (decidido con el usuario el 2026-12-21; maqueta «Naming: elegir el set
-- y banco del centro»): cada centro añade estímulos propios a una categoría (foto subida o imagen
-- de la biblioteca), que usan todos sus alumnos, y oculta las imágenes de la app que no quiera.
-- Lo cambia quien diseña; lo ven todos los del centro.
-- Además, subir una foto solo para un alumno deja de pedir permiso de diseño: basta con ser del
-- centro (el acceso al alumno lo comprueban las políticas de sus programas). Borrar imágenes del
-- centro sigue siendo de quien diseña.
begin;

create table naming_banco_centro (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references clinicas(id) on delete cascade,
  programa_base_id uuid not null references programas_base(id) on delete cascade,
  nombre text not null check (length(trim(nombre)) between 1 and 40),
  concepto_imagen text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create unique index naming_banco_centro_nombre_idx on naming_banco_centro (clinica_id, programa_base_id, lower(nombre));

create table naming_ocultos_centro (
  clinica_id uuid not null references clinicas(id) on delete cascade,
  clase_base_id uuid not null references clases_rft_base(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (clinica_id, clase_base_id)
);

alter table naming_banco_centro enable row level security;
alter table naming_ocultos_centro enable row level security;

create policy naming_banco_centro_select on naming_banco_centro for select to authenticated
  using (clinica_id = auth_clinica_id() or auth_rol() = 'superadmin');
create policy naming_banco_centro_insert on naming_banco_centro for insert to authenticated
  with check (clinica_id = auth_clinica_id() and auth_puede_disenar());
create policy naming_banco_centro_delete on naming_banco_centro for delete to authenticated
  using (clinica_id = auth_clinica_id() and auth_puede_disenar());

create policy naming_ocultos_centro_select on naming_ocultos_centro for select to authenticated
  using (clinica_id = auth_clinica_id() or auth_rol() = 'superadmin');
create policy naming_ocultos_centro_insert on naming_ocultos_centro for insert to authenticated
  with check (clinica_id = auth_clinica_id() and auth_puede_disenar());
create policy naming_ocultos_centro_delete on naming_ocultos_centro for delete to authenticated
  using (clinica_id = auth_clinica_id() and auth_puede_disenar());

grant select, insert, delete on naming_banco_centro, naming_ocultos_centro to authenticated;

-- Subir imágenes propias: cualquiera del centro (antes, solo quien diseña)
drop policy biblioteca_imagenes_insert_clinica on biblioteca_imagenes;
create policy biblioteca_imagenes_insert_clinica on biblioteca_imagenes for insert to authenticated
  with check (clinica_id = auth_clinica_id());
drop policy imagenes_clinica_insert on storage.objects;
create policy imagenes_clinica_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'imagenes-clinica' and (storage.foldername(name))[1] = auth_clinica_id()::text);
commit;
