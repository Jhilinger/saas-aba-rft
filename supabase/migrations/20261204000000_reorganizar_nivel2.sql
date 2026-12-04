-- Reorganización del nivel 2 (decidida con el usuario el 2026-12-03/04, a partir de
-- Luciano, Gómez-Becerra y Rodríguez-Valverde 2007 y Feder, Luciano y Ruiz 2015):
--   2.1 Igualdad → 2.2 Naming → 2.3 Coordinación → 2.4 Lectura y escritura →
--   2.5 Responder a preguntas → 2.6 Número y cálculo.
-- La fase «Abstraer la clave» sale del programa de coordinación a un programa propio de
-- igualdad; el de coordinación queda con vínculo mutuo, combinatorio y transformación.
-- Los dominios conservan su id (las referencias no cambian); se borran 2.4 y 2.5 antiguos.

begin;

-- Ids de los dominios (se conservan)
--   5005bcc7 2.1 Abstracción de claves  → 2.1 Igualdad
--   134dc014 2.3 Vinculación mutua (Naming) → 2.2 Naming
--   7e5bda56 2.2 Vinculación mutua      → 2.3 Coordinación
--   33a2ab49 2.6 Lectura y escritura    → 2.4
--   4215c936 2.7 Responder a preguntas  → 2.5
--   8a7cd2f8 2.8 Número y cálculo       → 2.6
--   b05339d2 2.4 Vinculación combinatoria y 4cd8ec3d 2.5 Transformación: se borran

-- 1. Números provisionales para no chocar con unique (nivel, numero)
update dominios_curriculo set numero = numero + 100 where nivel = 2;

-- 2. Nuevo programa de igualdad: copia del de coordinación solo con los pasos de la clave
insert into programas_base (
  nombre, tipo, area, ayudas_posibles, criterio_dominio, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales, clinica_id,
  visibilidad, video_url, formato_recogida, direccion_objetivo, direccion_cadena, nivel_rft, dominio_id,
  tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, consignas, actividad_tablet,
  opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto
)
select
  'Entrenamiento en respuesta relacional no arbitraria: igualdad', tipo, area, ayudas_posibles, criterio_dominio, creado_por, true,
  'Abstrae la clave de igualdad («¿Qué es lo mismo que esto?»): iguala imágenes con su idéntica y lo generaliza a imágenes que nunca se han enseñado, superando a la primera dos tests de generalización seguidos (cada uno con imágenes nuevas), en el 90% de las oportunidades, sin ayudas.',
  'Programa de igualdad (Luciano et al., 2009, 6.1.1). La app elige las imágenes del banco y lleva el recorrido.
- Primero se enseña la clave («¿Qué es lo mismo que esto?») con un set de tres imágenes, con refuerzo y ayudas, hasta 2 bloques seguidos al 90 %.
- Después, test de generalización con imágenes que nunca se han enseñado, sin ayudas ni refuerzo. Con las imágenes reforzadas no sería generalización.
- Con dos tests seguidos superados a la primera (90 % en un solo bloque, cada uno con imágenes nuevas), la clave está abstraída.
- Si un test no se supera, esas imágenes se enseñan hasta el criterio y se vuelve a probar con imágenes nuevas.
Generalice con objetos y juguetes reales (encajables, mismo color, forma o tamaño): los programas «Igualar…» de este dominio.',
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, 0,
  '- Tableta: imágenes del banco.', clinica_id,
  visibilidad, video_url, formato_recogida, direccion_objetivo, direccion_cadena, nivel_rft, '5005bcc7-f0fb-47e4-a728-67437197dd37',
  tipo_respuesta, opciones_respuesta, respuesta_por_fase,
  (select jsonb_agg(p) from jsonb_array_elements(secuencia_rft) p where p->>'grupo' like 'Clave *%'),
  jsonb_build_object('alternativas', '{}'::jsonb, 'pasos', jsonb_build_object(
    'entrenamiento:A→A', '¿Qué es lo mismo que esto?', 'generalizacion:A→A', '¿Qué es lo mismo que esto?')),
  actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto
from programas_base where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';

