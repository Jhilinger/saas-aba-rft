-- 3.10 y 3.11 (decidido con el usuario el 2026-12-16):
--   · 3.10 «Razonamiento Analógico»: un solo programa, «Relacionar Relaciones (Razonamiento
--     Analógico)», con cuatro fases en la tableta y varios tipos de relación (no solo
--     coordinación): 1) abstraer la clave con lo físico (iguales, tamaño, contrarios, tríos);
--     2) analogías verbales de función, contrarios, orden, categoría y parte-todo, y lugar,
--     tiempo y causa; 3) analogías con estímulos arbitrarios (Ruiz y Luciano); 4) producir
--     analogías. Sustituye a «Abstraer Claves Relacionales de Analogía», «Completar Analogías
--     Verbales» y «Derivar Analogías con Estímulos Arbitrarios».
--   · 3.11 «Flexibilidad y Fluidez Cognitiva» (dominio nuevo): «Responder a Relaciones
--     Mezcladas» pasa a llamarse «Flexibilidad y Fluidez Cognitiva» (se rehará después).
-- Las copias de los PEI no se tocan.
begin;
update dominios_curriculo set nombre = 'Razonamiento Analógico' where id = '528fa1b2-360f-40f7-ae58-d79ff49c71d7';
delete from traducciones where tabla = 'dominios_curriculo' and fila_id = '528fa1b2-360f-40f7-ae58-d79ff49c71d7';
insert into dominios_curriculo (id, nivel, numero, nombre)
values ('3c1a7e52-9d4b-4f86-a2e1-7b5c8d0f3a11', 3, 11, 'Flexibilidad y Fluidez Cognitiva');

-- Flexibilidad: renombrado y al 3.11
update programas_base
  set nombre = 'Flexibilidad y Fluidez Cognitiva', dominio_id = '3c1a7e52-9d4b-4f86-a2e1-7b5c8d0f3a11', orden = 1,
      area = '3.11 · Flexibilidad y Fluidez Cognitiva', contenido_actualizado_at = now()
  where id = '4883ecb0-541a-4c45-a5a6-6fe72dbe56bc';
delete from traducciones where tabla = 'programas_base' and fila_id = '4883ecb0-541a-4c45-a5a6-6fe72dbe56bc' and campo = 'nombre';

-- Programa nuevo de analogía (copia los campos generales de «Abstraer Claves de Analogía»)
insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, criterio_dominio, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales, clinica_id, visibilidad,
  formato_recogida, nivel_rft, dominio_id, contenido_actualizado_at, tipo_respuesta, actividad_tablet, solo_texto
)
select
  '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74',
  'Relacionar Relaciones (Razonamiento Analógico)',
  o.tipo,
  '3.10 · Razonamiento Analógico',
  o.ayudas_posibles,
  o.criterio_dominio,
  o.creado_por,
  true,
  'Relaciona relaciones: elige y después dice la pareja, el trío o la palabra que mantiene la misma relación que el modelo, con relaciones de igualdad, tamaño y orden, contrarios, categoría y parte-todo, lugar, tiempo y causa, primero con lo que se ve, después con palabras conocidas y con estímulos arbitrarios, y por último produce analogías sin opciones.',
  'Cuatro fases, en orden. 1) Abstraer la clave con lo físico: «¿Qué pareja es como esta?» con pares y tríos de imágenes (iguales, de tamaño, contrarios). 2) Analogías verbales: lea la frase («Grande es a pequeño como caliente es a…») y el alumno elige la palabra. Las opciones incluyen algo relacionado con la tercera palabra y palabras de otra relación, y en las de función el mismo par base cambia la respuesta: tiene que mirar la relación del primer par (Carpentier y otros). 3) Analogías con estímulos arbitrarios: dos redes de figuras que no se parecen en nada; se entrenan y se relacionan pares derivados entre ellas (Ruiz y Luciano, 2011). 4) Producir analogías: lea la frase y el alumno la completa sin opciones o dice el término que falta («Cocina es a cocinar como ___ es a dormir»); marque si la respuesta mantiene la misma relación.',
  o.ensayos_por_bloque, o.bloques_para_dominio, o.porcentaje_dominio, o.tipo_relacion, 1, o.materiales, null, o.visibilidad,
  o.formato_recogida, 'relacion_relaciones', '528fa1b2-360f-40f7-ae58-d79ff49c71d7', now(), o.tipo_respuesta,
  '{"tipo": "analogia", "niveles": [
    {"modo": "pares_igual", "nombre": "Pares iguales o diferentes"},
    {"modo": "pares_tamano", "nombre": "Pares grande y pequeño"},
    {"modo": "pares_oposicion", "nombre": "Pares contrarios o iguales"},
    {"modo": "pares_mezcla", "nombre": "Pares mezclados"},
    {"modo": "trios_igual", "nombre": "Tríos iguales y diferentes"},
    {"modo": "trios_tamano", "nombre": "Tríos de menor a mayor"},
    {"modo": "verbal", "tipo": "funcion", "nombre": "Analogías de función y partes"},
    {"modo": "verbal", "tipo": "oposicion", "nombre": "Analogías de contrarios"},
    {"modo": "verbal", "tipo": "orden", "nombre": "Analogías de orden"},
    {"modo": "verbal", "tipo": "categoria", "nombre": "Analogías de categoría y parte-todo"},
    {"modo": "verbal", "tipo": "lugar_tiempo", "nombre": "Analogías de lugar, tiempo y causa"},
    {"modo": "verbal", "tipo": "mezcla", "nombre": "Analogías verbales mezcladas"},
    {"red": 1, "modo": "entrenar_red", "nombre": "Entrenar la red 1"},
    {"red": 2, "modo": "entrenar_red", "nombre": "Entrenar la red 2"},
    {"modo": "relaciones_entrenadas", "nombre": "Relacionar pares entrenados"},
    {"modo": "pares_conocidos", "nombre": "Pares conocidos"},
    {"modo": "derivadas", "nombre": "Test de relaciones derivadas"},
    {"modo": "analogia", "nombre": "Test de analogía"},
    {"modo": "producir", "tipo": "mezcla", "nombre": "Producir analogías"}
  ]}'::jsonb,
  false
from programas_base o where o.id = '7cd75954-92aa-4da9-955f-99e3f1572f67';

-- Requisitos: los de los tres programas, sin duplicar ni apuntar a ellos
create temp table _viejos(id uuid) on commit drop;
insert into _viejos values ('7cd75954-92aa-4da9-955f-99e3f1572f67'), ('e0044c51-c54d-4226-8085-13d1760b4e69'), ('fed97ac7-f86a-4dd8-b750-83b8a62666af');
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74'::uuid, rp.requisito_id
  from requisitos_programa rp
  where rp.programa_base_id in (select id from _viejos) and rp.requisito_id not in (select id from _viejos);
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74'::uuid
  from requisitos_programa rp
  where rp.requisito_id in (select id from _viejos) and rp.programa_base_id not in (select id from _viejos)
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74');
delete from requisitos_programa where programa_base_id in (select id from _viejos) or requisito_id in (select id from _viejos);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74'::uuid
  from evaluacion_item_programas eip
  where eip.programa_base_id in (select id from _viejos)
    and not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = '8d3f1b6a-2c4e-4a7b-9f05-6e1d3c8b2a74');
delete from evaluacion_item_programas where programa_base_id in (select id from _viejos);

update programas_base set activo = false, orden = null where id in (select id from _viejos);
commit;
