-- «Derivar Relaciones de Distinción» (3.3.0): programa por marco generado por la app
-- (decidido con el usuario el 2026-12-11 tras revisar Luciano et al., 2009, 6.3; Dunne et al.,
-- 2014, estudio 3; Hayes et al., 2001). Clave con figuras (igual/diferente, por dimensión,
-- mezcladas, tarjeta boca abajo y tres tarjetas con «No se sabe»); vínculo con objetos de
-- color conocido y símbolos; redes de tres símbolos. Los sets los crea la app
-- («Distinción NN · <etapa> <enseñar|probar|puente>», ver app/dashboard/distincion-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones de Distinción', 'rft', 'distincion', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a «igual» y «diferente» con figuras (en conjunto y por color, forma y tamaño) y ante tarjetas boca abajo de las que se le dice cómo son; con un objeto de color conocido y un símbolo cuya relación se le dice («Este es de un color diferente que la fresa»), deriva la relación inversa, el color del símbolo y que lo no dicho no se sabe; y en redes de tres símbolos responde «igual», «diferente» o «no se sabe» según la red. Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con estímulos nuevos.',
  '- Tableta: figuras geométricas, objetos del banco de color conocido y símbolos sin significado.
- Fuera de la tableta: igual y diferente con tacto, olor y sabor (texturas, olores y sabores reales), como propone Luciano (2009).',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». Cuando haya relación que decir, lea en voz alta el trozo de frase que sale arriba mientras la tableta ilumina lo que nombra y pulse «Siguiente»; al llegar la pregunta, el alumno toca la respuesta. Diga siempre la dimensión («de color diferente»): «diferente» sin más no permite saber cómo es el otro. Antes de cada set de objetos, la app pide comprobar que conoce sus colores y cambia los que no sabe. En la enseñanza, refuerce los aciertos; tras un error, la tableta deja solo la correcta. En los tests no hay refuerzo ni ayudas.',
  '- En la enseñanza, tras un error la tableta deja solo la respuesta correcta para que el alumno la toque (sin «No»).
- Con tarjetas boca abajo, al responder en la enseñanza se dan la vuelta: el alumno ve si lo dicho se cumple y por qué a veces no se sabe.
- Si no deriva tras dos tests (vínculo o redes): puente con tarjetas boca abajo.
- En los tests y en la comprobación, sin ayudas ni refuerzo.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Distinción * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Distinción * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Distinción * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con tarjetas boca abajo')
  )
from dominios_curriculo d where d.id = '0ed197e8-9f8e-4fbe-bf94-5b268eefa493'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones de Distinción');

insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, '33f12086-7eb0-4747-bfea-15eac8a2c848' from programas_base p
where p.nombre = 'Derivar Relaciones de Distinción'
and not exists (select 1 from requisitos_programa r where r.programa_base_id = p.id and r.requisito_id = '33f12086-7eb0-4747-bfea-15eac8a2c848');
