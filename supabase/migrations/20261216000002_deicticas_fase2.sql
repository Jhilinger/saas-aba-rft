-- «Derivar Relaciones Deícticas», fase 2 («Ponerse en el lugar de otro», 2026-12-16): ficha de
-- personas del programa del alumno (la rellena el terapeuta) y pasos nuevos en la secuencia
-- (también en las copias de los PEI, que aún no tienen datos de esta fase).
begin;
alter table programas_alumno add column if not exists deicticos_personas jsonb not null default '[]'::jsonb;

create temp table _fase2 on commit drop as select '[
  {"grupo": "Deíctico * · ser otro", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "ser otra persona"},
  {"grupo": "Deíctico * · otro sitio", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "estar en otro sitio"},
  {"grupo": "Deíctico * · otro momento", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "otro momento"},
  {"grupo": "Deíctico * · emociones", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "deseos y emociones"},
  {"grupo": "Deíctico * · mezcla final", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "todo mezclado (fase 2)"}
]'::jsonb as pasos;

update programas_base set secuencia_rft = secuencia_rft || (select pasos from _fase2), contenido_actualizado_at = now()
  where id = '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90' and not secuencia_rft::text like '%ser otro%';
update programas_alumno set secuencia_rft = secuencia_rft || (select pasos from _fase2)
  where programa_base_id = '6e2d9b4a-1c7f-4a38-9e51-3b8d2f6c7a90' and not secuencia_rft::text like '%ser otro%';
commit;
