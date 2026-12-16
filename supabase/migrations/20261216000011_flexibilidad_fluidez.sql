-- 3.11 «Flexibilidad y Fluidez Cognitiva» rehecho (decidido con el usuario el 2026-12-16): la
-- lógica de SMART (Cassidy, Roche y Hayes, 2011) con ensayos generados por la app
-- (flexibilidad-generada.ts): premisas con palabras inventadas y preguntas de sí, no o no se sabe,
-- en siete fases, cada una con precisión y después fluidez (aciertos en menos de 3 s). Se quitan
-- las 32 clases fijas del programa base (las copias de los PEI no se tocan).
begin;
update programas_base set
  objetivo = 'Responde con flexibilidad y fluidez a relaciones de distintos marcos mezcladas (igual, contrario, diferente, más, menos, antes, después) entre palabras inventadas, con una, dos y tres premisas, cuando la pregunta cambia de marco y transformando funciones, primero con el criterio de aciertos y después respondiendo en menos de 3 segundos.',
  instrucciones_terapeuta = 'La tableta genera cada bloque: unas frases con palabras inventadas («El daxi es más grande que el mepo») y una pregunta de sí, no o no se sabe. Si el alumno lee, toca él la respuesta; si no, léale las frases y toque usted lo que diga. Tras cada respuesta, la tableta marca la correcta. Siete fases, en orden: igual y contrario; más y menos; marcos mezclados; dos premisas; tres premisas; cambio de clave (las mismas frases, preguntas de marcos distintos); funciones («El daxi quema. El mepo es lo contrario del daxi. ¿Tocarías el mepo?»). Cada fase se supera primero con el criterio de aciertos (precisión) y después con aciertos en menos de 3 segundos (fluidez). Las respuestas están equilibradas: responder siempre lo mismo no llega al criterio.',
  materiales = 'Ninguno: los ensayos los genera la tableta.',
  ensayos_por_bloque = 16,
  tipo_respuesta = 'opciones',
  nivel_rft = 'combinatorio',
  secuencia_rft = '[{"grupo": "Flexibilidad *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "flexibilidad y fluidez"}]'::jsonb,
  contenido_actualizado_at = now()
where id = '4883ecb0-541a-4c45-a5a6-6fe72dbe56bc';
delete from estimulos_rft_base where clase_base_id in (select id from clases_rft_base where programa_base_id = '4883ecb0-541a-4c45-a5a6-6fe72dbe56bc');
delete from clases_rft_base where programa_base_id = '4883ecb0-541a-4c45-a5a6-6fe72dbe56bc';
commit;
