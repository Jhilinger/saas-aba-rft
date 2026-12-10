-- Idiomas (decidido con el usuario el 2026-12-10)
-- 1. Cada clínica trabaja en un idioma; el castellano de España es el de partida.
-- 2. El contenido del currículo base sigue en castellano en sus columnas; las demás
--    versiones van en «traducciones» (una fila por tabla, fila, campo e idioma). Lo que
--    no esté traducido se muestra en castellano.
-- 3. Al copiar un programa al PEI, sus textos se copian ya en el idioma de la clínica.
--    Las traducciones las revisa un profesional del país («revisado»).

alter table clinicas add column if not exists idioma text not null default 'es-ES';

create table if not exists traducciones (
  tabla text not null,
  fila_id text not null, -- id de la fila (uuid, o el número en niveles_curriculo)
  campo text not null,
  idioma text not null,
  texto text not null,
  revisado boolean not null default false,
  revisado_por uuid references perfiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (tabla, fila_id, campo, idioma)
);

create index if not exists traducciones_idioma_tabla on traducciones (idioma, tabla);

alter table traducciones enable row level security;

create policy traducciones_select on traducciones for select to authenticated using (true);
create policy traducciones_insert on traducciones for insert to authenticated with check (auth_rol() = 'superadmin');
create policy traducciones_update on traducciones for update to authenticated using (auth_rol() = 'superadmin') with check (auth_rol() = 'superadmin');
create policy traducciones_delete on traducciones for delete to authenticated using (auth_rol() = 'superadmin');
