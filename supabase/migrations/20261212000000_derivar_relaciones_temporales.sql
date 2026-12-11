-- «Derivar Relaciones Temporales» (3.5.0): programa por marco generado por la app (decidido
-- con el usuario el 2026-12-12 tras revisar Neufeld, Stewart y McElwee, 2023; Barry, Neufeld y
-- Stewart, 2024). Clave con imágenes que aparecen una tras otra (dos, tres), viñetas de sucesos
-- y mezcla; vínculo con dos símbolos y redes con tres, la mitad de las frases en orden
-- contrario («va después que»). Los sets los crea la app («Temporales NN · <etapa>
-- <enseñar|probar|puente>», ver app/dashboard/temporales-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones Temporales', 'rft', 'temporal', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a «antes» y «después» con lo que ve (dos y tres imágenes que aparecen una tras otra, y viñetas de sucesos), tocando, con sí o no y diciéndolo; con símbolos cuya relación se le dice, deriva cuál va antes o después y los toca en el orden en que van, en parejas y en redes de tres, también cuando la frase se dice en orden contrario al del tiempo («Este va después que este»). Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con estímulos nuevos.',
  '- Tableta: imágenes del banco, viñetas de sucesos, símbolos sin significado y una línea del tiempo para el puente.
- Fuera de la tableta: hacer acciones en el orden que se dice («Aplaude después de tocarte la nariz»), como en Neufeld et al. (2023), y ordenar rutinas reales.',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». En la clave, las imágenes salen una tras otra y después todas a la vez; lea la pregunta y deje que responda. Con símbolos, lea en voz alta el trozo de frase de arriba mientras la tableta ilumina el símbolo que nombra y pulse «Siguiente». La mitad de las frases se dicen en orden contrario al del tiempo («Este va después que este»): al acabar cada bloque, la tableta muestra los aciertos de cada mitad y avisa si falla bastante más con «después», señal de que responde por el orden en que oye las cosas. En la enseñanza, refuerce los aciertos; tras un error, la tableta corrige. En los tests no hay refuerzo ni ayudas.',
  '- En la clave, tras un error la secuencia se repite con «Antes» y «Después» debajo y queda solo la correcta (Barry et al., 2024).
- Con símbolos, tras un error queda solo la respuesta correcta; al tocar en orden, la tableta guía el orden correcto.
- Si no deriva tras dos tests (vínculo o redes): puente con una línea del tiempo donde cada símbolo cae en su hueco al decir la frase.
- En los tests, sin ayudas ni refuerzo.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Temporales * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Temporales * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Temporales * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con la línea del tiempo')
  )
from dominios_curriculo d where d.id = 'dfbf01ba-8045-4522-a787-dd67f194e4b1'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones Temporales');

insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, '33f12086-7eb0-4747-bfea-15eac8a2c848' from programas_base p
where p.nombre = 'Derivar Relaciones Temporales'
and not exists (select 1 from requisitos_programa r where r.programa_base_id = p.id and r.requisito_id = '33f12086-7eb0-4747-bfea-15eac8a2c848');
