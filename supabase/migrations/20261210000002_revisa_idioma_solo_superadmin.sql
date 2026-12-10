-- Solo el superadmin asigna o quita el idioma que revisa una cuenta: la política de
-- perfiles deja a cada usuario editar su propio perfil (y al admin de la clínica, los de
-- su clínica), y sin esto cualquiera podría darse permiso de revisor
create or replace function perfiles_revisa_idioma_solo_superadmin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.revisa_idioma is distinct from old.revisa_idioma
     and auth.uid() is not null
     and coalesce(auth_rol()::text, '') <> 'superadmin' then
    raise exception 'Solo el superadmin puede asignar el idioma que revisa una cuenta';
  end if;
  return new;
end
$$;
drop trigger if exists perfiles_revisa_idioma_solo_superadmin on perfiles;
create trigger perfiles_revisa_idioma_solo_superadmin before update of revisa_idioma on perfiles
  for each row execute function perfiles_revisa_idioma_solo_superadmin();

create or replace function perfiles_revisa_idioma_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.revisa_idioma is not null and auth.uid() is not null and coalesce(auth_rol()::text, '') <> 'superadmin' then
    new.revisa_idioma := null;
  end if;
  return new;
end
$$;
drop trigger if exists perfiles_revisa_idioma_insert on perfiles;
create trigger perfiles_revisa_idioma_insert before insert on perfiles
  for each row execute function perfiles_revisa_idioma_insert();
