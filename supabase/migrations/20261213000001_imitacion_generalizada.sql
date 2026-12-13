-- «Imitación Generalizada» (1.2.0): un programa con fases que lleva la app (decidido con el
-- usuario el 2026-12-13). Fases: acciones con objetos, motricidad gruesa, motricidad fina,
-- orofacial, secuencias de 2 y de 3 movimientos y generalización (otra persona, otro sitio).
-- Cada fase empieza con un sondeo de 5 modelos nuevos (4 de 5 a la primera la supera); si no,
-- se enseña un conjunto de 3 (90 % en 2 bloques) y se vuelve a sondear con modelos nuevos. La
-- imitación generaliza dentro de cada topografía y no entre ellas (Baer, Peterson y Sherman, 1967;
-- Garcia, Baer y Firestone, 1971), por eso se sondea en cada fase.
-- Banco de modelos en tres capas: común (aquí), de la clínica y de un alumno.
-- Sustituye a 1.2.1–1.2.4 y a «Imitar Movimientos Orofaciales» (2.1.1). Las copias en los PEI no
-- se tocan.
begin;

create table if not exists modelos_banco (
  id uuid primary key default gen_random_uuid(),
  banco text not null,
  fase text not null,
  nombre text not null,
  orden integer not null default 1000,
  clinica_id uuid references clinicas(id) on delete cascade,
  alumno_id uuid references alumnos(id) on delete cascade,
  creado_por uuid default auth.uid(),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  check (alumno_id is null or clinica_id is not null)
);
create index if not exists modelos_banco_banco_idx on modelos_banco (banco, fase) where activo;

alter table modelos_banco enable row level security;

create policy modelos_banco_select on modelos_banco for select to authenticated
  using (
    auth_rol() = 'superadmin'
    or clinica_id is null
    or (clinica_id = auth_clinica_id() and (alumno_id is null or puede_acceder_alumno(alumno_id)))
  );
create policy modelos_banco_insert on modelos_banco for insert to authenticated
  with check (
    clinica_id = auth_clinica_id() and auth_puede_disenar()
    and (alumno_id is null or puede_acceder_alumno(alumno_id))
  );
create policy modelos_banco_update on modelos_banco for update to authenticated
  using (clinica_id = auth_clinica_id() and auth_puede_disenar());

-- Qué modelo del banco es cada estímulo, en qué paso de las fases va cada conjunto y qué modelos
-- se han descartado para un alumno («No tengo este objeto»)
alter table estimulos_alumno add column if not exists modelo_id uuid references modelos_banco(id) on delete set null;
alter table conjuntos_estimulos_alumno add column if not exists paso jsonb;
alter table programas_alumno add column if not exists modelos_descartados uuid[] not null default '{}';

