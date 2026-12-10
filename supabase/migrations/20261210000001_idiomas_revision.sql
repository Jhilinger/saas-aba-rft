-- Idiomas, fase 2 (2026-12-10): revisión de traducciones por un profesional del país

-- 1. Cada traducción es un texto suelto: una columna de texto («nombre») o un texto dentro
--    de un campo jsonb («secuencia_rft/3/nombre»). Se guarda el original en castellano que
--    se tradujo: si el original cambia, la traducción queda desactualizada y no se usa.
alter table traducciones add column if not exists original text;

-- 2. Revisores: cualquier cuenta a la que el superadmin asigne un idioma lo puede revisar
alter table perfiles add column if not exists revisa_idioma text;

create or replace function auth_revisa_idioma() returns text
language sql stable security definer set search_path = public as $$
  select revisa_idioma from perfiles where id = auth.uid()
$$;

drop policy if exists traducciones_insert on traducciones;
drop policy if exists traducciones_update on traducciones;
drop policy if exists traducciones_delete on traducciones;
create policy traducciones_insert on traducciones for insert to authenticated
  with check (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma());
create policy traducciones_update on traducciones for update to authenticated
  using (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma())
  with check (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma());
create policy traducciones_delete on traducciones for delete to authenticated
  using (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma());

-- 3. Estado de revisión de cada programa en cada idioma
create table if not exists revision_programas (
  programa_base_id uuid not null references programas_base(id) on delete cascade,
  idioma text not null,
  revisado boolean not null default false,
  revisado_por uuid references perfiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (programa_base_id, idioma)
);
alter table revision_programas enable row level security;
create policy revision_programas_select on revision_programas for select to authenticated using (true);
create policy revision_programas_insert on revision_programas for insert to authenticated
  with check (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma());
create policy revision_programas_update on revision_programas for update to authenticated
  using (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma())
  with check (auth_rol() = 'superadmin' or idioma = auth_revisa_idioma());

-- 4. Programas que hay que ADAPTAR (no traducir): en otro idioma no se pueden añadir al
--    PEI hasta que el revisor marque el programa como revisado
alter table programas_base add column if not exists requiere_adaptacion boolean not null default false;
update programas_base set requiere_adaptacion = true
where dominio_id = (select id from dominios_curriculo where codigo = '2.4')
   or nombre ~* '^(imitar palabras|completar frases y refranes|comprender expresiones hechas|comprender refranes|detectar iron|monedas y billetes|naming: )';

-- 5. Una traducción nueva o cambiada del programa avisa a sus copias («Actualizar desde
--    la plantilla»), como cuando se edita el programa en castellano
create or replace function traducciones_marcar_programa() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tabla = 'programas_base' then
    update programas_base set contenido_actualizado_at = now() where id::text = new.fila_id;
  end if;
  return new;
end
$$;
drop trigger if exists traducciones_marcar_programa on traducciones;
create trigger traducciones_marcar_programa after insert or update on traducciones
  for each row execute function traducciones_marcar_programa();