-- 3. El programa de coordinación, sin la clave, al dominio de Coordinación
update programas_base set
  dominio_id = '7e5bda56-1484-4fd0-b808-925030c0e7fa',
  orden = 0,
  secuencia_rft = (select jsonb_agg(p) from jsonb_array_elements(secuencia_rft) p where p->>'grupo' not like 'Clave *%'),
  objetivo = 'Relaciona estímulos desconocidos con uno conocido, deriva las relaciones al revés (vinculación mutua) y combinando (vinculación combinatoria) y transforma funciones, en el 90% de las oportunidades, en 2 bloques consecutivos, con ayuda mínima o nula. Requiere la clave de igualdad abstraída y el naming.',
  instrucciones_terapeuta = 'Programa por marco: todo el recorrido de la coordinación arbitraria (vincular mutuamente, vincular combinatoriamente y transformación de funciones). La clave es la misma que en el programa de igualdad, que es requisito: «¿Qué es lo mismo que esto?» (Luciano et al., 2009).
La app prepara los grupos y lleva el recorrido: siga las fases con «Empezar». Las preguntas y las respuestas las pone la app: el terapeuta lee la frase y el alumno toca la respuesta en la tableta (como hablante responde y el terapeuta marca).',
  materiales = '- Tableta: imágenes del banco (estímulos conocidos) y figuras sin significado (estímulos desconocidos).'
where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';

-- 4. Programas retirados (absorbidos por los programas de igualdad y de coordinación)
update programas_base set activo = false, orden = null, dominio_id = '7e5bda56-1484-4fd0-b808-925030c0e7fa'
where id in (
  'ae8845f8-5da8-4e51-9e79-41eaddc1cae9', -- Vincular Mutuamente Estímulos Arbitrarios
  '91834660-dda4-4bc0-9a88-c423f467f54e', -- Vincular Combinatoriamente Estímulos Arbitrarios
  'b5b9b7ac-d631-433d-9f31-020dff3136c7', -- Transferir Funciones de Objetos Conocidos
  'db142ea8-dae8-4f30-8456-4fd050fbc8db', -- … en Redes Combinatorias
  'fa65d82b-db05-4911-b6b0-81ea0e45dc0e', -- Transferir Funciones Apetitivas
  '1ad108c9-e1e9-4875-b6ed-67080bed9051', -- … en Redes Combinatorias
  'a08b6e1a-aa9c-47f8-b9b6-4d1249dadf16', -- Transferir Funciones de Evitación
  '79bbeb56-6784-40d2-be29-f8e50107ba56'  -- … en Redes Combinatorias
);
update programas_base set activo = false, orden = null
where id = 'b17f88ae-4453-48ca-b40a-91b9c92a9131'; -- Igualar Imágenes (lo hace la tableta)

-- 5. Coordinación: aplicaciones que se quedan
update programas_base set dominio_id = '7e5bda56-1484-4fd0-b808-925030c0e7fa', orden = v.orden
from (values
  ('21f44a07-9a66-41ef-a3f4-222d588143e4'::uuid, 1), -- Vincular Mutuamente Relaciones de Coordinación («daxi»)
  ('200f3f26-bd29-454f-8c0c-f06cbff2662f'::uuid, 2), -- Transferir Funciones Discriminativas
  ('db1d2e78-6a74-4dd4-a987-9d50e81f5997'::uuid, 3), -- … en Redes Combinatorias
  ('69c432b9-ffdc-4acb-8ddb-070e25ce483c'::uuid, 4), -- Transferir Funciones Emocionales
  ('22efff39-6562-43ae-b560-e70d0838e1e8'::uuid, 5)  -- … en Redes Combinatorias
) v(id, orden) where programas_base.id = v.id;

-- Cualquier otro programa (de clínica) que quedara en 2.4 o 2.5 antiguos, a Coordinación
update programas_base set dominio_id = '7e5bda56-1484-4fd0-b808-925030c0e7fa'
where dominio_id in ('b05339d2-8ed6-4504-913a-6029043de1f2', '4cd8ec3d-7f09-41d3-b4d6-d27ed36a1c44');
update evaluacion_items set dominio_id = '7e5bda56-1484-4fd0-b808-925030c0e7fa'
where dominio_id in ('b05339d2-8ed6-4504-913a-6029043de1f2', '4cd8ec3d-7f09-41d3-b4d6-d27ed36a1c44');

