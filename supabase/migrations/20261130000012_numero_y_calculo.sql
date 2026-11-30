-- Nivel 2 reordenado (2/2): dominio 2.8 «Número y Cálculo». Números (nombre,
-- grafía y cantidad, ahora con lectura del número y cantidades hasta 20 en
-- cuadros de diez), escribir números (elegir y copiar; el dictado como test),
-- formar cantidades, orden de los números (después → antes derivado), sumar y
-- restar por equivalencia, monedas y billetes con su valor (Keintz, Miguel,
-- Kao y Finn, 2011) y la hora (reloj de agujas, digital y hora dicha).
begin;
update programas_base set dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 8), orden = 1, area = $t$2.8 · Número y Cálculo$t$,
  nombre = 'Números: Nombre, Grafía y Cantidad', secuencia_rft = '[{"fase": "entrenamiento", "origen": "A", "destino": "C"}, {"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "test_mutuo", "origen": "C", "destino": "A"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}, {"fase": "test_combinatorio", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "C", "destino": "B"}]'::jsonb, consignas = '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:A→C": "Toca {muestra}", "test_combinatorio:B→C": "Toca el igual", "test_combinatorio:C→B": "Toca el igual", "test_mutuo:C→A": "¿Cuántos hay?", "test_mutuo:B→A": "¿Qué número es?"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "Señala {muestra}", "B→C": "¿Cuál es igual?", "C→B": "¿Cuál es igual?", "C→A": "¿Cuántos son?", "B→A": "Dime qué número es"}}'::jsonb, direccion_objetivo = 'aumentar',
  objetivo = 'El alumno relaciona el nombre de un número, su grafía y la cantidad, responde a "¿Cuántos hay?" con el total (cardinalidad) y lee el número sin haberlo entrenado' || $t$, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$,
  instrucciones_terapeuta = replace(replace(replace(replace(replace(replace(instrucciones_terapeuta,
    '1. A → C: diga el número y pida al alumno que entregue esa cantidad de objetos de un montón ("Dame tres"). Registre como correcta solo la entrega de la cantidad exacta.',
    '1. A → C: diga el número y el alumno toca la cantidad que corresponde ("Toca tres"). Entregar una cantidad de un montón («Dame tres») se trabaja en "Formar Cantidades".'),
    '1. B → C: presente la grafía y pida "Toca donde hay este número de cosas", junto a conjuntos distractores.', '1. B → C: presente la grafía y pida "Toca el igual", junto a otras cantidades.'),
    '2. C → B: presente el conjunto y pida "Toca su número", junto a grafías distractoras.', '2. C → B: presente la cantidad y pida "Toca el igual", junto a otras grafías.'),
    ' y vincula el nombre de cada número con su grafía (ver "Vincular Mutuamente Números con sus Nombres" del dominio 2.3 y "Vincular Mutuamente Números con sus Grafías" del dominio 2.3)', ''),
    '- Entrenamiento: A → C ("Dame tres") y A → B ("Toca el tres")', '- Entrenamiento: A → C ("Toca tres") y A → B ("Toca tres")'),
    '- Test de vínculo mutuo: C → A ("¿Cuántos hay?")', '- Test de vínculo mutuo: C → A ("¿Cuántos hay?") y B → A ("¿Qué número es?": leer el número)')
    || $t$

Grupos: los grupos 1 a 8 llegan al 6 con dibujos del banco; los grupos 9 a 11 llegan al 20 con puntos en cuadros de diez (los dibuja la tableta). Pase a los siguientes cuando el alumno cuente esas cantidades ("Contar Objetos", dominio 1.4).$t$
where clinica_id is null and activo and nombre = 'Vincular Números, Grafías y Cantidades';
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 7 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"siete"$t$, 'A', 'A', null::jsonb), ($t$Grafía 7$t$, 'B', 'B', '{"t": "7"}'::jsonb), ($t$7 puntos$t$, 'C', 'C', '{"puntos": 7}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 8 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"ocho"$t$, 'A', 'A', null::jsonb), ($t$Grafía 8$t$, 'B', 'B', '{"t": "8"}'::jsonb), ($t$8 puntos$t$, 'C', 'C', '{"puntos": 8}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 9 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"nueve"$t$, 'A', 'A', null::jsonb), ($t$Grafía 9$t$, 'B', 'B', '{"t": "9"}'::jsonb), ($t$9 puntos$t$, 'C', 'C', '{"puntos": 9}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 10 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"diez"$t$, 'A', 'A', null::jsonb), ($t$Grafía 10$t$, 'B', 'B', '{"t": "10"}'::jsonb), ($t$10 puntos$t$, 'C', 'C', '{"puntos": 10}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 12 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"doce"$t$, 'A', 'A', null::jsonb), ($t$Grafía 12$t$, 'B', 'B', '{"t": "12"}'::jsonb), ($t$12 puntos$t$, 'C', 'C', '{"puntos": 12}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 15 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"quince"$t$, 'A', 'A', null::jsonb), ($t$Grafía 15$t$, 'B', 'B', '{"t": "15"}'::jsonb), ($t$15 puntos$t$, 'C', 'C', '{"puntos": 15}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11$t$, $t$Clase 11 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"once"$t$, 'A', 'A', null::jsonb), ($t$Grafía 11$t$, 'B', 'B', '{"t": "11"}'::jsonb), ($t$11 puntos$t$, 'C', 'C', '{"puntos": 11}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11$t$, $t$Clase 16 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"dieciséis"$t$, 'A', 'A', null::jsonb), ($t$Grafía 16$t$, 'B', 'B', '{"t": "16"}'::jsonb), ($t$16 puntos$t$, 'C', 'C', '{"puntos": 16}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11$t$, $t$Clase 20 puntos$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Números: Nombre, Grafía y Cantidad'
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla from k, (values ($t$"veinte"$t$, 'A', 'A', null::jsonb), ($t$Grafía 20$t$, 'B', 'B', '{"t": "20"}'::jsonb), ($t$20 puntos$t$, 'C', 'C', '{"puntos": 20}'::jsonb)) as v(nombre, etiqueta, posicion, pantalla);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 8), $t$Escribir Números$t$, 2, $t$2.8 · Número y Cálculo$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno escribe números al dictado tras aprender a elegirlos y a copiarlos, sin haber entrenado el dictado, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 3 miembros:

