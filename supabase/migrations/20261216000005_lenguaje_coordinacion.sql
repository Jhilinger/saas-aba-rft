-- «Generalizar al lenguaje» (piloto en «Derivar Relaciones de Coordinación», 2026-12-16): última
-- fase, tras derivar las redes. Tres niveles, cada uno con test (generalización) y, si no lo
-- supera, enseñanza. Se añade a la base y a las copias de los PEI (los pasos nuevos no cambian
-- lo ya hecho). Y la opción de responder eligiendo entre opciones, por alumno.
begin;
alter table programas_alumno add column if not exists lenguaje_opciones boolean not null default false;

create temp table _lenguaje on commit drop as select '[
  {"grupo": "Lenguaje * · probar 1", "fase": "generalizacion", "origen": "A", "destino": "B", "nombre": "lenguaje: personas y cosas inventadas"},
  {"grupo": "Lenguaje * · enseñar 1", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "lenguaje: enseñar personas y cosas inventadas"},
  {"grupo": "Lenguaje * · probar 2", "fase": "generalizacion", "origen": "A", "destino": "B", "nombre": "lenguaje: cosas que se parecen a algo real"},
  {"grupo": "Lenguaje * · enseñar 2", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "lenguaje: enseñar cosas que se parecen a algo real"},
  {"grupo": "Lenguaje * · probar 3", "fase": "generalizacion", "origen": "A", "destino": "B", "nombre": "lenguaje: sitios y acciones"},
  {"grupo": "Lenguaje * · enseñar 3", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "lenguaje: enseñar sitios y acciones"}
]'::jsonb as pasos;

update programas_base set secuencia_rft = secuencia_rft || (select pasos from _lenguaje), contenido_actualizado_at = now()
  where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3' and not secuencia_rft::text like '%Lenguaje *%';
update programas_alumno set secuencia_rft = secuencia_rft || (select pasos from _lenguaje)
  where programa_base_id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3' and not secuencia_rft::text like '%Lenguaje *%';
commit;
