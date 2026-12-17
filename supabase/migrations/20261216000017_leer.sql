-- «Leer», un solo programa (decidido con el usuario el 2026-12-16; el área Lectura tiene un único
-- programa). Reúne los cuatro anteriores como fases, con sus mismas clases (grupos «<fase> · Grupo N»):
--   1 Letras (nombre ↔ letra) · 2 Vocales y sílabas · 3 Palabras (con dibujo; el grupo 6 es de
--   recombinación) · 4 Oraciones y textos (con imagen).
-- Lectura por equivalencia (Sidman, 1971; de Rose y otros, 1996): se enseña a elegir lo escrito al
-- oírlo (A→B) y, en palabras y oraciones, el dibujo (A→C); la lectura en voz alta (B→A) y la
-- comprensión (B↔C) se prueban sin enseñarlas. Las copias de los PEI no se tocan.
begin;
create temp table _fuentes(id uuid, prefijo text, consigna_mutuo text) on commit drop;
insert into _fuentes values
  ('2b2a1dc3-fff4-445b-8e30-f1d061441b76', '1 Letras', '¿Qué letra es?'),
  ('2cf0674d-d28f-4bcd-abf1-8a223eeab462', '2 Vocales y sílabas', null),
  ('edcab9fb-8a2f-4b67-9eaf-c69937d11221', '3 Palabras', null),
  ('2b232a58-6685-48c3-8d75-9d573bf13be3', '4 Oraciones y textos', null);

insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, criterio_dominio, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales, clinica_id, visibilidad,
  formato_recogida, nivel_rft, dominio_id, contenido_actualizado_at, tipo_respuesta, secuencia_rft, consignas, solo_texto
)
select
  'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71',
  'Leer',
  o.tipo, '4.1 · Lectura', o.ayudas_posibles, o.criterio_dominio, o.creado_por, true,
  'Elige lo escrito al oírlo y lo lee en voz alta sin haberlo entrenado: letras, vocales y sílabas, palabras (también nuevas, hechas con sílabas conocidas) y oraciones y textos breves, y relaciona palabras y oraciones escritas con su dibujo (comprensión lectora derivada), con el criterio del programa en cada fase.',
  'Fases en orden, cada una con sus grupos: 1) letras; 2) vocales y sílabas; 3) palabras; 4) oraciones y textos.

Por qué se hace así (Sidman, 1971; de Rose, de Souza y Hanna, 1996): se enseña a elegir lo escrito al oírlo («Toca ma») y, en palabras y oraciones, también el dibujo («Toca mano»). Leer en voz alta («¿Qué pone?») y relacionar lo escrito con su dibujo («Toca el igual») se prueban después, sin enseñarlos: suelen aparecer solos.

En palabras, el grupo 6 es de recombinación: sus palabras (vaca, moto, lobo, pelota) solo tienen sílabas de los grupos 1 a 5. Trabájelo al final: su primer bloque de «Toca…», sin ayudas ni refuerzo diferencial, es la prueba de que lee palabras que nunca se le han enseñado.

Introduzca cada elemento nuevo entre otros ya conocidos (exclusión). Haga el primer bloque de cada test sin ayudas: si alcanza el criterio, la relación queda DERIVADA; si hay que enseñarla, queda DOMINADA (no derivada).

Escribir al dictado va en «Escribir»: allí se avisa si el alumno aún no lee lo que se le dicta.',
  o.ensayos_por_bloque, o.bloques_para_dominio, o.porcentaje_dominio, o.tipo_relacion, 1,
  'Ninguno en la tableta: lo escrito lo dibuja la tableta y los dibujos salen del banco de imágenes. Con material: tarjetas con las letras, sílabas, palabras y oraciones, y sus dibujos.',
  null, o.visibilidad, o.formato_recogida, 'combinatorio', (select id from dominios_curriculo where nivel = 4 and numero = 1), now(), o.tipo_respuesta,
  '[
    {"grupo": "1 Letras *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "1 Letras *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "2 Vocales y sílabas *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "2 Vocales y sílabas *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "3 Palabras *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "3 Palabras *", "fase": "entrenamiento", "origen": "A", "destino": "C"},
    {"grupo": "3 Palabras *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "3 Palabras *", "fase": "test_combinatorio", "origen": "B", "destino": "C"},
    {"grupo": "3 Palabras *", "fase": "test_combinatorio", "origen": "C", "destino": "B"},
    {"grupo": "4 Oraciones y textos *", "fase": "entrenamiento", "origen": "A", "destino": "B"},
    {"grupo": "4 Oraciones y textos *", "fase": "entrenamiento", "origen": "A", "destino": "C"},
    {"grupo": "4 Oraciones y textos *", "fase": "test_mutuo", "origen": "B", "destino": "A"},
    {"grupo": "4 Oraciones y textos *", "fase": "test_combinatorio", "origen": "B", "destino": "C"},
    {"grupo": "4 Oraciones y textos *", "fase": "test_combinatorio", "origen": "C", "destino": "B"}
  ]'::jsonb,
  o.consignas, false
from programas_base o where o.id = 'edcab9fb-8a2f-4b67-9eaf-c69937d11221';

-- Clases y estímulos, con el grupo renombrado («3 Palabras · Grupo 1»; sin los añadidos
-- «: vocales» o «(recombinación)», para que la hoja de ruta las agrupe por fase)
create temp table _mapa(vieja uuid, nueva uuid) on commit drop;
insert into _mapa select c.id, gen_random_uuid() from clases_rft_base c join _fuentes f on f.id = c.programa_base_id;
insert into clases_rft_base (id, programa_base_id, nombre, grupo, orden, respuestas_esperadas, consignas, generado, opciones_por_fase)
select m.nueva, 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71', c.nombre,
       f.prefijo || ' · ' || substring(c.grupo from '^Grupo \d+'), c.orden, c.respuestas_esperadas,
       coalesce(c.consignas, case when f.consigna_mutuo is not null then jsonb_build_object('test_mutuo:B→A', f.consigna_mutuo) end),
       c.generado, c.opciones_por_fase
from clases_rft_base c join _fuentes f on f.id = c.programa_base_id join _mapa m on m.vieja = c.id;
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, orden, concepto_imagen, pantalla)
select m.nueva, e.etiqueta, e.nombre, e.posicion, e.orden, e.concepto_imagen, e.pantalla
from estimulos_rft_base e join _mapa m on m.vieja = e.clase_base_id;

-- Requisitos: los de los cuatro (sin repetir) y, quien pedía alguno, pide el nuevo
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71'::uuid, rp.requisito_id from requisitos_programa rp
  where rp.programa_base_id in (select id from _fuentes) and rp.requisito_id not in (select id from _fuentes);
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71'::uuid from requisitos_programa rp
  where rp.requisito_id in (select id from _fuentes) and rp.programa_base_id not in (select id from _fuentes)
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71');
delete from requisitos_programa where programa_base_id in (select id from _fuentes) or requisito_id in (select id from _fuentes);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71'::uuid from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _fuentes)
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71');
delete from evaluacion_item_programas where programa_base_id in (select id from _fuentes);

update programas_base set activo = false, orden = null where id in (select id from _fuentes);
commit;
