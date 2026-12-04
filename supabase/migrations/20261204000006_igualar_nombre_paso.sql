-- Nombre del primer paso de «Igualar Imágenes»
update programas_base set secuencia_rft = (select jsonb_agg(case when p->>'nombre' = 'la clave relacional de coordinación' then jsonb_set(p, '{nombre}', '"la misma imagen"') else p end) from jsonb_array_elements(secuencia_rft) p)
where nombre = 'Igualar Imágenes' and activo and clinica_id is null;
