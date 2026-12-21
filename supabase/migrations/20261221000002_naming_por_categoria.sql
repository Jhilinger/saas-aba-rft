-- Un Naming por categoría (decidido con el usuario el 2026-12-21, tras probar la app con otros
-- terapeutas: echaban en falta enseñar cada categoría por separado).
--   · «Aprender a Nombrar» (genérico) se retira; lo que lo pedía pide ahora Naming: Alimentos.
--   · Vuelven los «Naming: X» retirados el 2026-12-14 (siguen con su banco). Dibujos Animados no:
--     su banco no tiene imágenes.
--   · Naming de Acciones (a1c3…) se retira: vuelve «Naming: Acciones» (3a6a…), con su banco.
--     Naming de Características pasa a ser «Naming: Estados» (su banco son los estados de R12);
--     Colores y Formas, programas propios. Naming de Funciones pasa a «Naming: Funciones».
--   · Los dominios del nivel Naming son los grupos de categorías (subtítulos del área).
--   · Ajustes y textos de los recuperados, los del formato actual (los de Aprender a Nombrar).
begin;

-- Grupos de categorías: los dominios N1–N4 se renombran y se añaden N5–N7
update dominios_curriculo set nombre = 'Personas y preferidos' where nivel = 2 and numero = 1;
update dominios_curriculo set nombre = 'Cosas de casa' where nivel = 2 and numero = 2;
update dominios_curriculo set nombre = 'Seres vivos' where nivel = 2 and numero = 3;
update dominios_curriculo set nombre = 'Cuerpo y emociones' where nivel = 2 and numero = 4;
insert into dominios_curriculo (nivel, numero, nombre) values
  (2, 5, 'Escuela y mundo'),
  (2, 6, 'Características'),
  (2, 7, 'Acciones y funciones');
delete from traducciones where tabla = 'dominios_curriculo' and fila_id in (select id::text from dominios_curriculo where nivel = 2);

