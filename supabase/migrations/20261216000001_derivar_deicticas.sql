-- «Derivar Relaciones Deícticas» (3.9): programa por marco generado por la app (decidido con el
-- usuario el 2026-12-15). Por ahora, la fase 1 («Abstraer la perspectiva», con material real y
-- la tableta guiando al terapeuta); las fases 2 y 3 vendrán después. Mientras tanto, los siete
-- programas deícticos actuales siguen activos; se retirarán cuando el programa esté completo.
-- Criterio: 80 % en dos bloques seguidos. Requisito: Aprender a Nombrar.
begin;
insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, criterio_dominio, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales, clinica_id, visibilidad,
  video_url, formato_recogida, nivel_rft, dominio_id, contenido_actualizado_at, tipo_respuesta, secuencia_rft, solo_texto
)
select
  '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90',
  'Derivar Relaciones Deícticas',
  o.tipo,
  '3.9 · Marcos Relacionales Deícticos',
  o.ayudas_posibles,
  '80 % sin ayuda en 2 bloques seguidos en cada parte',
  o.creado_por,
  true,
  'Responde desde su propia perspectiva y desde la del otro con yo–tú (también él, ella, mío y tuyo), aquí–allí y antes–ahora–después, y dice qué ve cada uno, en situaciones reales en las que la respuesta cambia al cambiar la perspectiva (se pasan un objeto, cambian de sitio, avanzan), con un 80 % sin ayuda en 2 bloques seguidos en cada parte.',
  'Fase 1, «Abstraer la perspectiva»: se hace con material real; el alumno no usa la tableta. Hacen falta dos adultos: usted, enfrente del alumno, prepara cada ensayo como indica la tableta, pregunta y marca; el ayudante, detrás del alumno, da la ayuda al oído y le guía la mano. La tableta dice en cada ensayo qué hacer antes de preguntar, qué decir, cuál es la respuesta correcta y qué ayuda toca. Cada bloque empieza sin ayuda; tras un error, ayuda completa, que se retira paso a paso. Fuera de la tableta, para generalizar: juegos de mesa en los que se elige personaje (oca, parchís) y la agenda de la sesión («antes hemos trabajado, ahora jugamos, después te vas a casa»).',
  12, 2, 80.00, 'deictica', 0,
  'Objetos cotidianos (pelota, coche, cuento…), algo del alumno y algo del terapeuta, un muñeco, cuatro aros u hojas de colores (rojo, amarillo, azul, verde) y un libro grande.',
  null, o.visibilidad, null, o.formato_recogida, 'combinatorio', '9eeae574-74ee-4cb3-8d1e-6ac62e1a9a63', now(), 'abierta',
  '[
    {"grupo": "Deíctico * · yo–tú", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "yo y tú"},
    {"grupo": "Deíctico * · aquí–allí", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "aquí y allí"},
    {"grupo": "Deíctico * · antes–después", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "antes, ahora y después"},
    {"grupo": "Deíctico * · qué ve", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "qué ve cada uno"},
    {"grupo": "Deíctico * · mezcla", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "todo mezclado"}
  ]'::jsonb,
  false
from programas_base o where o.id = 'c5d61854-d435-4fad-81fd-4f02a1d17e63';

insert into requisitos_programa (programa_base_id, requisito_id)
values ('6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90', '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');
commit;
