-- 3.2: «Comparar Números». Se entrena qué número es más grande y se prueba,
-- sin enseñarlo, cuál es más pequeño (derivación mutua del marco de
-- comparación). Cada clase pregunta por dos números escritos.
begin;
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 3 and numero = 2), $t$Comparar Números$t$, 4, $t$3.2 · Marcos Relacionales de Comparación$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno dice cuál de dos números es más grande y deriva, sin haberlo entrenado, cuál es más pequeño, con números hasta 20, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 2 miembros:

A: El número más grande
B: El número más pequeño

(Los dibuja la tableta; con material, tarjetas con los números.)$t$, $t$(Aplicables en el entrenamiento; en el test, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Visual: una recta numérica a la vista
- Gestual: señalar en la recta numérica dónde está cada número
- Verbal parcial: contar en voz alta hasta el número más grande
- Modelado: el terapeuta responde primero con otra pareja$t$, $t$Requisito previo: el alumno lee los números ("Números: Nombre, Grafía y Cantidad", dominio 2.8) y responde a las claves de comparación ("Abstraer Claves Relacionales de Comparación", dominio 3.2).

Por qué se hace así: «más grande» y «más pequeño» son la misma relación vista desde los dos lados. Se enseña cuál de dos números es más grande y se comprueba si el alumno deriva cuál es más pequeño sin haberlo enseñado. En la línea de Barnes-Holmes, niños pequeños y niños con autismo aprendieron a derivar «más que / menos que» (con monedas) mediante entrenamiento con múltiples ejemplares: por eso hay ocho grupos con números distintos.

Fase 1 - Entrenamiento (A → B): "¿Cuál es más grande, el 5 o el 3?". El alumno toca el número.
Fase 2 - Test (B → A), sin entrenamiento: "¿Cuál es más pequeño, el 5 o el 3?". No refuerce diferencialmente.

Grupos: hasta 10 (1 a 4), del 10 al 20 (5 y 6) y números seguidos, que son los más difíciles (7 y 8). El orden de los dos números en la pregunta cambia, para que no se responda por la posición.

Después: comparar el valor de monedas y billetes («¿Qué vale más?», "Monedas y Billetes", dominio 2.8) y tres números a la vez («¿Cuál es el más grande?»).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B · Test de vínculo mutuo B → A.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]'::jsonb, '{"pasos": {}, "alternativas": {}}'::jsonb, '{}'::jsonb, $t$mutuo$t$, $t$comparacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Comparar Números$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{"entrenamiento:A→B": "5", "test_mutuo:B→A": "3"}'::jsonb, '{"entrenamiento:A→B": ["5", "3"], "test_mutuo:B→A": ["5", "3"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 5 o el 3?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 5 o el 3?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 5$t$, $t$A1$t$, 'A', '{"t": "5"}'::jsonb), ($t$Número 3$t$, $t$B1$t$, 'B', '{"t": "3"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{"entrenamiento:A→B": "4", "test_mutuo:B→A": "2"}'::jsonb, '{"entrenamiento:A→B": ["2", "4"], "test_mutuo:B→A": ["2", "4"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 2 o el 4?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 2 o el 4?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 4$t$, $t$A2$t$, 'A', '{"t": "4"}'::jsonb), ($t$Número 2$t$, $t$B2$t$, 'B', '{"t": "2"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{"entrenamiento:A→B": "6", "test_mutuo:B→A": "1"}'::jsonb, '{"entrenamiento:A→B": ["6", "1"], "test_mutuo:B→A": ["6", "1"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 6 o el 1?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 6 o el 1?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 6$t$, $t$A3$t$, 'A', '{"t": "6"}'::jsonb), ($t$Número 1$t$, $t$B3$t$, 'B', '{"t": "1"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{"entrenamiento:A→B": "7", "test_mutuo:B→A": "3"}'::jsonb, '{"entrenamiento:A→B": ["3", "7"], "test_mutuo:B→A": ["3", "7"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 3 o el 7?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 3 o el 7?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 7$t$, $t$A4$t$, 'A', '{"t": "7"}'::jsonb), ($t$Número 3$t$, $t$B4$t$, 'B', '{"t": "3"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{"entrenamiento:A→B": "8", "test_mutuo:B→A": "2"}'::jsonb, '{"entrenamiento:A→B": ["8", "2"], "test_mutuo:B→A": ["8", "2"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 8 o el 2?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 8 o el 2?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 8$t$, $t$A5$t$, 'A', '{"t": "8"}'::jsonb), ($t$Número 2$t$, $t$B5$t$, 'B', '{"t": "2"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{"entrenamiento:A→B": "9", "test_mutuo:B→A": "4"}'::jsonb, '{"entrenamiento:A→B": ["4", "9"], "test_mutuo:B→A": ["4", "9"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 4 o el 9?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 4 o el 9?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 9$t$, $t$A6$t$, 'A', '{"t": "9"}'::jsonb), ($t$Número 4$t$, $t$B6$t$, 'B', '{"t": "4"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{"entrenamiento:A→B": "9", "test_mutuo:B→A": "6"}'::jsonb, '{"entrenamiento:A→B": ["9", "6"], "test_mutuo:B→A": ["9", "6"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 9 o el 6?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 9 o el 6?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 9$t$, $t$A7$t$, 'A', '{"t": "9"}'::jsonb), ($t$Número 6$t$, $t$B7$t$, 'B', '{"t": "6"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{"entrenamiento:A→B": "8", "test_mutuo:B→A": "5"}'::jsonb, '{"entrenamiento:A→B": ["5", "8"], "test_mutuo:B→A": ["5", "8"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 5 o el 8?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 5 o el 8?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 8$t$, $t$A8$t$, 'A', '{"t": "8"}'::jsonb), ($t$Número 5$t$, $t$B8$t$, 'B', '{"t": "5"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{"entrenamiento:A→B": "7", "test_mutuo:B→A": "1"}'::jsonb, '{"entrenamiento:A→B": ["7", "1"], "test_mutuo:B→A": ["7", "1"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 7 o el 1?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 7 o el 1?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 7$t$, $t$A9$t$, 'A', '{"t": "7"}'::jsonb), ($t$Número 1$t$, $t$B9$t$, 'B', '{"t": "1"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{"entrenamiento:A→B": "10", "test_mutuo:B→A": "4"}'::jsonb, '{"entrenamiento:A→B": ["10", "4"], "test_mutuo:B→A": ["10", "4"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 10 o el 4?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 10 o el 4?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 10$t$, $t$A10$t$, 'A', '{"t": "10"}'::jsonb), ($t$Número 4$t$, $t$B10$t$, 'B', '{"t": "4"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{"entrenamiento:A→B": "6", "test_mutuo:B→A": "3"}'::jsonb, '{"entrenamiento:A→B": ["3", "6"], "test_mutuo:B→A": ["3", "6"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 3 o el 6?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 3 o el 6?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 6$t$, $t$A11$t$, 'A', '{"t": "6"}'::jsonb), ($t$Número 3$t$, $t$B11$t$, 'B', '{"t": "3"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{"entrenamiento:A→B": "9", "test_mutuo:B→A": "2"}'::jsonb, '{"entrenamiento:A→B": ["9", "2"], "test_mutuo:B→A": ["9", "2"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 9 o el 2?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 9 o el 2?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 9$t$, $t$A12$t$, 'A', '{"t": "9"}'::jsonb), ($t$Número 2$t$, $t$B12$t$, 'B', '{"t": "2"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{"entrenamiento:A→B": "15", "test_mutuo:B→A": "12"}'::jsonb, '{"entrenamiento:A→B": ["12", "15"], "test_mutuo:B→A": ["12", "15"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 12 o el 15?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 12 o el 15?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 15$t$, $t$A13$t$, 'A', '{"t": "15"}'::jsonb), ($t$Número 12$t$, $t$B13$t$, 'B', '{"t": "12"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{"entrenamiento:A→B": "18", "test_mutuo:B→A": "11"}'::jsonb, '{"entrenamiento:A→B": ["18", "11"], "test_mutuo:B→A": ["18", "11"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 18 o el 11?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 18 o el 11?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 18$t$, $t$A14$t$, 'A', '{"t": "18"}'::jsonb), ($t$Número 11$t$, $t$B14$t$, 'B', '{"t": "11"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{"entrenamiento:A→B": "19", "test_mutuo:B→A": "14"}'::jsonb, '{"entrenamiento:A→B": ["14", "19"], "test_mutuo:B→A": ["14", "19"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 14 o el 19?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 14 o el 19?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 19$t$, $t$A15$t$, 'A', '{"t": "19"}'::jsonb), ($t$Número 14$t$, $t$B15$t$, 'B', '{"t": "14"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 6$t$, $t$Clase 16$t$, '{"entrenamiento:A→B": "20", "test_mutuo:B→A": "13"}'::jsonb, '{"entrenamiento:A→B": ["20", "13"], "test_mutuo:B→A": ["20", "13"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 20 o el 13?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 20 o el 13?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 20$t$, $t$A16$t$, 'A', '{"t": "20"}'::jsonb), ($t$Número 13$t$, $t$B16$t$, 'B', '{"t": "13"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 6$t$, $t$Clase 17$t$, '{"entrenamiento:A→B": "17", "test_mutuo:B→A": "16"}'::jsonb, '{"entrenamiento:A→B": ["16", "17"], "test_mutuo:B→A": ["16", "17"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 16 o el 17?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 16 o el 17?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 17$t$, $t$A17$t$, 'A', '{"t": "17"}'::jsonb), ($t$Número 16$t$, $t$B17$t$, 'B', '{"t": "16"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 6$t$, $t$Clase 18$t$, '{"entrenamiento:A→B": "11", "test_mutuo:B→A": "10"}'::jsonb, '{"entrenamiento:A→B": ["11", "10"], "test_mutuo:B→A": ["11", "10"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 11 o el 10?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 11 o el 10?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 11$t$, $t$A18$t$, 'A', '{"t": "11"}'::jsonb), ($t$Número 10$t$, $t$B18$t$, 'B', '{"t": "10"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 7$t$, $t$Clase 19$t$, '{"entrenamiento:A→B": "5", "test_mutuo:B→A": "4"}'::jsonb, '{"entrenamiento:A→B": ["4", "5"], "test_mutuo:B→A": ["4", "5"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 4 o el 5?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 4 o el 5?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 5$t$, $t$A19$t$, 'A', '{"t": "5"}'::jsonb), ($t$Número 4$t$, $t$B19$t$, 'B', '{"t": "4"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 7$t$, $t$Clase 20$t$, '{"entrenamiento:A→B": "9", "test_mutuo:B→A": "8"}'::jsonb, '{"entrenamiento:A→B": ["9", "8"], "test_mutuo:B→A": ["9", "8"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 9 o el 8?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 9 o el 8?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 9$t$, $t$A20$t$, 'A', '{"t": "9"}'::jsonb), ($t$Número 8$t$, $t$B20$t$, 'B', '{"t": "8"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 7$t$, $t$Clase 21$t$, '{"entrenamiento:A→B": "7", "test_mutuo:B→A": "6"}'::jsonb, '{"entrenamiento:A→B": ["6", "7"], "test_mutuo:B→A": ["6", "7"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 6 o el 7?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 6 o el 7?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 7$t$, $t$A21$t$, 'A', '{"t": "7"}'::jsonb), ($t$Número 6$t$, $t$B21$t$, 'B', '{"t": "6"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 8$t$, $t$Clase 22$t$, '{"entrenamiento:A→B": "16", "test_mutuo:B→A": "15"}'::jsonb, '{"entrenamiento:A→B": ["15", "16"], "test_mutuo:B→A": ["15", "16"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 15 o el 16?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 15 o el 16?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 16$t$, $t$A22$t$, 'A', '{"t": "16"}'::jsonb), ($t$Número 15$t$, $t$B22$t$, 'B', '{"t": "15"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 8$t$, $t$Clase 23$t$, '{"entrenamiento:A→B": "20", "test_mutuo:B→A": "19"}'::jsonb, '{"entrenamiento:A→B": ["19", "20"], "test_mutuo:B→A": ["19", "20"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 19 o el 20?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 19 o el 20?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 20$t$, $t$A23$t$, 'A', '{"t": "20"}'::jsonb), ($t$Número 19$t$, $t$B23$t$, 'B', '{"t": "19"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase, consignas)
  select id, $t$Grupo 8$t$, $t$Clase 24$t$, '{"entrenamiento:A→B": "13", "test_mutuo:B→A": "12"}'::jsonb, '{"entrenamiento:A→B": ["13", "12"], "test_mutuo:B→A": ["13", "12"]}'::jsonb, '{"entrenamiento:A→B": "¿Cuál es más grande, el 13 o el 12?", "test_mutuo:B→A": "¿Cuál es más pequeño, el 13 o el 12?"}'::jsonb from programas_base where clinica_id is null and nombre = 'Comparar Números'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Número 13$t$, $t$A24$t$, 'A', '{"t": "13"}'::jsonb), ($t$Número 12$t$, $t$B24$t$, 'B', '{"t": "12"}'::jsonb)) as v(n, e, p, pa);
commit;