-- Programas por grupo, en orden
create temp table _cat(id uuid primary key, grupo int, orden int) on commit drop;
insert into _cat values
  ('336165f2-1beb-47cd-a41a-adddc31c7c55', 1, 1),  -- Personas Conocidas
  ('5e1f80c4-ea8f-4863-aa27-7f5e86636e96', 1, 2),  -- Estímulos Preferidos
  ('633849a9-1cb1-4d6b-871c-ba1da7f99fe9', 2, 1),  -- Alimentos
  ('62b61cce-c938-4884-9128-8f3c49e4dd8f', 2, 2),  -- Prendas de Vestir
  ('f5f0bfe1-c2bf-4379-bb4d-eb05739a1b0f', 2, 3),  -- Utensilios de Cocina
  ('7ac1e227-b40a-462a-8fce-303e3f3126af', 2, 4),  -- Muebles
  ('1a044edb-5ea2-40a9-9d2f-cf7a76788746', 2, 5),  -- Dependencias de una Casa
  ('6af1996f-cc91-496f-ac41-448b58b814e8', 2, 6),  -- Electrodomésticos
  ('3b74cbec-bc4d-4491-bdac-20342b2edade', 2, 7),  -- Herramientas
  ('e86a5913-2e48-4896-af9a-e458a670109e', 3, 1),  -- Animales de Granja
  ('ae667a95-72f1-498f-b407-ef10f3004e5f', 3, 2),  -- Animales Salvajes
  ('eeb3b7e4-e18b-4197-abd7-a0f81bf912d6', 3, 3),  -- Animales Marinos
  ('02c46521-4854-42d8-9dde-83559fcfe61e', 3, 4),  -- Plantas
  ('a7ea9087-5ffa-4c4b-b730-e11c0f2e3117', 4, 1),  -- Partes del Cuerpo
  ('14c526a8-fb34-4072-8c1e-6f228f98d2c4', 4, 2),  -- Emociones
  ('581da870-e773-4227-9513-23c6f66eadca', 4, 3),  -- Sensaciones Corporales
  ('d6446b8c-18ea-49f7-9202-d822ca6c5d95', 5, 1),  -- Materiales Escolares
  ('9bc81a36-199c-4d13-a94e-bdc57ac6f27d', 5, 2),  -- Vehículos
  ('b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 5, 3),  -- Números
  ('9f40ebf5-2a19-43d5-8dda-7a1e262b057d', 5, 4),  -- Instrumentos Musicales
  ('14e34e97-f0b4-4d15-9f8c-4a053b694ae9', 5, 5),  -- Deportes
  ('734b79c4-1a2c-4ad0-94f6-660304019ed3', 5, 6),  -- Profesiones
  ('b31d0c5f-4b09-4207-bcd0-3a4bd7892970', 5, 7),  -- Cuentos
  ('836b894d-52e2-4c50-8998-8f081621de61', 5, 8),  -- Climas
  ('e991c8cd-9092-47f4-8b59-fb25f853e462', 5, 9),  -- Estaciones del Año
  ('1ec35626-e554-4ef0-a4a9-11029bb469f5', 5, 10), -- Partes del Universo
  ('91925eb8-6a0e-4d01-a9a6-95b8327e67c4', 6, 1),  -- Colores
  ('df465a7d-7873-43c2-abbc-5578f114003a', 6, 2),  -- Formas (antes Figuras Geométricas)
  ('b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32', 6, 3),  -- Estados (antes Naming de Características)
  ('3a6a2ce4-3ac7-48cb-94de-db52d689617a', 7, 1),  -- Acciones
  ('c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43', 7, 2);  -- Funciones (antes Naming de Funciones)

-- Activos, en su grupo y con los ajustes del formato actual (los de Aprender a Nombrar)
update programas_base p set
  activo = true,
  dominio_id = d.id,
  orden = c.orden,
  area = 'N' || c.grupo || ' · Naming',
  ayudas_posibles = a.ayudas_posibles,
  direccion_objetivo = a.direccion_objetivo,
  alternar_ejemplares = a.alternar_ejemplares,
  requiere_adaptacion = a.requiere_adaptacion,
  secuencia_rft = a.secuencia_rft,
  contenido_actualizado_at = now()
from _cat c, dominios_curriculo d, programas_base a
where p.id = c.id and d.nivel = 2 and d.numero = c.grupo and a.id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01';

-- Textos de los recuperados (los antiguos describían el formato de entrenamiento y test mutuo)
update programas_base p set
  instrucciones_terapeuta = E'La app elige los estímulos de la categoría y lleva el recorrido: siga las fases con «Empezar».\n1. Test de oyente generalizado: se presentan tres que el alumno no conoce («Mira, esto es…») y se le piden más tarde («Toca…»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otros nuevos.\n2. Hablante: con los del test superado, «'
    || coalesce(p.consignas -> 'pasos' ->> 'test_mutuo:B→A', '¿Qué es esto?')
    || E'».\n3. Test de naming: otros nuevos, presentados una vez y nombrados más tarde.\nSi el alumno ya conoce uno, cámbielo antes de empezar el test. Puede añadir objetos del alumno con su foto: entran en el banco. Superado el naming, puede ampliar vocabulario con más estímulos de esta categoría.',
  materiales = E'- Tableta: imágenes de la categoría y fotos de objetos del alumno.\n- Fuera de la tableta: objetos reales o imágenes de la categoría, con el mismo formato (presentar una vez, pedir más tarde).'
from _cat c
where p.id = c.id and c.grupo between 1 and 5;

update programas_base set
  consignas = '{"pasos": {"test_mutuo:B→A": "¿Quién es?"}}'::jsonb,
  instrucciones_terapeuta = E'Antes de empezar, añada al menos 6 personas cercanas al alumno con su nombre y una foto (cara y hombros, fondo neutro). La app lleva el recorrido: siga las fases con «Empezar».\n1. Test de oyente generalizado: se presentan tres personas que el alumno no conoce por su nombre («Mira, esta es…») y se le piden más tarde («Toca a…»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otras.\n2. Hablante: con las del test superado, «¿Quién es?».\n3. Test de naming: otras tres, presentadas una vez y nombradas más tarde.\nFuera de la tableta, con las personas presentes y el mismo formato.',
  materiales = E'- Tableta: fotos de las personas cercanas al alumno (las añade usted).\n- Fuera de la tableta: las mismas personas.'
where id = '336165f2-1beb-47cd-a41a-adddc31c7c55';

-- Acciones: los textos de Naming de Acciones (a1c3…), que se retira
update programas_base p set
  nombre = 'Naming: Acciones',
  objetivo = n.objetivo,
  instrucciones_terapeuta = n.instrucciones_terapeuta,
  materiales = n.materiales
from programas_base n
where p.id = '3a6a2ce4-3ac7-48cb-94de-db52d689617a' and n.id = 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21';

update programas_base set
  nombre = 'Naming: Colores',
  objetivo = 'Aprende el nombre de un color a la primera: tras oírlo una sola vez, elige el color cuando se le pide (oyente) y lo dice cuando se le pregunta «¿De qué color es?» (naming), con 5 de 6 aciertos en cada test con colores nuevos.',
  instrucciones_terapeuta = E'La app elige los colores y lleva el recorrido: siga las fases con «Empezar».\n1. Test de oyente: se presentan tres colores que el alumno no conoce («Mira, esto es rojo») y se le piden más tarde («Toca el rojo»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otros nuevos.\n2. Hablante: con los del test superado, «¿De qué color es?».\n3. Test de naming: colores nuevos, presentados una vez y nombrados más tarde.\nLo que se enseña es el color, no el objeto: fuera de la tableta, use objetos distintos del mismo color.',
  materiales = E'- Tableta: colores dibujados.\n- Fuera de la tableta: varios objetos de cada color.'
where id = '91925eb8-6a0e-4d01-a9a6-95b8327e67c4';

update programas_base set
  nombre = 'Naming: Formas',
  objetivo = 'Aprende el nombre de una forma a la primera: tras oírlo una sola vez, elige la forma cuando se le pide (oyente) y la dice cuando se le pregunta «¿Qué forma es?» (naming), con 5 de 6 aciertos en cada test con formas nuevas.',
  instrucciones_terapeuta = E'La app elige las formas y lleva el recorrido: siga las fases con «Empezar».\n1. Test de oyente: se presentan tres formas que el alumno no conoce («Mira, esto es un círculo») y se le piden más tarde («Toca el círculo»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otras nuevas.\n2. Hablante: con las del test superado, «¿Qué forma es?».\n3. Test de naming: formas nuevas, presentadas una vez y nombradas más tarde.\nFuera de la tableta, use objetos distintos con la misma forma (un plato y una rueda, círculos).',
  materiales = E'- Tableta: formas dibujadas.\n- Fuera de la tableta: objetos de cada forma y formas recortadas de distintos tamaños y colores.'
where id = 'df465a7d-7873-43c2-abbc-5578f114003a';

update programas_base set
  nombre = 'Naming: Estados',
  objetivo = 'Aprende el nombre de un estado a la primera (abierto, lleno, roto…): tras oírlo una sola vez, elige lo que está así cuando se le pide (oyente) y lo dice cuando se le pregunta «¿Cómo está?» (naming), con 5 de 6 aciertos en cada test con estados nuevos.',
  instrucciones_terapeuta = E'La app elige los estados y lleva el recorrido: siga las fases con «Empezar».\n1. Test de oyente: se presentan tres estados que el alumno no conoce («Mira, está abierto») y se le piden más tarde («¿Cuál está abierto?»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otros nuevos.\n2. Hablante: con los del test superado, «¿Cómo está?».\n3. Test de naming: estados nuevos, presentados una vez y nombrados más tarde.\nLo que se enseña es el estado, no el objeto: fuera de la tableta, use objetos distintos en el mismo estado (una caja y una puerta abiertas).',
  materiales = E'- Tableta: imágenes de objetos en cada estado.\n- Fuera de la tableta: recipientes llenos y vacíos, cosas abiertas y cerradas…'
where id = 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32';

update programas_base set nombre = 'Naming: Funciones' where id = 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43';

-- Se retiran Aprender a Nombrar y Naming de Acciones (a1c3…)
update programas_base set activo = false, contenido_actualizado_at = now()
where id in ('7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21');

-- Quien pedía Aprender a Nombrar pide Naming: Alimentos
insert into requisitos_programa (programa_base_id, requisito_id)
  select programa_base_id, '633849a9-1cb1-4d6b-871c-ba1da7f99fe9' from requisitos_programa
  where requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
on conflict do nothing;
delete from requisitos_programa
where requisito_id in ('7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21')
   or programa_base_id in ('7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21');

-- Ítems de la evaluación: a la categoría que miden
insert into evaluacion_item_programas (item_id, programa_base_id)
  select i.id, x.programa::uuid from evaluacion_items i
  join (values
    ('EV-2.1-1', '633849a9-1cb1-4d6b-871c-ba1da7f99fe9'),
    ('EV-2.1-2', '633849a9-1cb1-4d6b-871c-ba1da7f99fe9'),
    ('EV-2.1-4', '3a6a2ce4-3ac7-48cb-94de-db52d689617a'),
    ('EV-2.1-5', '91925eb8-6a0e-4d01-a9a6-95b8327e67c4'),
    ('EV-2.1-5', '14c526a8-fb34-4072-8c1e-6f228f98d2c4'),
    ('EV-2.1-5', 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02'),
    ('EV-4.1-3', '14c526a8-fb34-4072-8c1e-6f228f98d2c4')
  ) x(codigo, programa) on x.codigo = i.codigo
on conflict do nothing;
delete from evaluacion_item_programas
where programa_base_id in ('7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21');

-- Copias de prueba: las de Naming de Acciones pasan a Naming: Acciones; las de Naming de
-- Características (solo con el primer set, que era de colores) a Naming: Colores
update programas_alumno set programa_base_id = '3a6a2ce4-3ac7-48cb-94de-db52d689617a', nombre = 'Naming: Acciones'
where programa_base_id = 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21';
update programas_alumno set programa_base_id = '91925eb8-6a0e-4d01-a9a6-95b8327e67c4', nombre = 'Naming: Colores'
where programa_base_id = 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32';
update programas_alumno set nombre = 'Naming: Funciones' where programa_base_id = 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43';
commit;
