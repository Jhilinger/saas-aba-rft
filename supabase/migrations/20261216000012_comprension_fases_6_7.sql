-- «Comprensión Relacional (Intraverbal Derivado)», fases 6 y 7 (2026-12-16): preguntas mezcladas
-- sobre lo aprendido y preguntas sobre historias generadas (comprension-generada.ts). Se abren al
-- terminar las fases 1–5. Pasos nuevos en la base y en las copias de los PEI.
begin;
create temp table _pasos on commit drop as select '[
  {"grupo": "Comprensión * · mezcla · probar", "fase": "generalizacion", "origen": "A", "destino": "B", "nombre": "preguntas mezcladas"},
  {"grupo": "Comprensión * · mezcla · enseñar", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "enseñar preguntas mezcladas"},
  {"grupo": "Comprensión * · historias · probar", "fase": "generalizacion", "origen": "A", "destino": "B", "nombre": "preguntas sobre historias"},
  {"grupo": "Comprensión * · historias · enseñar", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "enseñar preguntas sobre historias"}
]'::jsonb as p;

update programas_base set
  secuencia_rft = secuencia_rft || (select p from _pasos),
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Fases pendientes: preguntas mezcladas y preguntas sobre historias.', 'Al terminar las fases 1–5, la tableta abre la 6 (preguntas mezcladas sin imagen de todo lo aprendido, con opciones del mismo tipo: decide la pregunta) y la 7 (historias cortas nuevas con preguntas de quién, dónde, cuándo, por qué, con quién y qué hizo; a veces se pregunta algo que no dice: «No lo dice»). En las dos, primero un test sin refuerzo y, si no lo supera, enseñanza con el porqué.'),
  contenido_actualizado_at = now()
where id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25' and not secuencia_rft::text like '%Comprensión *%';

update programas_alumno set
  secuencia_rft = secuencia_rft || (select p from _pasos),
  instrucciones_terapeuta = (select instrucciones_terapeuta from programas_base where id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25')
where programa_base_id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25' and not secuencia_rft::text like '%Comprensión *%';
commit;