A: Número oído
B: Grafía (modelo)
C: Escrito a mano por el alumno$t$, $t$(Aplicables en el entrenamiento; en el test, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar el punto de inicio del trazo
- Visual: dejar el modelo a la vista un momento
- Modelado: el terapeuta escribe primero otro número como ejemplo
- Física parcial: guiar la mano del alumno$t$, $t$Requisito previo: el alumno relaciona el nombre y la grafía de los números ("Números: Nombre, Grafía y Cantidad", dominio 2.8) y copia números con lápiz ("Copiar Números", dominio 1.5).

Como en la escritura de palabras (de Rose, de Souza y Hanna, 1996): se enseña a elegir el número escrito al oírlo y a copiarlo; la escritura al dictado se prueba sin enseñarla y solo se entrena si no aparece.

Fase 1 - Entrenamiento: A → B ("Toca tres") y B → C (lo copia a mano con el modelo a la vista).
Fase 2 - Test, sin entrenamiento: A → C ("Escribe tres"). Al terminar aparece el modelo para comparar; decide usted.

En la tableta los números se dibujan con el orden y la dirección de sus trazos. Compruebe el dictado también en papel antes de darlo por dominado.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B y B → C · Test de vínculo combinatorio A → C.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "A", "destino": "C"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Copia", "test_combinatorio:A→C": "Escribe {muestra}"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "¿Cómo se escribe {muestra}?"}}'::jsonb, '{"entrenamiento:B→C": {"tipo": "copia", "opciones": []}, "test_combinatorio:A→C": {"tipo": "escritura", "opciones": []}}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"uno"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 1$t$, $t$B1$t$, $t$B$t$, '{"t": "1"}'::jsonb, null), ($t$Escrito a mano 1$t$, $t$C1$t$, $t$C$t$, '{"t": "1"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dos"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 2$t$, $t$B2$t$, $t$B$t$, '{"t": "2"}'::jsonb, null), ($t$Escrito a mano 2$t$, $t$C2$t$, $t$C$t$, '{"t": "2"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"tres"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 3$t$, $t$B3$t$, $t$B$t$, '{"t": "3"}'::jsonb, null), ($t$Escrito a mano 3$t$, $t$C3$t$, $t$C$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuatro"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 4$t$, $t$B4$t$, $t$B$t$, '{"t": "4"}'::jsonb, null), ($t$Escrito a mano 4$t$, $t$C4$t$, $t$C$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cinco"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 5$t$, $t$B5$t$, $t$B$t$, '{"t": "5"}'::jsonb, null), ($t$Escrito a mano 5$t$, $t$C5$t$, $t$C$t$, '{"t": "5"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"seis"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 6$t$, $t$B6$t$, $t$B$t$, '{"t": "6"}'::jsonb, null), ($t$Escrito a mano 6$t$, $t$C6$t$, $t$C$t$, '{"t": "6"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"siete"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 7$t$, $t$B7$t$, $t$B$t$, '{"t": "7"}'::jsonb, null), ($t$Escrito a mano 7$t$, $t$C7$t$, $t$C$t$, '{"t": "7"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ocho"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 8$t$, $t$B8$t$, $t$B$t$, '{"t": "8"}'::jsonb, null), ($t$Escrito a mano 8$t$, $t$C8$t$, $t$C$t$, '{"t": "8"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"nueve"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 9$t$, $t$B9$t$, $t$B$t$, '{"t": "9"}'::jsonb, null), ($t$Escrito a mano 9$t$, $t$C9$t$, $t$C$t$, '{"t": "9"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cero"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 0$t$, $t$B10$t$, $t$B$t$, '{"t": "0"}'::jsonb, null), ($t$Escrito a mano 0$t$, $t$C10$t$, $t$C$t$, '{"t": "0"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"diez"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 10$t$, $t$B11$t$, $t$B$t$, '{"t": "10"}'::jsonb, null), ($t$Escrito a mano 10$t$, $t$C11$t$, $t$C$t$, '{"t": "10"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"doce"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 12$t$, $t$B12$t$, $t$B$t$, '{"t": "12"}'::jsonb, null), ($t$Escrito a mano 12$t$, $t$C12$t$, $t$C$t$, '{"t": "12"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"quince"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 15$t$, $t$B13$t$, $t$B$t$, '{"t": "15"}'::jsonb, null), ($t$Escrito a mano 15$t$, $t$C13$t$, $t$C$t$, '{"t": "15"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dieciocho"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 18$t$, $t$B14$t$, $t$B$t$, '{"t": "18"}'::jsonb, null), ($t$Escrito a mano 18$t$, $t$C14$t$, $t$C$t$, '{"t": "18"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"veinte"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Grafía 20$t$, $t$B15$t$, $t$B$t$, '{"t": "20"}'::jsonb, null), ($t$Escrito a mano 20$t$, $t$C15$t$, $t$C$t$, '{"t": "20"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 8), 'Formar Cantidades', 3, $t$2.8 · Número y Cálculo$t$, 'aba_clasico', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90,
  $t$El alumno entrega de un montón la cantidad de objetos que se le pide ("Dame tres") y para al llegar, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$,
  $t$- Un montón de objetos iguales (bloques, fichas, coches pequeños) con más de los que se piden
- Una bandeja o caja donde dejarlos$t$,
  $t$- Gestual: señalar cada objeto mientras el alumno cuenta
- Visual: una tarjeta con el número y otros tantos puntos
- Verbal parcial: contar en voz alta los primeros con él
- Modelado: el terapeuta forma otra cantidad como ejemplo
- Física parcial: guiar la mano en cada objeto$t$,
  $t$Requisito previo: el alumno cuenta objetos con correspondencia uno a uno ("Contar Objetos", dominio 1.4) y responde a "¿Cuántos hay?" ("Números: Nombre, Grafía y Cantidad", dominio 2.8).

Por qué se trabaja aparte: entregar una cantidad («Dame tres») exige contar y parar en el número pedido, que es distinto de reconocer la cantidad. Es una de las pruebas clásicas de que el niño entiende el número.

1. Ponga delante del alumno un montón con más objetos de los que va a pedir.
2. Pida una cantidad: "Dame tres". Puede variar la forma: "Pon tres en la caja", "Coge tres".
3. Registre como correcta solo la entrega de la cantidad exacta, parando sin que se lo diga.
4. Varíe el tipo de objetos y el orden de las cantidades.

Escalones: el programa trae un conjunto por escalón: «Hasta 3», «Hasta 5» y «Hasta 10». Cuando domine uno, pase al siguiente.

Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.$t$
where not exists (select 1 from programas_base where clinica_id is null and nombre = 'Formar Cantidades');
with c as (insert into conjuntos_estimulos_base (programa_base_id, nombre, orden) select id, $t$Hasta 3$t$, 1 from programas_base where clinica_id is null and nombre = 'Formar Cantidades' returning id)
insert into estimulos_base (conjunto_id, nombre, orden) select c.id, v.n, v.o from c, (values ($t$Dame uno$t$, 1), ($t$Dame dos$t$, 2), ($t$Dame tres$t$, 3)) as v(n, o);
with c as (insert into conjuntos_estimulos_base (programa_base_id, nombre, orden) select id, $t$Hasta 5$t$, 2 from programas_base where clinica_id is null and nombre = 'Formar Cantidades' returning id)
insert into estimulos_base (conjunto_id, nombre, orden) select c.id, v.n, v.o from c, (values ($t$Dame tres$t$, 1), ($t$Dame cuatro$t$, 2), ($t$Dame cinco$t$, 3)) as v(n, o);
with c as (insert into conjuntos_estimulos_base (programa_base_id, nombre, orden) select id, $t$Hasta 10$t$, 3 from programas_base where clinica_id is null and nombre = 'Formar Cantidades' returning id)
insert into estimulos_base (conjunto_id, nombre, orden) select c.id, v.n, v.o from c, (values ($t$Dame seis$t$, 1), ($t$Dame ocho$t$, 2), ($t$Dame diez$t$, 3)) as v(n, o);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 8), $t$Orden de los Números$t$, 4, $t$2.8 · Número y Cálculo$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno dice qué número va después de otro y deriva, sin haberlo entrenado, cuál va antes, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 2 miembros:

A: Un número
B: El número que va después$t$, $t$(Aplicables en el entrenamiento; en el test, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Visual: una recta numérica a la vista
- Verbal parcial: contar en voz alta hasta el número
- Gestual: señalar en la recta numérica
- Modelado: el terapeuta responde primero con otro número$t$, $t$Requisito previo: el alumno continúa la serie numérica ("Continuar conteo", dominio 1.4) y lee los números ("Números: Nombre, Grafía y Cantidad", dominio 2.8).

Por qué se hace así: «después» y «antes» son la misma relación vista desde los dos lados (marco temporal o de orden). Se enseña qué número va después y se comprueba si el alumno deriva cuál va antes sin haberlo enseñado.

Fase 1 - Entrenamiento (A → B): muestre un número y pregunte "¿Qué número va después?"; el alumno elige entre los números del grupo.
Fase 2 - Test (B → A), sin entrenamiento: muestre un número y pregunte "¿Qué número va antes?". No refuerce diferencialmente.

Generalización: el número que falta en una serie (3, _, 5) y la recta numérica, con números nuevos del mismo tramo.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B · Test de vínculo mutuo B → A.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "¿Qué número va después?", "test_mutuo:B→A": "¿Qué número va antes?"}, "alternativas": {"A→B": "¿Cuál es el siguiente?", "B→A": "¿Cuál es el anterior?"}}'::jsonb, '{}'::jsonb, $t$mutuo$t$, $t$temporal$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 1$t$, $t$A1$t$, $t$A$t$, '{"t": "1"}'::jsonb, null), ($t$Número 2$t$, $t$B1$t$, $t$B$t$, '{"t": "2"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 3$t$, $t$A2$t$, $t$A$t$, '{"t": "3"}'::jsonb, null), ($t$Número 4$t$, $t$B2$t$, $t$B$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 5$t$, $t$A3$t$, $t$A$t$, '{"t": "5"}'::jsonb, null), ($t$Número 6$t$, $t$B3$t$, $t$B$t$, '{"t": "6"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 2$t$, $t$A4$t$, $t$A$t$, '{"t": "2"}'::jsonb, null), ($t$Número 3$t$, $t$B4$t$, $t$B$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 4$t$, $t$A5$t$, $t$A$t$, '{"t": "4"}'::jsonb, null), ($t$Número 5$t$, $t$B5$t$, $t$B$t$, '{"t": "5"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 6$t$, $t$A6$t$, $t$A$t$, '{"t": "6"}'::jsonb, null), ($t$Número 7$t$, $t$B6$t$, $t$B$t$, '{"t": "7"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 7$t$, $t$A7$t$, $t$A$t$, '{"t": "7"}'::jsonb, null), ($t$Número 8$t$, $t$B7$t$, $t$B$t$, '{"t": "8"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 8$t$, $t$A8$t$, $t$A$t$, '{"t": "8"}'::jsonb, null), ($t$Número 9$t$, $t$B8$t$, $t$B$t$, '{"t": "9"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 9$t$, $t$A9$t$, $t$A$t$, '{"t": "9"}'::jsonb, null), ($t$Número 10$t$, $t$B9$t$, $t$B$t$, '{"t": "10"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 10$t$, $t$A10$t$, $t$A$t$, '{"t": "10"}'::jsonb, null), ($t$Número 11$t$, $t$B10$t$, $t$B$t$, '{"t": "11"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 13$t$, $t$A11$t$, $t$A$t$, '{"t": "13"}'::jsonb, null), ($t$Número 14$t$, $t$B11$t$, $t$B$t$, '{"t": "14"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 17$t$, $t$A12$t$, $t$A$t$, '{"t": "17"}'::jsonb, null), ($t$Número 18$t$, $t$B12$t$, $t$B$t$, '{"t": "18"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 12$t$, $t$A13$t$, $t$A$t$, '{"t": "12"}'::jsonb, null), ($t$Número 13$t$, $t$B13$t$, $t$B$t$, '{"t": "13"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 15$t$, $t$A14$t$, $t$A$t$, '{"t": "15"}'::jsonb, null), ($t$Número 16$t$, $t$B14$t$, $t$B$t$, '{"t": "16"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Orden de los Números$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Número 19$t$, $t$A15$t$, $t$A$t$, '{"t": "19"}'::jsonb, null), ($t$Número 20$t$, $t$B15$t$, $t$B$t$, '{"t": "20"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 8), $t$Sumar y Restar$t$, 5, $t$2.8 · Número y Cálculo$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno da el resultado de sumas y restas hasta 10, escritas o dichas, sin contar las cantidades y sin haberlo entrenado directamente, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 4 miembros:

A: Operación oída
B: Operación escrita
C: Las cantidades (puntos en cuadros de diez)
D: El resultado$t$, $t$(Aplicables en el entrenamiento; en los tests, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Visual: dejar las cantidades a la vista
- Gestual: señalar los puntos mientras cuenta
- Verbal parcial: contar en voz alta los primeros
- Modelado: el terapeuta resuelve primero otra operación$t$, $t$Requisito previo: el alumno relaciona número, grafía y cantidad hasta 10 ("Números: Nombre, Grafía y Cantidad", dominio 2.8) y forma cantidades ("Formar Cantidades").

Por qué se hace así (enseñanza basada en la equivalencia; Henklain y Carmo, 2013): se enseñan las relaciones entre la operación dicha, la operación escrita, las cantidades que representa y el resultado contando; después se comprueba si el alumno da el resultado de la operación escrita o dicha sin las cantidades delante.

Fase 1 - Entrenamiento:
1. A → B: diga la operación ("dos más uno") y el alumno elige la escrita (2 + 1).
2. B → C: con la operación escrita, elige las cantidades que la representan ("Toca el igual"). En las restas se ven los puntos de partida y lo que se quita.
3. C → D: con las cantidades, elige el resultado ("¿Cuántos son?"); puede contar.
Fase 2 - Tests, sin entrenamiento y sin las cantidades: B → D ("¿Cuánto es?" ante 2 + 1) y A → D ("¿Cuánto es dos más uno?").

Grupos: sumas hasta 5, sumas hasta 10 y restas hasta 5 y hasta 10.

Fluidez (Johnson y Layng, 1992): cuando acierte casi siempre, fíjese también en la rapidez (la app la mide): el objetivo es que el resultado salga sin contar.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B, B → C y C → D · Test de vínculo combinatorio B → D y A → D.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "entrenamiento", "origen": "C", "destino": "D"}, {"fase": "test_combinatorio", "origen": "B", "destino": "D"}, {"fase": "test_combinatorio", "origen": "A", "destino": "D"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Toca el igual", "entrenamiento:C→D": "¿Cuántos son?", "test_combinatorio:B→D": "¿Cuánto es?", "test_combinatorio:A→D": "¿Cuánto es {muestra}?"}, "alternativas": {"A→B": "Señala {muestra}", "B→C": "¿Cuál es igual?", "C→D": "¿Cuántos hay en total?", "B→D": "¿Qué da?", "A→D": "¿Qué da {muestra}?"}}'::jsonb, '{}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: sumas hasta 5$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"uno más uno"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$1 + 1$t$, $t$B1$t$, $t$B$t$, '{"t": "1 + 1"}'::jsonb, null), ($t$Cantidades 1 + 1$t$, $t$C1$t$, $t$C$t$, '{"par": [{"puntos": 1}, {"puntos": 1}]}'::jsonb, null), ($t$Resultado 2$t$, $t$D1$t$, $t$D$t$, '{"t": "2"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: sumas hasta 5$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dos más uno"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$2 + 1$t$, $t$B2$t$, $t$B$t$, '{"t": "2 + 1"}'::jsonb, null), ($t$Cantidades 2 + 1$t$, $t$C2$t$, $t$C$t$, '{"par": [{"puntos": 2}, {"puntos": 1}]}'::jsonb, null), ($t$Resultado 3$t$, $t$D2$t$, $t$D$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: sumas hasta 5$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dos más dos"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$2 + 2$t$, $t$B3$t$, $t$B$t$, '{"t": "2 + 2"}'::jsonb, null), ($t$Cantidades 2 + 2$t$, $t$C3$t$, $t$C$t$, '{"par": [{"puntos": 2}, {"puntos": 2}]}'::jsonb, null), ($t$Resultado 4$t$, $t$D3$t$, $t$D$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: sumas hasta 5$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"uno más dos"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$1 + 2$t$, $t$B4$t$, $t$B$t$, '{"t": "1 + 2"}'::jsonb, null), ($t$Cantidades 1 + 2$t$, $t$C4$t$, $t$C$t$, '{"par": [{"puntos": 1}, {"puntos": 2}]}'::jsonb, null), ($t$Resultado 3$t$, $t$D4$t$, $t$D$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: sumas hasta 5$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"tres más uno"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$3 + 1$t$, $t$B5$t$, $t$B$t$, '{"t": "3 + 1"}'::jsonb, null), ($t$Cantidades 3 + 1$t$, $t$C5$t$, $t$C$t$, '{"par": [{"puntos": 3}, {"puntos": 1}]}'::jsonb, null), ($t$Resultado 4$t$, $t$D5$t$, $t$D$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: sumas hasta 5$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"tres más dos"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$3 + 2$t$, $t$B6$t$, $t$B$t$, '{"t": "3 + 2"}'::jsonb, null), ($t$Cantidades 3 + 2$t$, $t$C6$t$, $t$C$t$, '{"par": [{"puntos": 3}, {"puntos": 2}]}'::jsonb, null), ($t$Resultado 5$t$, $t$D6$t$, $t$D$t$, '{"t": "5"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: sumas hasta 10$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuatro más dos"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$4 + 2$t$, $t$B7$t$, $t$B$t$, '{"t": "4 + 2"}'::jsonb, null), ($t$Cantidades 4 + 2$t$, $t$C7$t$, $t$C$t$, '{"par": [{"puntos": 4}, {"puntos": 2}]}'::jsonb, null), ($t$Resultado 6$t$, $t$D7$t$, $t$D$t$, '{"t": "6"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: sumas hasta 10$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cinco más dos"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$5 + 2$t$, $t$B8$t$, $t$B$t$, '{"t": "5 + 2"}'::jsonb, null), ($t$Cantidades 5 + 2$t$, $t$C8$t$, $t$C$t$, '{"par": [{"puntos": 5}, {"puntos": 2}]}'::jsonb, null), ($t$Resultado 7$t$, $t$D8$t$, $t$D$t$, '{"t": "7"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: sumas hasta 10$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuatro más cuatro"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$4 + 4$t$, $t$B9$t$, $t$B$t$, '{"t": "4 + 4"}'::jsonb, null), ($t$Cantidades 4 + 4$t$, $t$C9$t$, $t$C$t$, '{"par": [{"puntos": 4}, {"puntos": 4}]}'::jsonb, null), ($t$Resultado 8$t$, $t$D9$t$, $t$D$t$, '{"t": "8"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: sumas hasta 10$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"seis más tres"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$6 + 3$t$, $t$B10$t$, $t$B$t$, '{"t": "6 + 3"}'::jsonb, null), ($t$Cantidades 6 + 3$t$, $t$C10$t$, $t$C$t$, '{"par": [{"puntos": 6}, {"puntos": 3}]}'::jsonb, null), ($t$Resultado 9$t$, $t$D10$t$, $t$D$t$, '{"t": "9"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: sumas hasta 10$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cinco más cinco"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$5 + 5$t$, $t$B11$t$, $t$B$t$, '{"t": "5 + 5"}'::jsonb, null), ($t$Cantidades 5 + 5$t$, $t$C11$t$, $t$C$t$, '{"par": [{"puntos": 5}, {"puntos": 5}]}'::jsonb, null), ($t$Resultado 10$t$, $t$D11$t$, $t$D$t$, '{"t": "10"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: sumas hasta 10$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"siete más uno"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$7 + 1$t$, $t$B12$t$, $t$B$t$, '{"t": "7 + 1"}'::jsonb, null), ($t$Cantidades 7 + 1$t$, $t$C12$t$, $t$C$t$, '{"par": [{"puntos": 7}, {"puntos": 1}]}'::jsonb, null), ($t$Resultado 8$t$, $t$D12$t$, $t$D$t$, '{"t": "8"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: restas hasta 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"tres menos uno"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$3 − 1$t$, $t$B13$t$, $t$B$t$, '{"t": "3 − 1"}'::jsonb, null), ($t$Cantidades 3 − 1$t$, $t$C13$t$, $t$C$t$, '{"par": [{"puntos": 3}, {"t": "− 1"}]}'::jsonb, null), ($t$Resultado 2$t$, $t$D13$t$, $t$D$t$, '{"t": "2"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: restas hasta 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuatro menos uno"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$4 − 1$t$, $t$B14$t$, $t$B$t$, '{"t": "4 − 1"}'::jsonb, null), ($t$Cantidades 4 − 1$t$, $t$C14$t$, $t$C$t$, '{"par": [{"puntos": 4}, {"t": "− 1"}]}'::jsonb, null), ($t$Resultado 3$t$, $t$D14$t$, $t$D$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: restas hasta 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cinco menos uno"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$5 − 1$t$, $t$B15$t$, $t$B$t$, '{"t": "5 − 1"}'::jsonb, null), ($t$Cantidades 5 − 1$t$, $t$C15$t$, $t$C$t$, '{"par": [{"puntos": 5}, {"t": "− 1"}]}'::jsonb, null), ($t$Resultado 4$t$, $t$D15$t$, $t$D$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: restas hasta 10$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cinco menos dos"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$5 − 2$t$, $t$B16$t$, $t$B$t$, '{"t": "5 − 2"}'::jsonb, null), ($t$Cantidades 5 − 2$t$, $t$C16$t$, $t$C$t$, '{"par": [{"puntos": 5}, {"t": "− 2"}]}'::jsonb, null), ($t$Resultado 3$t$, $t$D16$t$, $t$D$t$, '{"t": "3"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: restas hasta 10$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"seis menos dos"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$6 − 2$t$, $t$B17$t$, $t$B$t$, '{"t": "6 − 2"}'::jsonb, null), ($t$Cantidades 6 − 2$t$, $t$C17$t$, $t$C$t$, '{"par": [{"puntos": 6}, {"t": "− 2"}]}'::jsonb, null), ($t$Resultado 4$t$, $t$D17$t$, $t$D$t$, '{"t": "4"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: restas hasta 10$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"siete menos dos"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$7 − 2$t$, $t$B18$t$, $t$B$t$, '{"t": "7 − 2"}'::jsonb, null), ($t$Cantidades 7 − 2$t$, $t$C18$t$, $t$C$t$, '{"par": [{"puntos": 7}, {"t": "− 2"}]}'::jsonb, null), ($t$Resultado 5$t$, $t$D18$t$, $t$D$t$, '{"t": "5"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: restas hasta 10$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ocho menos tres"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$8 − 3$t$, $t$B19$t$, $t$B$t$, '{"t": "8 − 3"}'::jsonb, null), ($t$Cantidades 8 − 3$t$, $t$C19$t$, $t$C$t$, '{"par": [{"puntos": 8}, {"t": "− 3"}]}'::jsonb, null), ($t$Resultado 5$t$, $t$D19$t$, $t$D$t$, '{"t": "5"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: restas hasta 10$t$, $t$Clase 20$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"nueve menos tres"$t$, $t$A20$t$, $t$A$t$, null::jsonb, null), ($t$9 − 3$t$, $t$B20$t$, $t$B$t$, '{"t": "9 − 3"}'::jsonb, null), ($t$Cantidades 9 − 3$t$, $t$C20$t$, $t$C$t$, '{"par": [{"puntos": 9}, {"t": "− 3"}]}'::jsonb, null), ($t$Resultado 6$t$, $t$D20$t$, $t$D$t$, '{"t": "6"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: restas hasta 10$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Sumar y Restar$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"diez menos tres"$t$, $t$A21$t$, $t$A$t$, null::jsonb, null), ($t$10 − 3$t$, $t$B21$t$, $t$B$t$, '{"t": "10 − 3"}'::jsonb, null), ($t$Cantidades 10 − 3$t$, $t$C21$t$, $t$C$t$, '{"par": [{"puntos": 10}, {"t": "− 3"}]}'::jsonb, null), ($t$Resultado 7$t$, $t$D21$t$, $t$D$t$, '{"t": "7"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
update programas_base set dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 8), orden = 6, area = $t$2.8 · Número y Cálculo$t$, nombre = 'Monedas y Billetes',
  secuencia_rft = '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}, {"fase": "test_combinatorio", "origen": "C", "destino": "B"}, {"fase": "test_combinatorio", "origen": "A", "destino": "C"}]'::jsonb, consignas = '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Toca el igual", "test_mutuo:B→A": "¿Cuánto es?", "test_combinatorio:C→B": "Toca el igual", "test_combinatorio:A→C": "Toca {muestra}"}, "alternativas": {"A→B": "Señala {muestra}", "B→C": "¿Cuál es igual?", "B→A": "Dime cuánto es", "C→B": "¿Cuál es igual?", "A→C": "Señala {muestra}"}}'::jsonb, nivel_rft = 'combinatorio', direccion_objetivo = 'aumentar',
  objetivo = $t$El alumno relaciona el nombre de una moneda o billete, la moneda o billete y su valor escrito, y deriva las relaciones no entrenadas (Keintz, Miguel, Kao y Finn, 2011), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$,
  materiales = $t$Grupos de 3 clases con 3 miembros:

A: Nombre oído («dos euros»)
B: Moneda o billete (reales o réplicas; en la tableta, cuando haya imágenes)
C: Valor escrito (2 €)$t$,
  instrucciones_terapeuta = $t$Requisito previo: el alumno lee números ("Números: Nombre, Grafía y Cantidad", dominio 2.8).

Por qué se hace así: Keintz, Miguel, Kao y Finn (2011) enseñaron a dos niños con autismo tres relaciones entre monedas, sus nombres y su valor, y aparecieron sin enseñarlas 4 y 7 relaciones más. El valor es lo que sirve para comprar.

Fase 1 - Entrenamiento: A → B ("Toca dos euros": elige la moneda) y B → C (con la moneda, elige su valor escrito: "Toca el igual").
Fase 2 - Tests, sin entrenamiento: B → A (nombrar la moneda: "¿Cuánto es?"), C → B (con el valor escrito, elegir la moneda) y A → C (con el nombre oído, elegir el valor escrito).

Después: comparar el valor de dos monedas («¿Qué vale más?») y pagar un precio con monedas.

En la tableta: hacen falta imágenes de las monedas y billetes (pendientes); mientras, trabaje con monedas reales o réplicas, registrando «Con material».

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B y B → C · Test de vínculo mutuo B → A · Test de vínculo combinatorio C → B y A → C.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$
where clinica_id is null and activo and nombre = 'Vincular Mutuamente Monedas y Billetes con sus Nombres';
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, 'Valor ' || v.valor, 'C' || substring(k.nombre from 7), 'C', jsonb_build_object('t', v.valor)
from clases_rft_base k join programas_base p on p.id = k.programa_base_id
join estimulos_rft_base a on a.clase_base_id = k.id and a.posicion = 'A'
join (values ('"Un euro"', '1 €'), ('"Cinco euros"', '5 €'), ('"Diez euros"', '10 €')) as v(oido, valor) on trim(a.nombre) = v.oido
where p.clinica_id is null and p.nombre = 'Monedas y Billetes' and not exists (select 1 from estimulos_rft_base x where x.clase_base_id = k.id and x.posicion = 'C');
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Dos euros"$t$, 'A', 'A', null::jsonb), ($t$Moneda de 2 euros$t$, 'B', 'B', null::jsonb), ($t$Valor 2 €$t$, 'C', 'C', '{"t": "2 €"}'::jsonb)) as v(n, e, p, pa);
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 22$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Veinte euros"$t$, 'A', 'A', null::jsonb), ($t$Billete de 20 euros$t$, 'B', 'B', null::jsonb), ($t$Valor 20 €$t$, 'C', 'C', '{"t": "20 €"}'::jsonb)) as v(n, e, p, pa);
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 23$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Cincuenta céntimos"$t$, 'A', 'A', null::jsonb), ($t$Moneda de 50 céntimos$t$, 'B', 'B', null::jsonb), ($t$Valor 0,50 €$t$, 'C', 'C', '{"t": "0,50 €"}'::jsonb)) as v(n, e, p, pa);
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 31$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Diez céntimos"$t$, 'A', 'A', null::jsonb), ($t$Moneda de 10 céntimos$t$, 'B', 'B', null::jsonb), ($t$Valor 0,10 €$t$, 'C', 'C', '{"t": "0,10 €"}'::jsonb)) as v(n, e, p, pa);
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 32$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Veinte céntimos"$t$, 'A', 'A', null::jsonb), ($t$Moneda de 20 céntimos$t$, 'B', 'B', null::jsonb), ($t$Valor 0,20 €$t$, 'C', 'C', '{"t": "0,20 €"}'::jsonb)) as v(n, e, p, pa);
with k as (insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 33$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = 'Monedas y Billetes' returning id)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla)
select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$"Cincuenta euros"$t$, 'A', 'A', null::jsonb), ($t$Billete de 50 euros$t$, 'B', 'B', null::jsonb), ($t$Valor 50 €$t$, 'C', 'C', '{"t": "50 €"}'::jsonb)) as v(n, e, p, pa);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 8), $t$La Hora$t$, 7, $t$2.8 · Número y Cálculo$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno relaciona la hora dicha con el reloj de agujas y el digital, relaciona los dos relojes y dice la hora mirando el reloj de agujas sin haberlo entrenado, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 3 miembros:

A: Hora oída («las tres y media»)
B: Reloj de agujas
C: Reloj digital

(Los dibuja la tableta; con material, un reloj de juguete y tarjetas.)$t$, $t$(Aplicables en el entrenamiento; en los tests, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar la aguja corta y después la larga
- Visual: colorear la aguja de las horas
- Verbal parcial: decir la hora de la aguja corta
- Modelado: el terapeuta lee primero otro reloj$t$, $t$Requisito previo: el alumno lee los números del 1 al 12 ("Números: Nombre, Grafía y Cantidad", dominio 2.8).

Por qué se hace así (enseñanza basada en la equivalencia): se enseña a elegir el reloj de agujas y el digital al oír la hora; la relación entre los dos relojes y decir la hora mirando el reloj de agujas se comprueban sin enseñarlas.

Fase 1 - Entrenamiento: A → B ("Toca las tres en punto": elige el reloj de agujas) y A → C (elige el reloj digital).
Fase 2 - Tests, sin entrenamiento: B → C y C → B ("Toca el igual" entre relojes) y B → A (mirando el reloj de agujas: "¿Qué hora es?").

Grupos: en punto, y media, y cuarto, y menos cuarto, en ese orden. Los relojes los dibuja la tableta.

Generalización: relojes reales de la casa y del colegio, y relacionar la hora con lo que se hace («A las nueve vamos al cole»).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B y A → C · Test de vínculo combinatorio B → C y C → B · Test de vínculo mutuo B → A.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "A", "destino": "C"}, {"fase": "test_combinatorio", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "C", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:A→C": "Toca {muestra}", "test_combinatorio:B→C": "Toca el igual", "test_combinatorio:C→B": "Toca el igual", "test_mutuo:B→A": "¿Qué hora es?"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "Señala {muestra}", "B→C": "¿Cuál es igual?", "C→B": "¿Cuál es igual?", "B→A": "Dime qué hora es"}}'::jsonb, '{}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$La Hora$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: en punto$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"la una en punto"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 1:00$t$, $t$B1$t$, $t$B$t$, '{"reloj": "1:00"}'::jsonb, null), ($t$Reloj digital 1:00$t$, $t$C1$t$, $t$C$t$, '{"reloj": "1:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: en punto$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las tres en punto"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 3:00$t$, $t$B2$t$, $t$B$t$, '{"reloj": "3:00"}'::jsonb, null), ($t$Reloj digital 3:00$t$, $t$C2$t$, $t$C$t$, '{"reloj": "3:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: en punto$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las seis en punto"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 6:00$t$, $t$B3$t$, $t$B$t$, '{"reloj": "6:00"}'::jsonb, null), ($t$Reloj digital 6:00$t$, $t$C3$t$, $t$C$t$, '{"reloj": "6:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: en punto$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las dos en punto"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 2:00$t$, $t$B4$t$, $t$B$t$, '{"reloj": "2:00"}'::jsonb, null), ($t$Reloj digital 2:00$t$, $t$C4$t$, $t$C$t$, '{"reloj": "2:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: en punto$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las cinco en punto"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 5:00$t$, $t$B5$t$, $t$B$t$, '{"reloj": "5:00"}'::jsonb, null), ($t$Reloj digital 5:00$t$, $t$C5$t$, $t$C$t$, '{"reloj": "5:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: en punto$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las nueve en punto"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 9:00$t$, $t$B6$t$, $t$B$t$, '{"reloj": "9:00"}'::jsonb, null), ($t$Reloj digital 9:00$t$, $t$C6$t$, $t$C$t$, '{"reloj": "9:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: en punto$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las cuatro en punto"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 4:00$t$, $t$B7$t$, $t$B$t$, '{"reloj": "4:00"}'::jsonb, null), ($t$Reloj digital 4:00$t$, $t$C7$t$, $t$C$t$, '{"reloj": "4:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: en punto$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las ocho en punto"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 8:00$t$, $t$B8$t$, $t$B$t$, '{"reloj": "8:00"}'::jsonb, null), ($t$Reloj digital 8:00$t$, $t$C8$t$, $t$C$t$, '{"reloj": "8:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3: en punto$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las doce en punto"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 12:00$t$, $t$B9$t$, $t$B$t$, '{"reloj": "12:00"}'::jsonb, null), ($t$Reloj digital 12:00$t$, $t$C9$t$, $t$C$t$, '{"reloj": "12:00", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: y media$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las tres y media"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 3:30$t$, $t$B10$t$, $t$B$t$, '{"reloj": "3:30"}'::jsonb, null), ($t$Reloj digital 3:30$t$, $t$C10$t$, $t$C$t$, '{"reloj": "3:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: y media$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las siete y media"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 7:30$t$, $t$B11$t$, $t$B$t$, '{"reloj": "7:30"}'::jsonb, null), ($t$Reloj digital 7:30$t$, $t$C11$t$, $t$C$t$, '{"reloj": "7:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4: y media$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las diez y media"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 10:30$t$, $t$B12$t$, $t$B$t$, '{"reloj": "10:30"}'::jsonb, null), ($t$Reloj digital 10:30$t$, $t$C12$t$, $t$C$t$, '{"reloj": "10:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: y media$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"la una y media"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 1:30$t$, $t$B13$t$, $t$B$t$, '{"reloj": "1:30"}'::jsonb, null), ($t$Reloj digital 1:30$t$, $t$C13$t$, $t$C$t$, '{"reloj": "1:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: y media$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las cinco y media"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 5:30$t$, $t$B14$t$, $t$B$t$, '{"reloj": "5:30"}'::jsonb, null), ($t$Reloj digital 5:30$t$, $t$C14$t$, $t$C$t$, '{"reloj": "5:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5: y media$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las nueve y media"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 9:30$t$, $t$B15$t$, $t$B$t$, '{"reloj": "9:30"}'::jsonb, null), ($t$Reloj digital 9:30$t$, $t$C15$t$, $t$C$t$, '{"reloj": "9:30", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: y cuarto$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las dos y cuarto"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 2:15$t$, $t$B16$t$, $t$B$t$, '{"reloj": "2:15"}'::jsonb, null), ($t$Reloj digital 2:15$t$, $t$C16$t$, $t$C$t$, '{"reloj": "2:15", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: y cuarto$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las seis y cuarto"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 6:15$t$, $t$B17$t$, $t$B$t$, '{"reloj": "6:15"}'::jsonb, null), ($t$Reloj digital 6:15$t$, $t$C17$t$, $t$C$t$, '{"reloj": "6:15", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6: y cuarto$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las once y cuarto"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 11:15$t$, $t$B18$t$, $t$B$t$, '{"reloj": "11:15"}'::jsonb, null), ($t$Reloj digital 11:15$t$, $t$C18$t$, $t$C$t$, '{"reloj": "11:15", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: menos cuarto$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las cuatro menos cuarto"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 3:45$t$, $t$B19$t$, $t$B$t$, '{"reloj": "3:45"}'::jsonb, null), ($t$Reloj digital 3:45$t$, $t$C19$t$, $t$C$t$, '{"reloj": "3:45", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: menos cuarto$t$, $t$Clase 20$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"las nueve menos cuarto"$t$, $t$A20$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 8:45$t$, $t$B20$t$, $t$B$t$, '{"reloj": "8:45"}'::jsonb, null), ($t$Reloj digital 8:45$t$, $t$C20$t$, $t$C$t$, '{"reloj": "8:45", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7: menos cuarto$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$La Hora$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"la una menos cuarto"$t$, $t$A21$t$, $t$A$t$, null::jsonb, null), ($t$Reloj de agujas 12:45$t$, $t$B21$t$, $t$B$t$, '{"reloj": "12:45"}'::jsonb, null), ($t$Reloj digital 12:45$t$, $t$C21$t$, $t$C$t$, '{"reloj": "12:45", "digital": true}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
commit;
