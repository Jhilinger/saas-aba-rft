-- La clave vuelve a coordinación (usuario, 2026-12-12): «Igualar Imágenes» se funde en
-- «Derivar Relaciones de Coordinación» como su primera etapa, como en los demás marcos. Se
-- copian sus pasos «Clave *» (cinco fases: misma imagen, otra foto, color, forma y tamaño)
-- delante del vínculo. Se retiran «Igualar Imágenes» y los naming de estímulos preferidos,
-- personas conocidas y colores (sus imágenes pasan a «Aprender a Nombrar»). Sus dependientes
-- piden ahora «Aprender a Nombrar», salvo «Colorear Igual que el Modelo», que pide «Igualar
-- Objetos». Las copias en los PEI no se tocan.
update programas_base c
set secuencia_rft = (select coalesce(jsonb_agg(e order by o), '[]'::jsonb) from jsonb_array_elements(i.secuencia_rft) with ordinality as t(e, o) where e->>'grupo' like 'Clave *%') || c.secuencia_rft,
    objetivo = 'Abstrae la clave «¿Qué es lo mismo que esto?» (misma imagen, mismo objeto en otra foto y, con figuras, mismo color, forma y tamaño, generalizando a estímulos que no se han enseñado), relaciona estímulos desconocidos con uno conocido, deriva las relaciones al revés (vinculación mutua) y combinando (vinculación combinatoria) y transforma funciones, en el 90% de las oportunidades, con ayuda mínima o nula. Requiere el naming.',
    instrucciones_terapeuta = replace(c.instrucciones_terapeuta,
      'Programa por marco: todo el recorrido de la coordinación arbitraria (vincular mutuamente, vincular combinatoriamente y transformación de funciones). La clave es la misma que en el programa de igualdad, que es requisito: «¿Qué es lo mismo que esto?» (Luciano et al., 2009).',
      'Programa por marco: todo el recorrido de la coordinación (abstraer la clave, vincular mutuamente, vincular combinatoriamente y transformación de funciones). Clave: «¿Qué es lo mismo que esto?» (Luciano et al., 2009, 6.1.1), en cinco fases: misma imagen, mismo objeto en otra foto y, con figuras, mismo color, misma forma y mismo tamaño. En cada fase se enseña un set con refuerzo y ayudas y se prueba con estímulos nuevos, sin ayudas; con dos tests seguidos superados a la primera, se abre la siguiente. Fuera de la tableta, generalice con objetos reales (programas «Igualar…» de habilidades previas).'),
    ayudas_posibles = i.ayudas_posibles
from programas_base i
where c.id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3' and i.id = '442cedce-6f0e-4ff6-b6b0-9c1050ad549c'
and not exists (select 1 from jsonb_array_elements(c.secuencia_rft) e where e->>'grupo' like 'Clave *%');

with retirados(id) as (values
  ('442cedce-6f0e-4ff6-b6b0-9c1050ad549c'::uuid),  -- Igualar Imágenes
  ('5e1f80c4-ea8f-4863-aa27-7f5e86636e96'::uuid),  -- Naming: Estímulos Preferidos
  ('336165f2-1beb-47cd-a41a-adddc31c7c55'::uuid),  -- Naming: Personas Conocidas
  ('91925eb8-6a0e-4d01-a9a6-95b8327e67c4'::uuid)   -- Naming: Colores
), sustituto as (
  select distinct r.programa_base_id p,
    case when p.nombre = 'Colorear Igual que el Modelo' then '156e23bc-4189-4ff9-b05f-cdafa52411d1'::uuid
         else '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'::uuid end s
  from requisitos_programa r join programas_base p on p.id = r.programa_base_id
  where r.requisito_id in (select id from retirados) and r.programa_base_id not in (select id from retirados)
)
insert into requisitos_programa (programa_base_id, requisito_id)
select p, s from sustituto
where p <> s and not exists (select 1 from requisitos_programa x where x.programa_base_id = sustituto.p and x.requisito_id = sustituto.s);

delete from requisitos_programa
where requisito_id in ('442cedce-6f0e-4ff6-b6b0-9c1050ad549c', '5e1f80c4-ea8f-4863-aa27-7f5e86636e96', '336165f2-1beb-47cd-a41a-adddc31c7c55', '91925eb8-6a0e-4d01-a9a6-95b8327e67c4')
   or programa_base_id in ('442cedce-6f0e-4ff6-b6b0-9c1050ad549c', '5e1f80c4-ea8f-4863-aa27-7f5e86636e96', '336165f2-1beb-47cd-a41a-adddc31c7c55', '91925eb8-6a0e-4d01-a9a6-95b8327e67c4');

update programas_base set activo = false
where id in ('442cedce-6f0e-4ff6-b6b0-9c1050ad549c', '5e1f80c4-ea8f-4863-aa27-7f5e86636e96', '336165f2-1beb-47cd-a41a-adddc31c7c55', '91925eb8-6a0e-4d01-a9a6-95b8327e67c4');
