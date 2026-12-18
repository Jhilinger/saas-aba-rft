-- Reglas de acceso rápidas para los datos ABA (conjuntos, estímulos, bloques y ensayos).
--
-- Antes cada política subía por la cadena ensayo → bloque → conjunto → programa → alumno
-- con subconsultas, y cada tabla de la cadena volvía a aplicar su propia política: unas
-- 200 subconsultas por lectura, que se cortaban por tiempo (statement timeout) al leer
-- las fases de un alumno. Ahora unas funciones SECURITY DEFINER calculan una sola vez los
-- ids a los que se tiene acceso, sin RLS anidada.
--
-- Se quitan las ramas de alumno_familia (sin perfil de familias desde 2026-12-03).
-- Se conservan los permisos de escritura: superadmin, terapeuta y clinica_admin con
-- acceso al alumno; el terapeuta, además, en los bloques que ha registrado él.

-- ── Conjuntos de ids accesibles (para SELECT: se calculan una vez por consulta) ──

create or replace function public.programas_alumno_accesibles()
returns setof uuid
language sql stable security definer
set search_path to 'public'
as $$
  select pa.id
  from programas_alumno pa
  join alumnos a on a.id = pa.alumno_id
  where a.clinica_id = auth_clinica_id()
    and (
      auth_rol() = 'clinica_admin'
      or exists (
        select 1 from alumno_terapeuta at
        where at.alumno_id = a.id and at.terapeuta_id = auth.uid()
      )
    );
$$;

create or replace function public.conjuntos_alumno_accesibles()
returns setof uuid
language sql stable security definer
set search_path to 'public'
as $$
  select cea.id
  from conjuntos_estimulos_alumno cea
  where cea.programa_alumno_id in (select programas_alumno_accesibles());
$$;

create or replace function public.bloques_ensayo_accesibles()
returns setof uuid
language sql stable security definer
set search_path to 'public'
as $$
  select be.id
  from bloques_ensayo be
  where be.conjunto_id in (select conjuntos_alumno_accesibles());
$$;

-- ── Comprobaciones por fila (para escribir y borrar: pocas filas cada vez) ──

create or replace function public.puede_acceder_conjunto(p_conjunto_id uuid)
returns boolean
language sql stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1
    from conjuntos_estimulos_alumno cea
    join programas_alumno pa on pa.id = cea.programa_alumno_id
    where cea.id = p_conjunto_id and puede_acceder_alumno(pa.alumno_id)
  );
$$;

create or replace function public.puede_acceder_bloque(p_bloque_id uuid)
returns boolean
language sql stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1
    from bloques_ensayo be
    join conjuntos_estimulos_alumno cea on cea.id = be.conjunto_id
    join programas_alumno pa on pa.id = cea.programa_alumno_id
    where be.id = p_bloque_id and puede_acceder_alumno(pa.alumno_id)
  );
$$;

create or replace function public.es_bloque_propio(p_bloque_id uuid)
returns boolean
language sql stable security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from bloques_ensayo be
    where be.id = p_bloque_id and be.terapeuta_id = auth.uid()
  );
$$;

revoke execute on function public.programas_alumno_accesibles() from anon;
revoke execute on function public.conjuntos_alumno_accesibles() from anon;
revoke execute on function public.bloques_ensayo_accesibles() from anon;
revoke execute on function public.puede_acceder_conjunto(uuid) from anon;
revoke execute on function public.puede_acceder_bloque(uuid) from anon;
revoke execute on function public.es_bloque_propio(uuid) from anon;

-- ── conjuntos_estimulos_alumno ──

drop policy if exists conjuntos_alumno_select on public.conjuntos_estimulos_alumno;
create policy conjuntos_alumno_select on public.conjuntos_estimulos_alumno
  for select using (
    (select auth_rol()) = 'superadmin'
    or programa_alumno_id in (select programas_alumno_accesibles())
  );

drop policy if exists conjuntos_alumno_write on public.conjuntos_estimulos_alumno;
create policy conjuntos_alumno_write on public.conjuntos_estimulos_alumno
  for insert with check (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and programa_alumno_id in (select programas_alumno_accesibles())
  );

drop policy if exists conjuntos_alumno_update on public.conjuntos_estimulos_alumno;
create policy conjuntos_alumno_update on public.conjuntos_estimulos_alumno
  for update using (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and programa_alumno_id in (select programas_alumno_accesibles())
  );

drop policy if exists conjuntos_alumno_delete on public.conjuntos_estimulos_alumno;
create policy conjuntos_alumno_delete on public.conjuntos_estimulos_alumno
  for delete using (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and programa_alumno_id in (select programas_alumno_accesibles())
  );

-- ── estimulos_alumno ──

drop policy if exists estimulos_alumno_select on public.estimulos_alumno;
create policy estimulos_alumno_select on public.estimulos_alumno
  for select using (
    (select auth_rol()) = 'superadmin'
    or conjunto_id in (select conjuntos_alumno_accesibles())
  );

drop policy if exists estimulos_alumno_write on public.estimulos_alumno;
create policy estimulos_alumno_write on public.estimulos_alumno
  for insert with check (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and puede_acceder_conjunto(conjunto_id)
  );

drop policy if exists estimulos_alumno_delete on public.estimulos_alumno;
create policy estimulos_alumno_delete on public.estimulos_alumno
  for delete using (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and conjunto_id in (select conjuntos_alumno_accesibles())
  );

-- ── bloques_ensayo ──

drop policy if exists bloques_select on public.bloques_ensayo;
create policy bloques_select on public.bloques_ensayo
  for select using (
    (select auth_rol()) = 'superadmin'
    or conjunto_id in (select conjuntos_alumno_accesibles())
  );

drop policy if exists bloques_ensayo_insert_amplio on public.bloques_ensayo;
create policy bloques_ensayo_insert_amplio on public.bloques_ensayo
  for insert with check (
    (select auth_rol()) = 'superadmin'
    or (
      (select auth_rol()) in ('terapeuta', 'clinica_admin')
      and puede_acceder_conjunto(conjunto_id)
    )
  );
-- bloques_write (terapeuta_id = auth.uid()) no se toca: no tiene subconsultas.

-- ── ensayos_aba_detalle ──

drop policy if exists detalle_select on public.ensayos_aba_detalle;
create policy detalle_select on public.ensayos_aba_detalle
  for select using (
    (select auth_rol()) = 'superadmin'
    or bloque_id in (select bloques_ensayo_accesibles())
  );

drop policy if exists detalle_write on public.ensayos_aba_detalle;
create policy detalle_write on public.ensayos_aba_detalle
  for insert with check (
    (select auth_rol()) in ('superadmin', 'terapeuta')
    and es_bloque_propio(bloque_id)
  );

drop policy if exists ensayos_aba_detalle_insert_amplio on public.ensayos_aba_detalle;
create policy ensayos_aba_detalle_insert_amplio on public.ensayos_aba_detalle
  for insert with check (
    (select auth_rol()) = 'superadmin'
    or (
      (select auth_rol()) in ('terapeuta', 'clinica_admin')
      and puede_acceder_bloque(bloque_id)
    )
  );

drop policy if exists detalle_delete on public.ensayos_aba_detalle;
create policy detalle_delete on public.ensayos_aba_detalle
  for delete using (
    (select auth_rol()) in ('superadmin', 'terapeuta', 'clinica_admin')
    and bloque_id in (select bloques_ensayo_accesibles())
  );