-- 6. Igualdad: orden
update programas_base set orden = v.orden
from (values
  ('156e23bc-4189-4ff9-b05f-cdafa52411d1'::uuid, 1), -- Igualar Objetos
  ('b9670aff-c38f-402c-a369-c8d00debea82'::uuid, 2), -- Igualar Imágenes y Objetos
  ('822a1180-d575-44a7-aa4f-34f330d6cd7a'::uuid, 3), -- Sonidos
  ('2d9876e0-20ab-44e3-ad62-96f2c7c0bb98'::uuid, 4), -- Texturas
  ('abe7e7f9-f665-41d9-9801-fa9592a87100'::uuid, 5), -- Olores
  ('85b2a3d0-a041-4ae6-9614-53230c59c372'::uuid, 6), -- Sabores
  ('6de5f935-ddb3-486e-88b3-4715d723de93'::uuid, 7)  -- Intermodal
) v(id, orden) where programas_base.id = v.id;

-- 7. Naming: de más a menos comunes; las instrucciones al final
update programas_base set orden = v.orden
from (values
  ('5e1f80c4-ea8f-4863-aa27-7f5e86636e96'::uuid, 1),  -- Estímulos Preferidos
  ('336165f2-1beb-47cd-a41a-adddc31c7c55'::uuid, 2),  -- Personas Conocidas
  ('633849a9-1cb1-4d6b-871c-ba1da7f99fe9'::uuid, 3),  -- Alimentos
  ('a7ea9087-5ffa-4c4b-b730-e11c0f2e3117'::uuid, 4),  -- Partes del Cuerpo
  ('62b61cce-c938-4884-9128-8f3c49e4dd8f'::uuid, 5),  -- Prendas de Vestir
  ('e86a5913-2e48-4896-af9a-e458a670109e'::uuid, 6),  -- Animales de Granja
  ('9bc81a36-199c-4d13-a94e-bdc57ac6f27d'::uuid, 7),  -- Vehículos
  ('f5f0bfe1-c2bf-4379-bb4d-eb05739a1b0f'::uuid, 8),  -- Utensilios de Cocina
  ('7ac1e227-b40a-462a-8fce-303e3f3126af'::uuid, 9),  -- Muebles
  ('d6446b8c-18ea-49f7-9202-d822ca6c5d95'::uuid, 10), -- Materiales Escolares
  ('1a044edb-5ea2-40a9-9d2f-cf7a76788746'::uuid, 11), -- Dependencias de una Casa
  ('6af1996f-cc91-496f-ac41-448b58b814e8'::uuid, 12), -- Electrodomésticos
  ('8352f0a9-4182-4d66-a705-e7f2a82aa8d1'::uuid, 13), -- Dibujos Animados
  ('b31d0c5f-4b09-4207-bcd0-3a4bd7892970'::uuid, 14), -- Cuentos
  ('91925eb8-6a0e-4d01-a9a6-95b8327e67c4'::uuid, 15), -- Colores
  ('ae667a95-72f1-498f-b407-ef10f3004e5f'::uuid, 16), -- Animales Salvajes
  ('eeb3b7e4-e18b-4197-abd7-a0f81bf912d6'::uuid, 17), -- Animales Marinos
  ('02c46521-4854-42d8-9dde-83559fcfe61e'::uuid, 18), -- Plantas
  ('3b74cbec-bc4d-4491-bdac-20342b2edade'::uuid, 19), -- Herramientas
  ('9f40ebf5-2a19-43d5-8dda-7a1e262b057d'::uuid, 20), -- Instrumentos Musicales
  ('14e34e97-f0b4-4d15-9f8c-4a053b694ae9'::uuid, 21), -- Deportes
  ('734b79c4-1a2c-4ad0-94f6-660304019ed3'::uuid, 22), -- Profesiones
  ('df465a7d-7873-43c2-abbc-5578f114003a'::uuid, 23), -- Figuras Geométricas
  ('3a6a2ce4-3ac7-48cb-94de-db52d689617a'::uuid, 24), -- Acciones
  ('14c526a8-fb34-4072-8c1e-6f228f98d2c4'::uuid, 25), -- Emociones
  ('581da870-e773-4227-9513-23c6f66eadca'::uuid, 26), -- Sensaciones Corporales
  ('836b894d-52e2-4c50-8998-8f081621de61'::uuid, 27), -- Climas
  ('e991c8cd-9092-47f4-8b59-fb25f853e462'::uuid, 28), -- Estaciones del Año
  ('1ec35626-e554-4ef0-a4a9-11029bb469f5'::uuid, 29), -- Partes del Universo
  ('8d082d39-7314-4440-8182-20be736cbbb9'::uuid, 30), -- Seguir una Instrucción
  ('8976c6de-cab4-4895-b5ea-48a84d9c3854'::uuid, 31)  -- Seguir Instrucciones para Dos Acciones
) v(id, orden) where programas_base.id = v.id;

