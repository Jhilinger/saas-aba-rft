-- «Derivar Relaciones Espaciales» (3.4.0): programa por marco generado por la app (decidido
-- con el usuario el 2026-12-11 tras revisar May et al., 2017; Luke et al., 2011; Gibbs et al.,
-- 2023). Clave con escenas (encima/debajo, dentro/fuera, delante/detrás, izquierda/derecha,
-- decir la relación y mezcladas); vínculo con dos símbolos (inversa, colocar en cuadrícula y
-- transformación); redes en una y dos dimensiones y, opcional, la red de cuatro de May. Los
-- sets los crea la app («Espaciales NN · <etapa> <enseñar|probar|puente>», ver
-- app/dashboard/espaciales-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones Espaciales', 'rft', 'espacial', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a encima/debajo, dentro/fuera, delante/detrás e izquierda/derecha (las suyas) tocando la escena que se pide y diciendo la relación, también desde el otro objeto («¿Dónde está la caja?» → «Debajo de la pelota»); con dos símbolos cuya relación se le dice sin verla, deriva la inversa, los coloca en una cuadrícula y transforma una función (el agua cae desde arriba, se lee de izquierda a derecha); y deriva la relación entre los extremos de redes de tres símbolos en una y dos dimensiones. Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con estímulos nuevos.',
  '- Tableta: escenas del banco (seis parejas de objetos), imágenes juntas para izquierda y derecha, símbolos sin significado y una cuadrícula de 3 × 3.
- Fuera de la tableta: las mismas relaciones con objetos reales y con el propio cuerpo («Pon la pelota encima de la mesa», «Ponte detrás de la silla»).',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». Con símbolos, lea en voz alta el trozo de frase de arriba mientras la tableta ilumina el símbolo que nombra y pulse «Siguiente»; los símbolos se ven en fila y dónde está cada uno solo lo dice la frase. Al llegar la pregunta, el alumno toca una escena, una respuesta, un símbolo o una casilla. La izquierda y la derecha son siempre las del alumno, que mira la tableta de frente. En la enseñanza, refuerce los aciertos; tras un error, la tableta deja solo la correcta. En los tests no hay refuerzo ni ayudas. Al terminar, la red de cuatro de May es opcional.',
  '- En la enseñanza, tras un error la tableta deja solo la respuesta correcta para que el alumno la toque (sin «No»).
- Si no deriva tras dos tests (vínculo o redes): puente con la cuadrícula a la vista, donde cada símbolo aparece en su casilla al decir la frase (May et al., 2017).
- En los tests, sin ayudas ni refuerzo.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Espaciales * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Espaciales * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Espaciales * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con la cuadrícula')
  )
from dominios_curriculo d where d.id = '06e9ad4d-7b03-4654-b50f-b858e093104e'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones Espaciales');

insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, '33f12086-7eb0-4747-bfea-15eac8a2c848' from programas_base p
where p.nombre = 'Derivar Relaciones Espaciales'
and not exists (select 1 from requisitos_programa r where r.programa_base_id = p.id and r.requisito_id = '33f12086-7eb0-4747-bfea-15eac8a2c848');
