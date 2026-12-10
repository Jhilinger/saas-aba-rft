-- «Derivar Relaciones de Comparación» (3.2.0): programa por marco generado por la app
-- (decidido con el usuario el 2026-12-10 tras revisar Barnes-Holmes et al., 2004; Berens y
-- Hayes, 2007; Gorham et al., 2009; Dunne et al., 2014). Clave con cantidades y dimensiones;
-- monedas idénticas con la relación dicha en cada ensayo. Los sets los crea la app
-- («Comparación NN · <etapa> <enseñar|probar|puente>», ver app/dashboard/comparacion-generada.ts).
insert into programas_base (
  nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, secuencia_rft
)
select
  'Derivar Relaciones de Comparación', 'rft', 'comparacion', 'combinatorio', d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 12, 2, 83,
  'Responde a «más» y «menos» con lo que se ve (cantidad, tamaño, longitud y altura) y entre tres; y, con monedas iguales cuya relación se le dice («Esta moneda compra más caramelos que esta»), elige la que compra más o menos caramelos en parejas, en series de tres a cinco, entre monedas no contiguas y sin orden. Criterio: 83 % en la enseñanza (2 bloques seguidos) y en cada test a la primera, con monedas nuevas.',
  '- Tableta: imágenes del banco (cantidades, tamaños, lápices y torres) y monedas iguales con símbolos sin significado.
- Para el puente, si falla: caramelos sobre las monedas en la pantalla; fuera de la tableta, monedas o fichas reales con montones de caramelos.',
  'La app prepara los sets y lleva el recorrido: siga las fases con «Empezar». Con monedas, lea en voz alta el trozo de frase que sale arriba mientras la tableta ilumina la moneda que nombra y pulse «Siguiente»; al llegar la pregunta, el alumno toca. En la enseñanza, refuerce los aciertos; tras un error, la tableta deja solo la correcta. En los tests no hay refuerzo ni ayudas.',
  '- En la enseñanza, tras un error la tableta deja solo la opción correcta para que el alumno la toque (sin «No»).
- Si no deriva tras dos tests: puente con caramelos sobre las monedas.
- En los tests y en la comprobación, sin ayudas ni refuerzo.',
  jsonb_build_array(
    jsonb_build_object('grupo', 'Comparación * · * enseñar', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'enseñar'),
    jsonb_build_object('grupo', 'Comparación * · * probar', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'test con un set nuevo'),
    jsonb_build_object('grupo', 'Comparación * · * puente', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'puente con caramelos')
  )
from dominios_curriculo d where d.id = '14d439d8-9873-477a-a055-4fc2d31ce663'
and not exists (select 1 from programas_base where nombre = 'Derivar Relaciones de Comparación');

insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, 'c5d61854-d435-4fad-81fd-4f02a1d17e63' from programas_base p
where p.nombre = 'Derivar Relaciones de Comparación'
and not exists (select 1 from requisitos_programa r where r.programa_base_id = p.id and r.requisito_id = 'c5d61854-d435-4fad-81fd-4f02a1d17e63');