-- 8. Características y Funciones de los objetos pasan a Responder a preguntas (al principio)
update programas_base set orden = orden + 2 where dominio_id = '4215c936-f1f4-4c79-963e-7cdcba40b512' and orden is not null;
update programas_base set dominio_id = '4215c936-f1f4-4c79-963e-7cdcba40b512', orden = v.orden
from (values
  ('5773c46f-0964-4168-a3cc-5cce6b4d5a46'::uuid, 1), -- Características con sus Nombres
  ('850a8aee-b613-4843-8283-812f68019b11'::uuid, 2)  -- Funciones de los Objetos con sus Nombres
) v(id, orden) where programas_base.id = v.id;

-- 9. Requisitos
-- 9a. Los de los programas retirados (como programa) se quitan
delete from requisitos_programa where programa_base_id in (
  'ae8845f8-5da8-4e51-9e79-41eaddc1cae9', '91834660-dda4-4bc0-9a88-c423f467f54e', 'b5b9b7ac-d631-433d-9f31-020dff3136c7',
  'db142ea8-dae8-4f30-8456-4fd050fbc8db', 'fa65d82b-db05-4911-b6b0-81ea0e45dc0e', '1ad108c9-e1e9-4875-b6ed-67080bed9051',
  'a08b6e1a-aa9c-47f8-b9b6-4d1249dadf16', '79bbeb56-6784-40d2-be29-f8e50107ba56', 'b17f88ae-4453-48ca-b40a-91b9c92a9131');

-- 9b. Requisitos que apuntaban a un retirado, al programa que lo sustituye
create temp table sustituto(viejo uuid, nuevo uuid) on commit drop;
insert into sustituto
select 'b17f88ae-4453-48ca-b40a-91b9c92a9131'::uuid, id from programas_base where nombre = 'Entrenamiento en respuesta relacional no arbitraria: igualdad'
union all select 'ae8845f8-5da8-4e51-9e79-41eaddc1cae9'::uuid, '19cb1815-6ea0-4b83-b233-0cacc266e2f3'
union all select '91834660-dda4-4bc0-9a88-c423f467f54e'::uuid, '19cb1815-6ea0-4b83-b233-0cacc266e2f3';
insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, s.nuevo from requisitos_programa r join sustituto s on s.viejo = r.requisito_id
where r.programa_base_id <> s.nuevo
on conflict do nothing;
delete from requisitos_programa where requisito_id in (select viejo from sustituto);
-- Quedan sin requisito los que solo dependían de los «Transferir…» retirados
delete from requisitos_programa where requisito_id in (
  'b5b9b7ac-d631-433d-9f31-020dff3136c7', 'db142ea8-dae8-4f30-8456-4fd050fbc8db', 'fa65d82b-db05-4911-b6b0-81ea0e45dc0e',
  '1ad108c9-e1e9-4875-b6ed-67080bed9051', 'a08b6e1a-aa9c-47f8-b9b6-4d1249dadf16', '79bbeb56-6784-40d2-be29-f8e50107ba56');

-- 9c. Nuevos: Naming ⇐ igualdad; coordinación ⇐ igualdad + las dos primeras categorías;
--     programas que derivan en 2.4–2.6 ⇐ coordinación
insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, (select id from programas_base where nombre = 'Entrenamiento en respuesta relacional no arbitraria: igualdad')
from programas_base p
where p.dominio_id = '134dc014-05dd-48fc-986f-82d9889c48f8' and p.activo and p.clinica_id is null
  and p.id not in ('8d082d39-7314-4440-8182-20be736cbbb9', '8976c6de-cab4-4895-b5ea-48a84d9c3854')