-- Banco común, de más fácil a más difícil dentro de cada fase
insert into modelos_banco (banco, fase, nombre, orden)
select 'imitacion', f, n, o from (values
  ('objetos', 'Empujar un coche de juguete', 1),
  ('objetos', 'Meter una pelota en un cubo', 2),
  ('objetos', 'Golpear un tambor con la mano', 3),
  ('objetos', 'Agitar una maraca o un sonajero', 4),
  ('objetos', 'Hacer rodar una pelota por la mesa', 5),
  ('objetos', 'Poner un bloque encima de otro', 6),
  ('objetos', 'Abrazar un peluche', 7),
  ('objetos', 'Meter una pieza en una caja', 8),
  ('objetos', 'Ponerse un gorro', 9),
  ('objetos', 'Apretar un muñeco que suena', 10),
  ('objetos', 'Llevarse un teléfono de juguete a la oreja', 11),
  ('objetos', 'Beber de un vaso vacío', 12),
  ('objetos', 'Peinarse con un peine', 13),
  ('objetos', 'Golpear con un martillo de juguete', 14),
  ('objetos', 'Agitar una campana', 15),
  ('objetos', 'Dar de comer a un muñeco con una cuchara', 16),
  ('objetos', 'Hacer volar un avión de juguete', 17),
  ('objetos', 'Pasar una esponja por la mesa', 18),
  ('objetos', 'Ponerse unas gafas', 19),
  ('objetos', 'Tapar una caja con su tapa', 20),
  ('gruesa', 'Aplaudir', 1),
  ('gruesa', 'Levantar los brazos', 2),
  ('gruesa', 'Golpear la mesa con las manos', 3),
  ('gruesa', 'Tocarse la cabeza', 4),
  ('gruesa', 'Tocarse la barriga', 5),
  ('gruesa', 'Decir adiós con la mano', 6),
  ('gruesa', 'Pisar fuerte', 7),
  ('gruesa', 'Ponerse las manos en la cintura', 8),
  ('gruesa', 'Tocarse las rodillas', 9),
  ('gruesa', 'Saltar', 10),
  ('gruesa', 'Abrir los brazos en cruz', 11),
  ('gruesa', 'Tocarse los pies', 12),
  ('gruesa', 'Agacharse', 13),
  ('gruesa', 'Mover los brazos como alas', 14),
  ('gruesa', 'Tocarse los hombros', 15),
  ('gruesa', 'Marchar en el sitio', 16),
  ('gruesa', 'Dar una vuelta', 17),
  ('gruesa', 'Levantar una pierna', 18),
  ('gruesa', 'Taparse los ojos con las manos', 19),
  ('gruesa', 'Tocarse las orejas', 20),
  ('fina', 'Abrir y cerrar las manos', 1),
  ('fina', 'Juntar las manos', 2),
  ('fina', 'Frotarse las manos', 3),
  ('fina', 'Cerrar el puño', 4),
  ('fina', 'Señalar con el dedo índice', 5),
  ('fina', 'Pulgar arriba', 6),
  ('fina', 'Golpear la mesa con un dedo', 7),
  ('fina', 'Mover los dedos como si tocara el piano', 8),
  ('fina', 'Chocar los puños', 9),
  ('fina', 'Girar las muñecas', 10),
  ('fina', 'Entrelazar los dedos', 11),
  ('fina', 'Enseñar dos dedos', 12),
  ('fina', 'Hacer círculos con un dedo en la mesa', 13),
  ('fina', 'Pinza: juntar el índice y el pulgar', 14),
  ('fina', 'Llamar con el índice («ven»)', 15),
  ('fina', 'Hacer «OK» con los dedos', 16),
  ('fina', 'Cruzar los dedos', 17),
  ('fina', 'Esconder los pulgares dentro del puño', 18),
  ('fina', 'Tocar el pulgar con cada dedo', 19),
  ('fina', 'Mover solo el dedo meñique', 20),
  ('orofacial', 'Abrir la boca', 1),
  ('orofacial', 'Sonreír', 2),
  ('orofacial', 'Sacar la lengua', 3),
  ('orofacial', 'Soplar', 4),
  ('orofacial', 'Hacer morros (beso)', 5),
  ('orofacial', 'Cerrar los ojos', 6),
  ('orofacial', 'Inflar los mofletes', 7),
  ('orofacial', 'Enseñar los dientes', 8),
  ('orofacial', 'Hacer vibrar los labios (pedorreta)', 9),
  ('orofacial', 'Lamerse los labios', 10),
  ('orofacial', 'Mover la lengua de un lado a otro', 11),
  ('orofacial', 'Tocarse el labio de arriba con la lengua', 12),
  ('orofacial', 'Chasquear la lengua', 13),
  ('orofacial', 'Fruncir el ceño', 14),
  ('orofacial', 'Guiñar un ojo', 15)
) as v(f, n, o)
where not exists (select 1 from modelos_banco where banco = 'imitacion' and clinica_id is null);

-- El programa
insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04', 'Imitación Generalizada', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  'Ante «Haz esto», el alumno imita a la primera modelos que nunca ha visto: acciones con objetos, movimientos gruesos, de manos y dedos y de la cara y la boca, secuencias de 2 y 3 movimientos y, al final, con otra persona como modelo y en otro sitio. Criterio de cada fase: 4 de 5 modelos nuevos a la primera, sin ayudas.',
  '- Objetos de juego para la fase 1 (coche, pelota, cubo, tambor, peluche…). Si no tiene alguno, pulse «No tengo este objeto» y la app lo cambia por otro.
- Para el resto, nada: solo el cuerpo del terapeuta, frente al alumno.
- Reforzadores identificados en la evaluación de preferencias.',
  'La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
