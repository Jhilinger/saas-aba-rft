-- «Derivar Relaciones Jerárquicas» (3.6.0): programa por marco generado por la app (decidido con
-- el usuario el 2026-12-12 tras revisar a Luciano y su grupo: Luciano et al., 2009, 6.5; Gil et
-- al., 2012, 2014; Villarroel, Luciano y Ruiz, 2024; Villarroel Carrasco y Luciano, manuscrito;
-- Budziszewska et al., 2022). Clave con cajas de objetos conocidos que dan su propiedad sin quitar
-- la suya (dos cajas, apartados, reorganizar, mezcladas); vínculo con un símbolo en una categoría
-- conocida; redes de tres niveles y dos ramas; puente con la red en cajas; opcional, completar la
-- red. Los sets los crea la app («Jerarquía NN · <etapa> <enseñar|probar|puente>», ver
-- app/dashboard/jerarquia-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones Jerárquicas', 'rft', 'jerarquia', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a categorías con lo común y lo propio: con objetos conocidos en cajas, dice qué tiene cada uno de su caja y de su apartado, qué no tiene de la otra, que lo suyo no es de todos («¿Todo lo de esta caja tiene zumo?» → No) pero sí de alguno, qué tienen en común dos de apartados distintos, si hay más frutas o más cosas de comer, y reorganiza los mismos objetos con otro criterio; con símbolos en una categoría conocida y en una red inventada de tres niveles y dos ramas, deriva la inclusión y la distinción entre ramas y transforma funciones de arriba abajo, de abajo arriba solo para algunos, sin mezclar ramas, y reconoce la que todos comparten (Villarroel y Luciano). Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con estímulos nuevos.',
  '- Tableta: imágenes de los bancos del Naming en cajas con su marca, símbolos sin significado y, en el puente, la red dibujada como cajas dentro de cajas.
- Fuera de la tableta: cajas reales con objetos (comida y ropa; apartados dentro de una caja), meter un objeto nuevo «en el mismo grupo que…» y preguntar «¿A qué caja va? ¿Se puede comer?», «Dime todo lo que sabes de…» y «¿En qué se parecen? ¿En qué se diferencian?» (Luciano et al., 2009).',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». Lea en voz alta el trozo de frase de arriba mientras la tableta ilumina lo que nombra y pulse «Siguiente»; con símbolos, el primero que se ilumina es «este» y el segundo, en azul, «estos». Las preguntas mezclan formas de respuesta: sí o no, tocar, «Toca todo lo que es verdad» (se eligen varias y se pulsa «Ya está»), «¿Qué tienen en común?» y «Una parte… y otra…»; al acabar cada bloque, la tableta da los aciertos por forma y avisa si una queda muy por debajo. En el vínculo, antes de empezar se comprueba que el alumno conoce la categoría del set. En la enseñanza, refuerce los aciertos; tras un error, la tableta repite lo dicho y deja solo lo correcto. En los tests no hay refuerzo ni ayudas.
Edad orientativa: la jerarquía es el marco más tardío. En desarrollo típico, la respuesta jerárquica con cajas aparece hacia los 4-6 años y la jerarquía arbitraria sigue poco desarrollada a los 7-8 (Mulhern et al., 2017; Kirsten y Stewart, 2021). Requiere fluidez en los demás marcos (Luciano et al., 2009).',
  '- Tras un error se repite lo dicho y queda solo lo correcto.
- Si no deriva tras dos tests (vínculo o redes): puente con la red dibujada como cajas dentro de cajas.
- En los tests, sin ayudas ni refuerzo.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Jerarquía * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Jerarquía * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Jerarquía * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con las cajas dibujadas')
  )
from dominios_curriculo d where d.id = 'ee214196-5afc-4272-8f9a-f2b48c4e878d'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones Jerárquicas');

-- Requisitos: Distinción, Comparación (la inclusión de clase compara cantidades; Ming et al.,
-- 2018) y características y funciones de los objetos, como pedía 3.6.2
insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, r.id from programas_base p
cross join (values
  ('2db90522-fb46-48b5-a062-27688d3b9835'::uuid),
  ('33f12086-7eb0-4747-bfea-15eac8a2c848'::uuid),
  ('5773c46f-0964-4168-a3cc-5cce6b4d5a46'::uuid),
  ('850a8aee-b613-4843-8283-812f68019b11'::uuid)
) as r(id)
where p.nombre = 'Derivar Relaciones Jerárquicas'
and not exists (select 1 from requisitos_programa x where x.programa_base_id = p.id and x.requisito_id = r.id);