on conflict do nothing;
insert into requisitos_programa (programa_base_id, requisito_id)
select '19cb1815-6ea0-4b83-b233-0cacc266e2f3', r from (values
  ((select id from programas_base where nombre = 'Entrenamiento en respuesta relacional no arbitraria: igualdad')),
  ('5e1f80c4-ea8f-4863-aa27-7f5e86636e96'::uuid), -- Preferidos
  ('336165f2-1beb-47cd-a41a-adddc31c7c55'::uuid)  -- Personas Conocidas
) v(r)
on conflict do nothing;
insert into requisitos_programa (programa_base_id, requisito_id)
select v.id, '19cb1815-6ea0-4b83-b233-0cacc266e2f3' from (values
  ('2cf0674d-d28f-4bcd-abf1-8a223eeab462'::uuid), ('154f4114-4122-4e6c-b943-ec4da1545f85'::uuid), -- Leer / Escribir Vocales y Sílabas
  ('edcab9fb-8a2f-4b67-9eaf-c69937d11221'::uuid), ('9c0ebe2d-48a4-4bce-8466-393111b122dc'::uuid), -- Leer / Escribir Palabras
  ('2b232a58-6685-48c3-8d75-9d573bf13be3'::uuid), ('001832ae-294c-49e9-955f-567d72c22aef'::uuid), -- Leer Oraciones / Escribir Oraciones
  ('089a77d7-93a6-471f-935c-2f8788a48cca'::uuid), ('c786af69-7974-49b3-9fc1-e5b4f7e15731'::uuid), -- Preguntas sobre Características / Funciones
  ('7e822067-1891-4f16-ae51-3d6de5a4bab9'::uuid), ('518bf35d-6ed4-484e-9a7b-ddcdf3b8ea66'::uuid), -- ¿Quién? / ¿Dónde?
  ('21c93769-b316-4198-8a73-38a0ee05848d'::uuid), ('c5cf2c21-d795-4856-92b3-7b5a7d333e22'::uuid), -- ¿Cuándo? / ¿Cómo?
  ('99198cc3-5dd1-4817-b74f-b37a4d94ef90'::uuid), ('6541411c-4c5c-47f5-9ee7-ac2e8d9ce314'::uuid), -- Números / Escribir Números
  ('d8ed9060-411d-4e17-a0ca-e811bdd1ba76'::uuid), ('c328d6aa-4f9e-4d07-9ed1-6fa0b56aeac4'::uuid), -- Orden / Sumar y Restar
  ('0562b37f-e38e-4d45-b069-3949589caac7'::uuid), ('a4b2f7d6-e7e9-4b1f-b11c-3df95761501f'::uuid)  -- Monedas / La Hora
) v(id)
on conflict do nothing;

-- 10. Dominios: borrar los vacíos y numerar
delete from dominios_curriculo where id in ('b05339d2-8ed6-4504-913a-6029043de1f2', '4cd8ec3d-7f09-41d3-b4d6-d27ed36a1c44');
update dominios_curriculo set numero = v.numero
from (values
  ('5005bcc7-f0fb-47e4-a728-67437197dd37'::uuid, 1),
  ('134dc014-05dd-48fc-986f-82d9889c48f8'::uuid, 2),
  ('7e5bda56-1484-4fd0-b808-925030c0e7fa'::uuid, 3),
  ('33a2ab49-5c54-4f33-8bae-65f383a8599e'::uuid, 4),
  ('4215c936-f1f4-4c79-963e-7cdcba40b512'::uuid, 5),
  ('8a7cd2f8-3673-4925-97a8-27b1a4479f81'::uuid, 6)
) v(id, numero) where dominios_curriculo.id = v.id;
-- El nombre al final: su trigger reescribe el área (código · nombre) en programas y copias
update dominios_curriculo set nombre = v.nombre
from (values
  ('5005bcc7-f0fb-47e4-a728-67437197dd37'::uuid, 'Igualdad'),
  ('134dc014-05dd-48fc-986f-82d9889c48f8'::uuid, 'Naming'),
  ('7e5bda56-1484-4fd0-b808-925030c0e7fa'::uuid, 'Coordinación'),
  ('33a2ab49-5c54-4f33-8bae-65f383a8599e'::uuid, 'Lectura y Escritura'),
  ('4215c936-f1f4-4c79-963e-7cdcba40b512'::uuid, 'Responder a Preguntas'),
  ('8a7cd2f8-3673-4925-97a8-27b1a4479f81'::uuid, 'Número y Cálculo')
) v(id, nombre) where dominios_curriculo.id = v.id;

commit;