1. Sondeo (al empezar cada fase y tras dominar un conjunto): 5 modelos nuevos, cada uno una vez. Capte su atención, diga «Haz esto» y haga el modelo. Sin ayudas y sin refuerzo por la respuesta (puede reforzar estar sentado y atento). Cuenta solo si lo imita a la primera. Con 4 de 5, la fase está superada y se pasa a la siguiente.
2. Enseñar: 3 modelos mezclados al azar. Refuerce enseguida cada imitación; tras un error, repita el modelo con la ayuda necesaria y retírela en los ensayos siguientes. Criterio: 90 % en 2 bloques seguidos; después, nuevo sondeo con otros modelos.
3. Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece «Enseñar uno a uno»: un modelo solo en ensayos seguidos, después dos alternados y después de nuevo los tres.
Lados del cuerpo: si el modelo usa un solo lado (levantar una pierna), vale con cualquiera.
Generalización (última fase): que haga de modelo otra persona (otro terapeuta, un familiar) o en otro sitio, y sin decir «Haz esto» antes: solo «Mira» o nada.
Modelos propios: quien diseña puede añadir modelos para la clínica o para este alumno; la app los usa como los del banco.',
  '- Modelado: repetir el modelo más despacio o exagerado
- Gestual: señalar la parte del cuerpo o el objeto
- Física parcial: guiar levemente la mano o el brazo
- Física total: guiar completamente el movimiento (mano sobre mano)
- En los sondeos, ninguna ayuda.'
from dominios_curriculo d where d.id = '8eb6f4ef-4133-42ea-9d63-dcd2bff2f854'
and not exists (select 1 from programas_base where id = '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04');

-- Dependientes de los antiguos pasan a requerir el nuevo; «Imitar Vocales» también
with antiguos(id) as (values
  ('bd76459f-ba81-45a7-9581-473de51bffbb'::uuid),
  ('b33f889c-4741-4eef-947e-aaefe5b497cc'::uuid),
  ('3e5c0222-97af-4232-bd4f-cfd00963e911'::uuid),
  ('457d70df-e3b1-4041-9206-3d8085263463'::uuid),
  ('9d48ace2-3351-4b9a-8d24-57b0264ed3d5'::uuid)
)
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct x.pid, '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04'::uuid from (
  select r.programa_base_id as pid from requisitos_programa r where r.requisito_id in (select id from antiguos)
  union select 'b277082c-7578-4f2e-ae5c-7202d06e738c'::uuid
) x
where x.pid not in (select id from antiguos)
  and not exists (select 1 from requisitos_programa y where y.programa_base_id = x.pid and y.requisito_id = '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04');

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct item_id, '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04'::uuid from evaluacion_item_programas
where programa_base_id in ('bd76459f-ba81-45a7-9581-473de51bffbb', 'b33f889c-4741-4eef-947e-aaefe5b497cc', '3e5c0222-97af-4232-bd4f-cfd00963e911', '457d70df-e3b1-4041-9206-3d8085263463', '9d48ace2-3351-4b9a-8d24-57b0264ed3d5')
on conflict do nothing;

delete from requisitos_programa
where requisito_id in ('bd76459f-ba81-45a7-9581-473de51bffbb', 'b33f889c-4741-4eef-947e-aaefe5b497cc', '3e5c0222-97af-4232-bd4f-cfd00963e911', '457d70df-e3b1-4041-9206-3d8085263463', '9d48ace2-3351-4b9a-8d24-57b0264ed3d5')
   or programa_base_id in ('bd76459f-ba81-45a7-9581-473de51bffbb', 'b33f889c-4741-4eef-947e-aaefe5b497cc', '3e5c0222-97af-4232-bd4f-cfd00963e911', '457d70df-e3b1-4041-9206-3d8085263463', '9d48ace2-3351-4b9a-8d24-57b0264ed3d5');

update programas_base set activo = false
where id in ('bd76459f-ba81-45a7-9581-473de51bffbb', 'b33f889c-4741-4eef-947e-aaefe5b497cc', '3e5c0222-97af-4232-bd4f-cfd00963e911', '457d70df-e3b1-4041-9206-3d8085263463', '9d48ace2-3351-4b9a-8d24-57b0264ed3d5');

commit;
