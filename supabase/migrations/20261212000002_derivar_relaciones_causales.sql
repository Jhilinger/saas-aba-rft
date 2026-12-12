-- «Derivar Relaciones Causales» (3.7.0): programa por marco generado por la app (decidido con el
-- usuario el 2026-12-12 tras revisar la literatura: no hay estudios de enseñanza con niños; se
-- parte de Hayes, Barnes-Holmes y Roche, 2001, 2.4.8 y cap. 10). Clave con botones de la tableta
-- que producen efectos («lo que hago yo»), viñetas de causa y efecto, cadenas y mezcla; vínculo
-- con un símbolo y su efecto y redes con dos símbolos encadenados, la mitad de las frases con el
-- efecto primero; opcional, dos causas y negación. Los sets los crea la app («Causales NN ·
-- <etapa> <enseñar|probar|puente>», ver app/dashboard/causales-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones Causales', 'rft', 'causal', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a causa y efecto con lo que hace y ve (botones de la tableta que producen efectos, viñetas y cadenas): qué ha hecho que pase algo, qué pasa si toca algo y qué pasa al final; con símbolos cuya relación causal se le dice, deriva la causa y el efecto, consigue el efecto que quiere tocando lo que hace falta, en parejas y en cadenas de dos, también cuando la frase dice primero el efecto («Sale la estrella si tocas este»). Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con estímulos nuevos.',
  '- Tableta: botones de colores y efectos (luz, campana, estrella…), viñetas de causa y efecto del banco, símbolos sin significado y cables visibles para el puente.
- Fuera de la tableta: juguetes de causa y efecto e interruptores reales, y preguntar «¿Por qué…?» y «¿Qué pasará si…?» en situaciones del día.',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». En «Toca este», el alumno toca el botón que se ilumina y ve lo que pasa; después lea la pregunta. Con símbolos, lea en voz alta el trozo de frase de arriba mientras la tableta ilumina lo que nombra y pulse «Siguiente». La mitad de las frases dicen primero el efecto: al acabar cada bloque, la tableta muestra los aciertos de cada mitad y avisa si falla bastante más con ellas. Cuando se pide conseguir un efecto, al tocar se produce. En la enseñanza, refuerce los aciertos; tras un error, la tableta repite lo dicho o lo hecho y deja solo la correcta. En los tests no hay refuerzo ni ayudas.',
  '- Tras un error se repite lo que ha pasado (o la frase) y queda solo la respuesta correcta.
- Si no deriva tras dos tests (vínculo o redes): puente con cables visibles entre cada causa y su efecto.
- En los tests, sin ayudas ni refuerzo; el efecto de lo que toca sí se produce.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Causales * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Causales * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Causales * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con los cables a la vista')
  )
from dominios_curriculo d where d.id = 'bf4ff90e-5048-4022-bfe5-843a540bbefb'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones Causales');

insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, r.id from programas_base p
cross join (values ('a83aa2a4-2d25-4799-8568-72e33ab14a81'::uuid), ('3a6a2ce4-3ac7-48cb-94de-db52d689617a'::uuid)) as r(id)
where p.nombre = 'Derivar Relaciones Causales'
and not exists (select 1 from requisitos_programa x where x.programa_base_id = p.id and x.requisito_id = r.id);
