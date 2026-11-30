-- Nivel 2 reordenado (1/2): 2.4 solo coordinación combinatoria (programa nuevo
-- con figuras); dominio nuevo 2.6 «Lectura y Escritura» (leer y escribir
-- vocales y sílabas, palabras y oraciones, y letras al final; la escritura al
-- dictado como test tras elegir y copiar o componer, según de Rose, de Souza y
-- Hanna, 1996; recombinación según Mueller, Olmi y Saunders, 2000); dominio
-- nuevo 2.7 «Responder a Preguntas» (los seis programas de preguntas, sin la
-- prueba inversa). Los programas de lectoescritura del 2.3 se retiran.
begin;
update dominios_curriculo set nombre = 'Vinculación Combinatoria (A ↔ B ↔ C)' where nivel = 2 and numero = 4;
insert into dominios_curriculo (nivel, numero, nombre) select 2, 6, 'Lectura y Escritura' where not exists (select 1 from dominios_curriculo where nivel = 2 and numero = 6);
insert into dominios_curriculo (nivel, numero, nombre) select 2, 7, 'Responder a Preguntas' where not exists (select 1 from dominios_curriculo where nivel = 2 and numero = 7);
insert into dominios_curriculo (nivel, numero, nombre) select 2, 8, 'Número y Cálculo' where not exists (select 1 from dominios_curriculo where nivel = 2 and numero = 8);

insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 4), $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$, 1, $t$2.4 · Vinculación Combinatoria (A ↔ B ↔ C)$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$Tras aprender que una figura A va con B y con C (sin nombre ni función), el alumno relaciona B con C y C con B sin haberlo aprendido (vinculación combinatoria) y lo hace con figuras nuevas de cada grupo, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 3 miembros. Todas las figuras las dibuja la tableta (abstractas, símbolos, criaturas y objetos inventados): no tienen nombre ni función para el alumno.

A: Figura muestra
B y C: Figuras que «van con» A$t$, $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la figura correcta
- Visual: reducir el número de figuras o resaltar la correcta
- Modelado: el terapeuta empareja primero otra figura como ejemplo
- Física parcial: guiar la mano hacia la figura correcta$t$, $t$Requisito previo: el alumno ha superado "Vincular Mutuamente Estímulos Arbitrarios" (dominio 2.2): empareja figuras sin nombre en una dirección y deriva la otra.

Por qué se hace así: después de la vinculación mutua, la coordinación se combina. Si A va con B y A va con C, B y C van juntas sin haberlo enseñado (vinculación combinatoria). Con figuras sin nombre ni función, lo que se aprende es la propia relación, no unos nombres (Luciano et al., 2009). Es la base de las redes con significado que vienen después: leer (palabra oída, escrita y dibujo) o los números (nombre, grafía y cantidad).

Fase 1 - Entrenamiento (A → B y A → C): la tableta muestra la figura A y, debajo, las figuras B del grupo (y después las C), con la clave "Toca el que va con este". Refuerce y use la corrección del error hasta el criterio en las dos relaciones.

Fase 2 - Tests de vinculación mutua (B → A, C → A) y combinatoria (B → C, C → B), sin entrenamiento directo: muestra B y pide la C que va con ella, y al revés. No refuerce diferencialmente, pero registre la respuesta.

Grupos:
1. Puente: las tres figuras de cada clase son del mismo color (la relación se apoya en algo físico; Luciano et al., 2009, proponen empezar así y retirarlo).
2. Arbitrario: figuras abstractas de colores distintos.
3 a 8. Arbitrarios con tipos de figura distintos (abstractas, símbolos, criaturas y objetos inventados), para que la relación no dependa del tipo de figura.

Trabaje los grupos en orden. La prueba de que la habilidad se ha generalizado es que, en un grupo nuevo, el primer bloque de los tests combinatorios salga bien sin ayudas. Si no deriva, entrene también esa relación en ese grupo (quedará DOMINADA, no derivada) y siga con el siguiente.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Forma de respuesta: solo como oyente (elegir la figura). Las figuras no tienen nombre, así que no hay respuesta de hablante.

Emparejamiento sin respuesta (opcional; Leader, Barnes y Smeets, 1996): si le cuesta el entrenamiento, marque «Antes, presentar las parejas juntas» al empezar un bloque de entrenamiento en la tableta.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y A → C
- Test de vínculo mutuo: B → A y C → A
- Test de vínculo combinatorio: B → C y C → B

Fuera de la tableta (sin registro): lo mismo con tarjetas o fichas sin nombre: "Toca el que va con este".

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "A", "destino": "C"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}, {"fase": "test_mutuo", "origen": "C", "destino": "A"}, {"fase": "test_combinatorio", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "C", "destino": "B"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca el que va con este", "entrenamiento:A→C": "Toca el que va con este", "test_mutuo:B→A": "Toca el que va con este", "test_mutuo:C→A": "Toca el que va con este", "test_combinatorio:B→C": "Toca el que va con este", "test_combinatorio:C→B": "Toca el que va con este"}, "alternativas": {"A→B": "¿Cuál va con este?", "A→C": "¿Cuál va con este?", "B→A": "¿Cuál va con este?", "C→A": "¿Cuál va con este?", "B→C": "¿Cuál va con este?", "C→B": "¿Cuál va con este?"}}'::jsonb, '{}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, true
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 1A$t$, $t$A1$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-1-1a", "v": 0, "c": 7}'::jsonb, null), ($t$Figura 1B$t$, $t$B1$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-1-1b", "v": 1, "c": 7}'::jsonb, null), ($t$Figura 1C$t$, $t$C1$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-1-1c", "v": 2, "c": 7}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 2A$t$, $t$A2$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-1-2a", "v": 0, "c": 1}'::jsonb, null), ($t$Figura 2B$t$, $t$B2$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-1-2b", "v": 1, "c": 1}'::jsonb, null), ($t$Figura 2C$t$, $t$C2$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-1-2c", "v": 2, "c": 1}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 3A$t$, $t$A3$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-1-3a", "v": 0, "c": 5}'::jsonb, null), ($t$Figura 3B$t$, $t$B3$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-1-3b", "v": 1, "c": 5}'::jsonb, null), ($t$Figura 3C$t$, $t$C3$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-1-3c", "v": 2, "c": 5}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 4A$t$, $t$A4$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-2-1a", "v": 0, "c": 0}'::jsonb, null), ($t$Figura 4B$t$, $t$B4$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-2-1b", "v": 1, "c": 0}'::jsonb, null), ($t$Figura 4C$t$, $t$C4$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-2-1c", "v": 2, "c": 0}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 5A$t$, $t$A5$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-2-2a", "v": 0, "c": 4}'::jsonb, null), ($t$Figura 5B$t$, $t$B5$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-2-2b", "v": 2, "c": 4}'::jsonb, null), ($t$Figura 5C$t$, $t$C5$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-2-2c", "v": 0, "c": 4}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 6A$t$, $t$A6$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-2-3a", "v": 0, "c": 8}'::jsonb, null), ($t$Figura 6B$t$, $t$B6$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-2-3b", "v": 0, "c": 8}'::jsonb, null), ($t$Figura 6C$t$, $t$C6$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-2-3c", "v": 1, "c": 8}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 7A$t$, $t$A7$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-3-1a", "v": 0, "c": 3}'::jsonb, null), ($t$Figura 7B$t$, $t$B7$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-3-1b"}'::jsonb, null), ($t$Figura 7C$t$, $t$C7$t$, $t$C$t$, '{"fig": "criatura", "s": "rft-vc-3-1c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 8A$t$, $t$A8$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-3-2a", "v": 0, "c": 7}'::jsonb, null), ($t$Figura 8B$t$, $t$B8$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-3-2b"}'::jsonb, null), ($t$Figura 8C$t$, $t$C8$t$, $t$C$t$, '{"fig": "criatura", "s": "rft-vc-3-2c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 9A$t$, $t$A9$t$, $t$A$t$, '{"fig": "abstracta", "s": "rft-vc-3-3a", "v": 0, "c": 1}'::jsonb, null), ($t$Figura 9B$t$, $t$B9$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-3-3b"}'::jsonb, null), ($t$Figura 9C$t$, $t$C9$t$, $t$C$t$, '{"fig": "criatura", "s": "rft-vc-3-3c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 10A$t$, $t$A10$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-4-1a"}'::jsonb, null), ($t$Figura 10B$t$, $t$B10$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-4-1b", "v": 1, "c": 6}'::jsonb, null), ($t$Figura 10C$t$, $t$C10$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-4-1c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 11A$t$, $t$A11$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-4-2a"}'::jsonb, null), ($t$Figura 11B$t$, $t$B11$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-4-2b", "v": 2, "c": 0}'::jsonb, null), ($t$Figura 11C$t$, $t$C11$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-4-2c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 12A$t$, $t$A12$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-4-3a"}'::jsonb, null), ($t$Figura 12B$t$, $t$B12$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-4-3b", "v": 0, "c": 4}'::jsonb, null), ($t$Figura 12C$t$, $t$C12$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-4-3c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 13A$t$, $t$A13$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-5-1a"}'::jsonb, null), ($t$Figura 13B$t$, $t$B13$t$, $t$B$t$, '{"fig": "criatura", "s": "rft-vc-5-1b"}'::jsonb, null), ($t$Figura 13C$t$, $t$C13$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-5-1c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 14A$t$, $t$A14$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-5-2a"}'::jsonb, null), ($t$Figura 14B$t$, $t$B14$t$, $t$B$t$, '{"fig": "criatura", "s": "rft-vc-5-2b"}'::jsonb, null), ($t$Figura 14C$t$, $t$C14$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-5-2c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 15A$t$, $t$A15$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-5-3a"}'::jsonb, null), ($t$Figura 15B$t$, $t$B15$t$, $t$B$t$, '{"fig": "criatura", "s": "rft-vc-5-3b"}'::jsonb, null), ($t$Figura 15C$t$, $t$C15$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-5-3c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 16A$t$, $t$A16$t$, $t$A$t$, '{"fig": "simbolo", "s": "rft-vc-6-1a"}'::jsonb, null), ($t$Figura 16B$t$, $t$B16$t$, $t$B$t$, '{"fig": "objeto", "s": "rft-vc-6-1b"}'::jsonb, null), ($t$Figura 16C$t$, $t$C16$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-6-1c", "v": 2, "c": 2}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 17A$t$, $t$A17$t$, $t$A$t$, '{"fig": "simbolo", "s": "rft-vc-6-2a"}'::jsonb, null), ($t$Figura 17B$t$, $t$B17$t$, $t$B$t$, '{"fig": "objeto", "s": "rft-vc-6-2b"}'::jsonb, null), ($t$Figura 17C$t$, $t$C17$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-6-2c", "v": 0, "c": 6}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 18A$t$, $t$A18$t$, $t$A$t$, '{"fig": "simbolo", "s": "rft-vc-6-3a"}'::jsonb, null), ($t$Figura 18B$t$, $t$B18$t$, $t$B$t$, '{"fig": "objeto", "s": "rft-vc-6-3b"}'::jsonb, null), ($t$Figura 18C$t$, $t$C18$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-vc-6-3c", "v": 1, "c": 0}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 19A$t$, $t$A19$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-7-1a"}'::jsonb, null), ($t$Figura 19B$t$, $t$B19$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-7-1b"}'::jsonb, null), ($t$Figura 19C$t$, $t$C19$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-7-1c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 20$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 20A$t$, $t$A20$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-7-2a"}'::jsonb, null), ($t$Figura 20B$t$, $t$B20$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-7-2b"}'::jsonb, null), ($t$Figura 20C$t$, $t$C20$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-7-2c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 21A$t$, $t$A21$t$, $t$A$t$, '{"fig": "criatura", "s": "rft-vc-7-3a"}'::jsonb, null), ($t$Figura 21B$t$, $t$B21$t$, $t$B$t$, '{"fig": "simbolo", "s": "rft-vc-7-3b"}'::jsonb, null), ($t$Figura 21C$t$, $t$C21$t$, $t$C$t$, '{"fig": "objeto", "s": "rft-vc-7-3c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 22$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 22A$t$, $t$A22$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-8-1a"}'::jsonb, null), ($t$Figura 22B$t$, $t$B22$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-8-1b", "v": 1, "c": 8}'::jsonb, null), ($t$Figura 22C$t$, $t$C22$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-8-1c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 23$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 23A$t$, $t$A23$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-8-2a"}'::jsonb, null), ($t$Figura 23B$t$, $t$B23$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-8-2b", "v": 2, "c": 2}'::jsonb, null), ($t$Figura 23C$t$, $t$C23$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-8-2c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 24$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Vincular Combinatoriamente Estímulos Arbitrarios$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$Figura 24A$t$, $t$A24$t$, $t$A$t$, '{"fig": "objeto", "s": "rft-vc-8-3a"}'::jsonb, null), ($t$Figura 24B$t$, $t$B24$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-vc-8-3b", "v": 0, "c": 6}'::jsonb, null), ($t$Figura 24C$t$, $t$C24$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-vc-8-3c"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 6), $t$Leer Vocales y Sílabas$t$, 1, $t$2.6 · Lectura y Escritura$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno elige la vocal o sílaba escrita que oye y la lee en voz alta sin haberlo entrenado (lectura derivada), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 2 miembros:

A: Vocal o sílaba oída
B: Vocal o sílaba escrita (la dibuja la tableta; con material, tarjetas)$t$, $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la opción correcta
- Visual: reducir las opciones o resaltar la correcta
- Verbal parcial: decir el primer sonido
- Modelado: el terapeuta lee y toca primero otra como ejemplo$t$, $t$Requisito previo: el alumno iguala letras y sílabas escritas idénticas ("Igualar Imágenes", dominio 2.1) y repite sílabas ("Imitar Sílabas", dominio 1.3).

Por qué se hace así: en español la unidad natural para empezar a leer es la sílaba, no el nombre de la letra. Se enseña a elegir la sílaba escrita al oírla y se comprueba si el alumno la lee en voz alta sin haberlo enseñado (Sidman, 1971; de Rose, de Souza y Hanna, 1996). El nombre de las letras se trabaja al final ("Letras: Nombre y Abecedario").

Fase 1 - Entrenamiento (A → B): diga la vocal o la sílaba ("Toca ma") y el alumno elige la escrita entre las del grupo. Refuerce y corrija hasta el criterio.

Fase 2 - Test de lectura (B → A), sin entrenamiento: muestre la sílaba escrita y pregunte "¿Qué pone?". Como hablante, el alumno la lee en voz alta; como oyente, la tableta dice las del grupo y el alumno elige. No refuerce diferencialmente.

Grupos: primero las vocales (grupos 1 y 2) y después sílabas directas (consonante + vocal) con las consonantes más frecuentes. Introduzca cada sílaba nueva entre otras ya conocidas, para que se elija por exclusión (de Rose y otros, 1996). Las sílabas son las de las palabras de "Leer Palabras".

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B · Test de vínculo mutuo B → A.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "test_mutuo:B→A": "¿Qué pone?"}, "alternativas": {"A→B": "Señala {muestra}", "B→A": "Léelo"}}'::jsonb, '{}'::jsonb, $t$mutuo$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"a"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Escrita A$t$, $t$B1$t$, $t$B$t$, '{"t": "A"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"e"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Escrita E$t$, $t$B2$t$, $t$B$t$, '{"t": "E"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"i"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Escrita I$t$, $t$B3$t$, $t$B$t$, '{"t": "I"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"o"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Escrita O$t$, $t$B4$t$, $t$B$t$, '{"t": "O"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"u"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Escrita U$t$, $t$B5$t$, $t$B$t$, '{"t": "U"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"a"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Escrita A$t$, $t$B6$t$, $t$B$t$, '{"t": "A"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ma"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MA$t$, $t$B7$t$, $t$B$t$, '{"t": "MA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"no"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Escrita NO$t$, $t$B8$t$, $t$B$t$, '{"t": "NO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pa"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PA$t$, $t$B9$t$, $t$B$t$, '{"t": "PA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"to"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TO$t$, $t$B10$t$, $t$B$t$, '{"t": "TO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"me"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ME$t$, $t$B11$t$, $t$B$t$, '{"t": "ME"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"sa"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Escrita SA$t$, $t$B12$t$, $t$B$t$, '{"t": "SA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ga"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Escrita GA$t$, $t$B13$t$, $t$B$t$, '{"t": "GA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lu"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LU$t$, $t$B14$t$, $t$B$t$, '{"t": "LU"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"na"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Escrita NA$t$, $t$B15$t$, $t$B$t$, '{"t": "NA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"va"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VA$t$, $t$B16$t$, $t$B$t$, '{"t": "VA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"so"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$Escrita SO$t$, $t$B17$t$, $t$B$t$, '{"t": "SO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"de"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DE$t$, $t$B18$t$, $t$B$t$, '{"t": "DE"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"do"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DO$t$, $t$B19$t$, $t$B$t$, '{"t": "DO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 20$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ca"$t$, $t$A20$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CA$t$, $t$B20$t$, $t$B$t$, '{"t": "CA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pe"$t$, $t$A21$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PE$t$, $t$B21$t$, $t$B$t$, '{"t": "PE"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 22$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lo"$t$, $t$A22$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LO$t$, $t$B22$t$, $t$B$t$, '{"t": "LO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 23$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mo"$t$, $t$A23$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MO$t$, $t$B23$t$, $t$B$t$, '{"t": "MO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 24$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"fo"$t$, $t$A24$t$, $t$A$t$, null::jsonb, null), ($t$Escrita FO$t$, $t$B24$t$, $t$B$t$, '{"t": "FO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 25$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ro"$t$, $t$A25$t$, $t$A$t$, null::jsonb, null), ($t$Escrita RO$t$, $t$B25$t$, $t$B$t$, '{"t": "RO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 26$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"bo"$t$, $t$A26$t$, $t$A$t$, null::jsonb, null), ($t$Escrita BO$t$, $t$B26$t$, $t$B$t$, '{"t": "BO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 27$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ta"$t$, $t$A27$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TA$t$, $t$B27$t$, $t$B$t$, '{"t": "TA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 28$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"za"$t$, $t$A28$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ZA$t$, $t$B28$t$, $t$B$t$, '{"t": "ZA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 29$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cu"$t$, $t$A29$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CU$t$, $t$B29$t$, $t$B$t$, '{"t": "CU"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 30$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pi"$t$, $t$A30$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PI$t$, $t$B30$t$, $t$B$t$, '{"t": "PI"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 6), $t$Escribir Vocales y Sílabas$t$, 2, $t$2.6 · Lectura y Escritura$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno forma con fichas y escribe a mano al dictado vocales y sílabas, tras aprender a elegirlas y a copiarlas, sin haber entrenado el dictado, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 4 miembros:

A: Vocal o sílaba oída
B: Escrita (modelo)
C: Compuesta con fichas por el alumno
D: Escrita a mano por el alumno

Con material: fichas de letras de cartulina, papel con pauta y lápiz.$t$, $t$(Aplicables en el entrenamiento; en los tests, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar la ficha o la letra que toca, o el punto de inicio del trazo
- Visual: dejar el modelo a la vista un momento
- Verbal parcial: decir despacio la sílaba que toca
- Modelado: el terapeuta compone o escribe primero otra como ejemplo
- Física parcial: guiar la mano del alumno$t$, $t$Requisito previo: el alumno lee las sílabas del grupo ("Leer Vocales y Sílabas", dominio 2.6) y copia letras con lápiz ("Copiar Letras", dominio 1.5).

Por qué se hace así (de Rose, de Souza y Hanna, 1996): se enseña a elegir lo escrito al oírlo y a copiarlo, componiéndolo con fichas y a mano. La escritura al dictado se prueba después, sin enseñarla: suele aparecer, aunque más tarde y de forma más irregular que la lectura. Solo si no aparece, entrénela.

Fase 1 - Entrenamiento:
1. A → B: diga la vocal o la sílaba ("Toca ma") y el alumno elige la escrita.
2. B → C: con el modelo a la vista, el alumno lo forma con fichas de letras ("Cópialo con las fichas"); hay alguna ficha de más.
3. B → D: con el modelo a la vista, lo copia a mano en la pauta ("Copia").

Fase 2 - Tests de escritura, sin entrenamiento y sin el modelo:
1. A → C: diga la vocal o la sílaba y el alumno lo forma con las fichas ("Escribe ma con las fichas").
2. A → D: lo escribe a mano al dictado ("Escribe ma"). Al terminar aparece el modelo para comparar; la nota automática es solo una sugerencia, decide usted.

En la tableta: elija «En tableta» y el tipo de letra (mayúscula de palo, minúscula escolar o ligada) al empezar el bloque. Las fichas y la pauta salen en ese tipo de letra. Con material, use fichas de cartulina y papel con pauta, y marque si lo hace.

Antes de darlo por dominado, compruebe el dictado también en papel (sonda de generalización).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B, B → C y B → D · Test de vínculo combinatorio A → C y A → D.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "entrenamiento", "origen": "B", "destino": "D"}, {"fase": "test_combinatorio", "origen": "A", "destino": "C"}, {"fase": "test_combinatorio", "origen": "A", "destino": "D"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Cópialo con las fichas", "entrenamiento:B→D": "Copia", "test_combinatorio:A→C": "Escribe {muestra} con las fichas", "test_combinatorio:A→D": "Escribe {muestra}"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "Forma {muestra} con las fichas", "A→D": "¿Cómo se escribe {muestra}?"}}'::jsonb, '{"entrenamiento:B→C": {"tipo": "componer", "opciones": ["letras", "modelo"]}, "entrenamiento:B→D": {"tipo": "copia", "opciones": []}, "test_combinatorio:A→C": {"tipo": "componer", "opciones": ["letras"]}, "test_combinatorio:A→D": {"tipo": "escritura", "opciones": []}}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"a"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Escrita A$t$, $t$B1$t$, $t$B$t$, '{"t": "A"}'::jsonb, null), ($t$Compuesta A$t$, $t$C1$t$, $t$C$t$, '{"t": "A"}'::jsonb, null), ($t$Escrita a mano A$t$, $t$D1$t$, $t$D$t$, '{"t": "A"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"e"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Escrita E$t$, $t$B2$t$, $t$B$t$, '{"t": "E"}'::jsonb, null), ($t$Compuesta E$t$, $t$C2$t$, $t$C$t$, '{"t": "E"}'::jsonb, null), ($t$Escrita a mano E$t$, $t$D2$t$, $t$D$t$, '{"t": "E"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1: vocales$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"i"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Escrita I$t$, $t$B3$t$, $t$B$t$, '{"t": "I"}'::jsonb, null), ($t$Compuesta I$t$, $t$C3$t$, $t$C$t$, '{"t": "I"}'::jsonb, null), ($t$Escrita a mano I$t$, $t$D3$t$, $t$D$t$, '{"t": "I"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"o"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Escrita O$t$, $t$B4$t$, $t$B$t$, '{"t": "O"}'::jsonb, null), ($t$Compuesta O$t$, $t$C4$t$, $t$C$t$, '{"t": "O"}'::jsonb, null), ($t$Escrita a mano O$t$, $t$D4$t$, $t$D$t$, '{"t": "O"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"u"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Escrita U$t$, $t$B5$t$, $t$B$t$, '{"t": "U"}'::jsonb, null), ($t$Compuesta U$t$, $t$C5$t$, $t$C$t$, '{"t": "U"}'::jsonb, null), ($t$Escrita a mano U$t$, $t$D5$t$, $t$D$t$, '{"t": "U"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2: vocales$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"a"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Escrita A$t$, $t$B6$t$, $t$B$t$, '{"t": "A"}'::jsonb, null), ($t$Compuesta A$t$, $t$C6$t$, $t$C$t$, '{"t": "A"}'::jsonb, null), ($t$Escrita a mano A$t$, $t$D6$t$, $t$D$t$, '{"t": "A"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ma"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MA$t$, $t$B7$t$, $t$B$t$, '{"t": "MA"}'::jsonb, null), ($t$Compuesta MA$t$, $t$C7$t$, $t$C$t$, '{"t": "MA"}'::jsonb, null), ($t$Escrita a mano MA$t$, $t$D7$t$, $t$D$t$, '{"t": "MA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"no"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Escrita NO$t$, $t$B8$t$, $t$B$t$, '{"t": "NO"}'::jsonb, null), ($t$Compuesta NO$t$, $t$C8$t$, $t$C$t$, '{"t": "NO"}'::jsonb, null), ($t$Escrita a mano NO$t$, $t$D8$t$, $t$D$t$, '{"t": "NO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pa"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PA$t$, $t$B9$t$, $t$B$t$, '{"t": "PA"}'::jsonb, null), ($t$Compuesta PA$t$, $t$C9$t$, $t$C$t$, '{"t": "PA"}'::jsonb, null), ($t$Escrita a mano PA$t$, $t$D9$t$, $t$D$t$, '{"t": "PA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"to"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TO$t$, $t$B10$t$, $t$B$t$, '{"t": "TO"}'::jsonb, null), ($t$Compuesta TO$t$, $t$C10$t$, $t$C$t$, '{"t": "TO"}'::jsonb, null), ($t$Escrita a mano TO$t$, $t$D10$t$, $t$D$t$, '{"t": "TO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"me"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ME$t$, $t$B11$t$, $t$B$t$, '{"t": "ME"}'::jsonb, null), ($t$Compuesta ME$t$, $t$C11$t$, $t$C$t$, '{"t": "ME"}'::jsonb, null), ($t$Escrita a mano ME$t$, $t$D11$t$, $t$D$t$, '{"t": "ME"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"sa"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Escrita SA$t$, $t$B12$t$, $t$B$t$, '{"t": "SA"}'::jsonb, null), ($t$Compuesta SA$t$, $t$C12$t$, $t$C$t$, '{"t": "SA"}'::jsonb, null), ($t$Escrita a mano SA$t$, $t$D12$t$, $t$D$t$, '{"t": "SA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ga"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Escrita GA$t$, $t$B13$t$, $t$B$t$, '{"t": "GA"}'::jsonb, null), ($t$Compuesta GA$t$, $t$C13$t$, $t$C$t$, '{"t": "GA"}'::jsonb, null), ($t$Escrita a mano GA$t$, $t$D13$t$, $t$D$t$, '{"t": "GA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lu"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LU$t$, $t$B14$t$, $t$B$t$, '{"t": "LU"}'::jsonb, null), ($t$Compuesta LU$t$, $t$C14$t$, $t$C$t$, '{"t": "LU"}'::jsonb, null), ($t$Escrita a mano LU$t$, $t$D14$t$, $t$D$t$, '{"t": "LU"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"na"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Escrita NA$t$, $t$B15$t$, $t$B$t$, '{"t": "NA"}'::jsonb, null), ($t$Compuesta NA$t$, $t$C15$t$, $t$C$t$, '{"t": "NA"}'::jsonb, null), ($t$Escrita a mano NA$t$, $t$D15$t$, $t$D$t$, '{"t": "NA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"va"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VA$t$, $t$B16$t$, $t$B$t$, '{"t": "VA"}'::jsonb, null), ($t$Compuesta VA$t$, $t$C16$t$, $t$C$t$, '{"t": "VA"}'::jsonb, null), ($t$Escrita a mano VA$t$, $t$D16$t$, $t$D$t$, '{"t": "VA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"so"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$Escrita SO$t$, $t$B17$t$, $t$B$t$, '{"t": "SO"}'::jsonb, null), ($t$Compuesta SO$t$, $t$C17$t$, $t$C$t$, '{"t": "SO"}'::jsonb, null), ($t$Escrita a mano SO$t$, $t$D17$t$, $t$D$t$, '{"t": "SO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"de"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DE$t$, $t$B18$t$, $t$B$t$, '{"t": "DE"}'::jsonb, null), ($t$Compuesta DE$t$, $t$C18$t$, $t$C$t$, '{"t": "DE"}'::jsonb, null), ($t$Escrita a mano DE$t$, $t$D18$t$, $t$D$t$, '{"t": "DE"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"do"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DO$t$, $t$B19$t$, $t$B$t$, '{"t": "DO"}'::jsonb, null), ($t$Compuesta DO$t$, $t$C19$t$, $t$C$t$, '{"t": "DO"}'::jsonb, null), ($t$Escrita a mano DO$t$, $t$D19$t$, $t$D$t$, '{"t": "DO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 20$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ca"$t$, $t$A20$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CA$t$, $t$B20$t$, $t$B$t$, '{"t": "CA"}'::jsonb, null), ($t$Compuesta CA$t$, $t$C20$t$, $t$C$t$, '{"t": "CA"}'::jsonb, null), ($t$Escrita a mano CA$t$, $t$D20$t$, $t$D$t$, '{"t": "CA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Clase 21$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pe"$t$, $t$A21$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PE$t$, $t$B21$t$, $t$B$t$, '{"t": "PE"}'::jsonb, null), ($t$Compuesta PE$t$, $t$C21$t$, $t$C$t$, '{"t": "PE"}'::jsonb, null), ($t$Escrita a mano PE$t$, $t$D21$t$, $t$D$t$, '{"t": "PE"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 22$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lo"$t$, $t$A22$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LO$t$, $t$B22$t$, $t$B$t$, '{"t": "LO"}'::jsonb, null), ($t$Compuesta LO$t$, $t$C22$t$, $t$C$t$, '{"t": "LO"}'::jsonb, null), ($t$Escrita a mano LO$t$, $t$D22$t$, $t$D$t$, '{"t": "LO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 23$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mo"$t$, $t$A23$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MO$t$, $t$B23$t$, $t$B$t$, '{"t": "MO"}'::jsonb, null), ($t$Compuesta MO$t$, $t$C23$t$, $t$C$t$, '{"t": "MO"}'::jsonb, null), ($t$Escrita a mano MO$t$, $t$D23$t$, $t$D$t$, '{"t": "MO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Clase 24$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"fo"$t$, $t$A24$t$, $t$A$t$, null::jsonb, null), ($t$Escrita FO$t$, $t$B24$t$, $t$B$t$, '{"t": "FO"}'::jsonb, null), ($t$Compuesta FO$t$, $t$C24$t$, $t$C$t$, '{"t": "FO"}'::jsonb, null), ($t$Escrita a mano FO$t$, $t$D24$t$, $t$D$t$, '{"t": "FO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 25$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ro"$t$, $t$A25$t$, $t$A$t$, null::jsonb, null), ($t$Escrita RO$t$, $t$B25$t$, $t$B$t$, '{"t": "RO"}'::jsonb, null), ($t$Compuesta RO$t$, $t$C25$t$, $t$C$t$, '{"t": "RO"}'::jsonb, null), ($t$Escrita a mano RO$t$, $t$D25$t$, $t$D$t$, '{"t": "RO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 26$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"bo"$t$, $t$A26$t$, $t$A$t$, null::jsonb, null), ($t$Escrita BO$t$, $t$B26$t$, $t$B$t$, '{"t": "BO"}'::jsonb, null), ($t$Compuesta BO$t$, $t$C26$t$, $t$C$t$, '{"t": "BO"}'::jsonb, null), ($t$Escrita a mano BO$t$, $t$D26$t$, $t$D$t$, '{"t": "BO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Clase 27$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"ta"$t$, $t$A27$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TA$t$, $t$B27$t$, $t$B$t$, '{"t": "TA"}'::jsonb, null), ($t$Compuesta TA$t$, $t$C27$t$, $t$C$t$, '{"t": "TA"}'::jsonb, null), ($t$Escrita a mano TA$t$, $t$D27$t$, $t$D$t$, '{"t": "TA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 28$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"za"$t$, $t$A28$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ZA$t$, $t$B28$t$, $t$B$t$, '{"t": "ZA"}'::jsonb, null), ($t$Compuesta ZA$t$, $t$C28$t$, $t$C$t$, '{"t": "ZA"}'::jsonb, null), ($t$Escrita a mano ZA$t$, $t$D28$t$, $t$D$t$, '{"t": "ZA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 29$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cu"$t$, $t$A29$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CU$t$, $t$B29$t$, $t$B$t$, '{"t": "CU"}'::jsonb, null), ($t$Compuesta CU$t$, $t$C29$t$, $t$C$t$, '{"t": "CU"}'::jsonb, null), ($t$Escrita a mano CU$t$, $t$D29$t$, $t$D$t$, '{"t": "CU"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Clase 30$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Vocales y Sílabas$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pi"$t$, $t$A30$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PI$t$, $t$B30$t$, $t$B$t$, '{"t": "PI"}'::jsonb, null), ($t$Compuesta PI$t$, $t$C30$t$, $t$C$t$, '{"t": "PI"}'::jsonb, null), ($t$Escrita a mano PI$t$, $t$D30$t$, $t$D$t$, '{"t": "PI"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 6), $t$Leer Palabras$t$, 3, $t$2.6 · Lectura y Escritura$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno elige la palabra escrita y el dibujo que oye, relaciona la palabra escrita con su dibujo y la lee en voz alta sin haberlo entrenado, también con palabras nuevas hechas con sílabas conocidas (recombinación), en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 (o 4) clases con 3 miembros:

A: Palabra oída
B: Palabra escrita (la dibuja la tableta)
C: Dibujo (del banco de imágenes)$t$, $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la opción correcta
- Visual: reducir las opciones o resaltar la correcta
- Verbal parcial: decir el primer sonido
- Modelado: el terapeuta lee y toca primero otra como ejemplo$t$, $t$Requisito previo: el alumno lee las sílabas de las palabras ("Leer Vocales y Sílabas", dominio 2.6) y reconoce los dibujos por su nombre (dominio 2.3).

Por qué se hace así (Sidman, 1971; Mueller, Olmi y Saunders, 2000): se enseña a elegir la palabra escrita al oírla y el dibujo al oírla; la comprensión lectora (escrita ↔ dibujo) y la lectura en voz alta aparecen sin enseñarlas. Leer de verdad es, además, leer palabras nuevas hechas con sílabas conocidas: eso se prueba en el grupo de recombinación.

Fase 1 - Entrenamiento: A → B ("Toca mano": elige la palabra escrita) y A → C ("Toca mano": elige el dibujo).

Fase 2 - Tests, sin entrenamiento: B → C y C → B (comprensión: "Toca el igual" entre la palabra escrita y los dibujos) y B → A (lectura: "¿Qué pone?").

Recombinación (grupo 6): sus palabras (vaca, moto, lobo, pelota) solo tienen sílabas de los grupos 1 a 5. Trabájelo al final: su primer bloque de entrenamiento A → B, sin ayudas ni refuerzo diferencial, es la prueba. Si elige bien a la primera, lee palabras que nunca se le han enseñado; anótelo en las notas del bloque. Después haga también sus tests de comprensión y lectura.

Introduzca cada palabra nueva entre otras ya conocidas (exclusión; de Rose y otros, 1996).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B y A → C · Test de vínculo combinatorio B → C y C → B · Test de vínculo mutuo B → A.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "A", "destino": "C"}, {"fase": "test_combinatorio", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "C", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:A→C": "Toca {muestra}", "test_combinatorio:B→C": "Toca el igual", "test_combinatorio:C→B": "Toca el igual", "test_mutuo:B→A": "¿Qué pone?"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "Señala {muestra}", "B→C": "¿Cuál es igual?", "C→B": "¿Cuál es igual?", "B→A": "Léelo"}}'::jsonb, '{}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mano"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MANO$t$, $t$B1$t$, $t$B$t$, '{"t": "MANO"}'::jsonb, null), ($t$Dibujo de mano$t$, $t$C1$t$, $t$C$t$, null::jsonb, $t$partes-del-cuerpo/mano$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pato"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PATO$t$, $t$B2$t$, $t$B$t$, '{"t": "PATO"}'::jsonb, null), ($t$Dibujo de pato$t$, $t$C2$t$, $t$C$t$, null::jsonb, $t$animales-de-granja/pato$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mesa"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MESA$t$, $t$B3$t$, $t$B$t$, '{"t": "MESA"}'::jsonb, null), ($t$Dibujo de mesa$t$, $t$C3$t$, $t$C$t$, null::jsonb, $t$muebles/mesa$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"gato"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Escrita GATO$t$, $t$B4$t$, $t$B$t$, '{"t": "GATO"}'::jsonb, null), ($t$Dibujo de gato$t$, $t$C4$t$, $t$C$t$, null::jsonb, $t$animales-de-granja/gato$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"luna"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LUNA$t$, $t$B5$t$, $t$B$t$, '{"t": "LUNA"}'::jsonb, null), ($t$Dibujo de luna$t$, $t$C5$t$, $t$C$t$, null::jsonb, $t$universo/luna$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"vaso"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VASO$t$, $t$B6$t$, $t$B$t$, '{"t": "VASO"}'::jsonb, null), ($t$Dibujo de vaso$t$, $t$C6$t$, $t$C$t$, null::jsonb, $t$utensilios-de-cocina/vaso$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dedo"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DEDO$t$, $t$B7$t$, $t$B$t$, '{"t": "DEDO"}'::jsonb, null), ($t$Dibujo de dedo$t$, $t$C7$t$, $t$C$t$, null::jsonb, $t$partes-del-cuerpo/dedo$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cama"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CAMA$t$, $t$B8$t$, $t$B$t$, '{"t": "CAMA"}'::jsonb, null), ($t$Dibujo de cama$t$, $t$C8$t$, $t$C$t$, null::jsonb, $t$muebles/cama$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pelo"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PELO$t$, $t$B9$t$, $t$B$t$, '{"t": "PELO"}'::jsonb, null), ($t$Dibujo de pelo$t$, $t$C9$t$, $t$C$t$, null::jsonb, $t$partes-del-cuerpo/pelo$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mono"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MONO$t$, $t$B10$t$, $t$B$t$, '{"t": "MONO"}'::jsonb, null), ($t$Dibujo de mono$t$, $t$C10$t$, $t$C$t$, null::jsonb, $t$animales-salvajes/mono$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"foca"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Escrita FOCA$t$, $t$B11$t$, $t$B$t$, '{"t": "FOCA"}'::jsonb, null), ($t$Dibujo de foca$t$, $t$C11$t$, $t$C$t$, null::jsonb, $t$animales-marinos/foca$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"rosa"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ROSA$t$, $t$B12$t$, $t$B$t$, '{"t": "ROSA"}'::jsonb, null), ($t$Dibujo de rosa$t$, $t$C12$t$, $t$C$t$, null::jsonb, $t$plantas/rosa$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"boca"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Escrita BOCA$t$, $t$B13$t$, $t$B$t$, '{"t": "BOCA"}'::jsonb, null), ($t$Dibujo de boca$t$, $t$C13$t$, $t$C$t$, null::jsonb, $t$partes-del-cuerpo/boca$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"taza"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TAZA$t$, $t$B14$t$, $t$B$t$, '{"t": "TAZA"}'::jsonb, null), ($t$Dibujo de taza$t$, $t$C14$t$, $t$C$t$, null::jsonb, $t$utensilios-de-cocina/taza$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuna"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CUNA$t$, $t$B15$t$, $t$B$t$, '{"t": "CUNA"}'::jsonb, null), ($t$Dibujo de cuna$t$, $t$C15$t$, $t$C$t$, null::jsonb, $t$muebles/cuna$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"vaca"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VACA$t$, $t$B16$t$, $t$B$t$, '{"t": "VACA"}'::jsonb, null), ($t$Dibujo de vaca$t$, $t$C16$t$, $t$C$t$, null::jsonb, $t$animales-de-granja/vaca$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"moto"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MOTO$t$, $t$B17$t$, $t$B$t$, '{"t": "MOTO"}'::jsonb, null), ($t$Dibujo de moto$t$, $t$C17$t$, $t$C$t$, null::jsonb, $t$vehiculos/moto$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lobo"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LOBO$t$, $t$B18$t$, $t$B$t$, '{"t": "LOBO"}'::jsonb, null), ($t$Dibujo de lobo$t$, $t$C18$t$, $t$C$t$, null::jsonb, $t$animales-salvajes/lobo$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Leer Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pelota"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PELOTA$t$, $t$B19$t$, $t$B$t$, '{"t": "PELOTA"}'::jsonb, null), ($t$Dibujo de pelota$t$, $t$C19$t$, $t$C$t$, null::jsonb, $t$objetos/pelota$t$)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 6), $t$Escribir Palabras$t$, 4, $t$2.6 · Lectura y Escritura$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno forma con fichas de sílabas y escribe a mano al dictado palabras, tras aprender a elegirlas y a copiarlas, sin haber entrenado el dictado, también con palabras nuevas hechas con sílabas conocidas, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 (o 4) clases con 4 miembros:

A: Palabra oída
B: Escrita (modelo)
C: Compuesta con fichas de sílabas por el alumno
D: Escrita a mano por el alumno

Con material: fichas de sílabas de cartulina, papel con pauta y lápiz.$t$, $t$(Aplicables en el entrenamiento; en los tests, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar la ficha o la letra que toca, o el punto de inicio del trazo
- Visual: dejar el modelo a la vista un momento
- Verbal parcial: decir despacio la sílaba que toca
- Modelado: el terapeuta compone o escribe primero otra como ejemplo
- Física parcial: guiar la mano del alumno$t$, $t$Requisito previo: el alumno lee las palabras ("Leer Palabras", dominio 2.6) y escribe sílabas al dictado ("Escribir Vocales y Sílabas", dominio 2.6).

Por qué se hace así (de Rose, de Souza y Hanna, 1996): se enseña a elegir lo escrito al oírlo y a copiarlo, componiéndolo con fichas y a mano. La escritura al dictado se prueba después, sin enseñarla: suele aparecer, aunque más tarde y de forma más irregular que la lectura. Solo si no aparece, entrénela.

Fase 1 - Entrenamiento:
1. A → B: diga la palabra ("Toca mano") y el alumno elige la escrita.
2. B → C: con el modelo a la vista, el alumno lo forma con fichas de sílabas ("Cópialo con las fichas"); hay alguna ficha de más.
3. B → D: con el modelo a la vista, lo copia a mano en la pauta ("Copia").

Fase 2 - Tests de escritura, sin entrenamiento y sin el modelo:
1. A → C: diga la palabra y el alumno lo forma con las fichas ("Escribe mano con las fichas").
2. A → D: lo escribe a mano al dictado ("Escribe mano"). Al terminar aparece el modelo para comparar; la nota automática es solo una sugerencia, decide usted.

En la tableta: elija «En tableta» y el tipo de letra (mayúscula de palo, minúscula escolar o ligada) al empezar el bloque. Las fichas y la pauta salen en ese tipo de letra. Con material, use fichas de cartulina y papel con pauta, y marque si lo hace.

Recombinación (grupo 6): sus palabras solo tienen sílabas de los grupos 1 a 5. Su primer bloque de los tests de dictado, sin ayudas, es la prueba de que escribe palabras nuevas.

Antes de darlo por dominado, compruebe el dictado también en papel (sonda de generalización).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B, B → C y B → D · Test de vínculo combinatorio A → C y A → D.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "entrenamiento", "origen": "B", "destino": "D"}, {"fase": "test_combinatorio", "origen": "A", "destino": "C"}, {"fase": "test_combinatorio", "origen": "A", "destino": "D"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Cópialo con las fichas", "entrenamiento:B→D": "Copia", "test_combinatorio:A→C": "Escribe {muestra} con las fichas", "test_combinatorio:A→D": "Escribe {muestra}"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "Forma {muestra} con las fichas", "A→D": "¿Cómo se escribe {muestra}?"}}'::jsonb, '{"entrenamiento:B→C": {"tipo": "componer", "opciones": ["silabas", "modelo"]}, "entrenamiento:B→D": {"tipo": "copia", "opciones": []}, "test_combinatorio:A→C": {"tipo": "componer", "opciones": ["silabas"]}, "test_combinatorio:A→D": {"tipo": "escritura", "opciones": []}}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 1$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mano"$t$, $t$A1$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MANO$t$, $t$B1$t$, $t$B$t$, '{"t": "MANO"}'::jsonb, null), ($t$Compuesta MANO$t$, $t$C1$t$, $t$C$t$, '{"t": "MANO"}'::jsonb, null), ($t$Escrita a mano MANO$t$, $t$D1$t$, $t$D$t$, '{"t": "MANO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 2$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pato"$t$, $t$A2$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PATO$t$, $t$B2$t$, $t$B$t$, '{"t": "PATO"}'::jsonb, null), ($t$Compuesta PATO$t$, $t$C2$t$, $t$C$t$, '{"t": "PATO"}'::jsonb, null), ($t$Escrita a mano PATO$t$, $t$D2$t$, $t$D$t$, '{"t": "PATO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Clase 3$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mesa"$t$, $t$A3$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MESA$t$, $t$B3$t$, $t$B$t$, '{"t": "MESA"}'::jsonb, null), ($t$Compuesta MESA$t$, $t$C3$t$, $t$C$t$, '{"t": "MESA"}'::jsonb, null), ($t$Escrita a mano MESA$t$, $t$D3$t$, $t$D$t$, '{"t": "MESA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 4$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"gato"$t$, $t$A4$t$, $t$A$t$, null::jsonb, null), ($t$Escrita GATO$t$, $t$B4$t$, $t$B$t$, '{"t": "GATO"}'::jsonb, null), ($t$Compuesta GATO$t$, $t$C4$t$, $t$C$t$, '{"t": "GATO"}'::jsonb, null), ($t$Escrita a mano GATO$t$, $t$D4$t$, $t$D$t$, '{"t": "GATO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 5$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"luna"$t$, $t$A5$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LUNA$t$, $t$B5$t$, $t$B$t$, '{"t": "LUNA"}'::jsonb, null), ($t$Compuesta LUNA$t$, $t$C5$t$, $t$C$t$, '{"t": "LUNA"}'::jsonb, null), ($t$Escrita a mano LUNA$t$, $t$D5$t$, $t$D$t$, '{"t": "LUNA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Clase 6$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"vaso"$t$, $t$A6$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VASO$t$, $t$B6$t$, $t$B$t$, '{"t": "VASO"}'::jsonb, null), ($t$Compuesta VASO$t$, $t$C6$t$, $t$C$t$, '{"t": "VASO"}'::jsonb, null), ($t$Escrita a mano VASO$t$, $t$D6$t$, $t$D$t$, '{"t": "VASO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 7$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"dedo"$t$, $t$A7$t$, $t$A$t$, null::jsonb, null), ($t$Escrita DEDO$t$, $t$B7$t$, $t$B$t$, '{"t": "DEDO"}'::jsonb, null), ($t$Compuesta DEDO$t$, $t$C7$t$, $t$C$t$, '{"t": "DEDO"}'::jsonb, null), ($t$Escrita a mano DEDO$t$, $t$D7$t$, $t$D$t$, '{"t": "DEDO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 8$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cama"$t$, $t$A8$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CAMA$t$, $t$B8$t$, $t$B$t$, '{"t": "CAMA"}'::jsonb, null), ($t$Compuesta CAMA$t$, $t$C8$t$, $t$C$t$, '{"t": "CAMA"}'::jsonb, null), ($t$Escrita a mano CAMA$t$, $t$D8$t$, $t$D$t$, '{"t": "CAMA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Clase 9$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pelo"$t$, $t$A9$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PELO$t$, $t$B9$t$, $t$B$t$, '{"t": "PELO"}'::jsonb, null), ($t$Compuesta PELO$t$, $t$C9$t$, $t$C$t$, '{"t": "PELO"}'::jsonb, null), ($t$Escrita a mano PELO$t$, $t$D9$t$, $t$D$t$, '{"t": "PELO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 10$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"mono"$t$, $t$A10$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MONO$t$, $t$B10$t$, $t$B$t$, '{"t": "MONO"}'::jsonb, null), ($t$Compuesta MONO$t$, $t$C10$t$, $t$C$t$, '{"t": "MONO"}'::jsonb, null), ($t$Escrita a mano MONO$t$, $t$D10$t$, $t$D$t$, '{"t": "MONO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 11$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"foca"$t$, $t$A11$t$, $t$A$t$, null::jsonb, null), ($t$Escrita FOCA$t$, $t$B11$t$, $t$B$t$, '{"t": "FOCA"}'::jsonb, null), ($t$Compuesta FOCA$t$, $t$C11$t$, $t$C$t$, '{"t": "FOCA"}'::jsonb, null), ($t$Escrita a mano FOCA$t$, $t$D11$t$, $t$D$t$, '{"t": "FOCA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Clase 12$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"rosa"$t$, $t$A12$t$, $t$A$t$, null::jsonb, null), ($t$Escrita ROSA$t$, $t$B12$t$, $t$B$t$, '{"t": "ROSA"}'::jsonb, null), ($t$Compuesta ROSA$t$, $t$C12$t$, $t$C$t$, '{"t": "ROSA"}'::jsonb, null), ($t$Escrita a mano ROSA$t$, $t$D12$t$, $t$D$t$, '{"t": "ROSA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 13$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"boca"$t$, $t$A13$t$, $t$A$t$, null::jsonb, null), ($t$Escrita BOCA$t$, $t$B13$t$, $t$B$t$, '{"t": "BOCA"}'::jsonb, null), ($t$Compuesta BOCA$t$, $t$C13$t$, $t$C$t$, '{"t": "BOCA"}'::jsonb, null), ($t$Escrita a mano BOCA$t$, $t$D13$t$, $t$D$t$, '{"t": "BOCA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 14$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"taza"$t$, $t$A14$t$, $t$A$t$, null::jsonb, null), ($t$Escrita TAZA$t$, $t$B14$t$, $t$B$t$, '{"t": "TAZA"}'::jsonb, null), ($t$Compuesta TAZA$t$, $t$C14$t$, $t$C$t$, '{"t": "TAZA"}'::jsonb, null), ($t$Escrita a mano TAZA$t$, $t$D14$t$, $t$D$t$, '{"t": "TAZA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Clase 15$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"cuna"$t$, $t$A15$t$, $t$A$t$, null::jsonb, null), ($t$Escrita CUNA$t$, $t$B15$t$, $t$B$t$, '{"t": "CUNA"}'::jsonb, null), ($t$Compuesta CUNA$t$, $t$C15$t$, $t$C$t$, '{"t": "CUNA"}'::jsonb, null), ($t$Escrita a mano CUNA$t$, $t$D15$t$, $t$D$t$, '{"t": "CUNA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 16$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"vaca"$t$, $t$A16$t$, $t$A$t$, null::jsonb, null), ($t$Escrita VACA$t$, $t$B16$t$, $t$B$t$, '{"t": "VACA"}'::jsonb, null), ($t$Compuesta VACA$t$, $t$C16$t$, $t$C$t$, '{"t": "VACA"}'::jsonb, null), ($t$Escrita a mano VACA$t$, $t$D16$t$, $t$D$t$, '{"t": "VACA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 17$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"moto"$t$, $t$A17$t$, $t$A$t$, null::jsonb, null), ($t$Escrita MOTO$t$, $t$B17$t$, $t$B$t$, '{"t": "MOTO"}'::jsonb, null), ($t$Compuesta MOTO$t$, $t$C17$t$, $t$C$t$, '{"t": "MOTO"}'::jsonb, null), ($t$Escrita a mano MOTO$t$, $t$D17$t$, $t$D$t$, '{"t": "MOTO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 18$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"lobo"$t$, $t$A18$t$, $t$A$t$, null::jsonb, null), ($t$Escrita LOBO$t$, $t$B18$t$, $t$B$t$, '{"t": "LOBO"}'::jsonb, null), ($t$Compuesta LOBO$t$, $t$C18$t$, $t$C$t$, '{"t": "LOBO"}'::jsonb, null), ($t$Escrita a mano LOBO$t$, $t$D18$t$, $t$D$t$, '{"t": "LOBO"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6 (recombinación)$t$, $t$Clase 19$t$, '{}'::jsonb, '{}'::jsonb from programas_base where clinica_id is null and nombre = $t$Escribir Palabras$t$
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select k.id, v.nombre, v.etiqueta, v.posicion, v.pantalla, v.concepto from k, (values ($t$"pelota"$t$, $t$A19$t$, $t$A$t$, null::jsonb, null), ($t$Escrita PELOTA$t$, $t$B19$t$, $t$B$t$, '{"t": "PELOTA"}'::jsonb, null), ($t$Compuesta PELOTA$t$, $t$C19$t$, $t$C$t$, '{"t": "PELOTA"}'::jsonb, null), ($t$Escrita a mano PELOTA$t$, $t$D19$t$, $t$D$t$, '{"t": "PELOTA"}'::jsonb, null)) as v(nombre, etiqueta, posicion, pantalla, concepto);
insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta, secuencia_rft, consignas, respuesta_por_fase, nivel_rft, tipo_relacion, emparejamiento_respondiente)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select id from dominios_curriculo where nivel = 2 and numero = 6), $t$Escribir Oraciones$t$, 6, $t$2.6 · Lectura y Escritura$t$, 'rft', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno escribe al dictado oraciones breves tras aprender a elegirlas y a copiarlas, sin haber entrenado el dictado, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$Grupos de 3 clases con 3 miembros:

A: Oración oída
B: Oración escrita (modelo)
C: Escrita a mano por el alumno$t$, $t$(Aplicables en el entrenamiento; en los tests, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar la ficha o la letra que toca, o el punto de inicio del trazo
- Visual: dejar el modelo a la vista un momento
- Verbal parcial: decir despacio la sílaba que toca
- Modelado: el terapeuta compone o escribe primero otra como ejemplo
- Física parcial: guiar la mano del alumno$t$, $t$Requisito previo: el alumno lee las oraciones ("Leer Oraciones y Textos", dominio 2.6) y escribe sus palabras al dictado ("Escribir Palabras", dominio 2.6).

Como en las palabras (de Rose, de Souza y Hanna, 1996): se enseña a elegir la oración escrita al oírla y a copiarla; la escritura al dictado se prueba sin enseñarla. Si es necesario, dicte palabra por palabra al ritmo del alumno.

Fase 1 - Entrenamiento: A → B ("Toca…": elige la oración escrita) y B → C (la copia a mano con el modelo a la vista).
Fase 2 - Test, sin entrenamiento: A → C (la escribe al dictado). Al terminar aparece el modelo para comparar; decide usted.

En la tableta, elija el tipo de letra al empezar el bloque. Compruebe el dictado también en papel antes de darlo por dominado.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app: Entrenamiento A → B y B → C · Test de vínculo combinatorio A → C.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$, '[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "entrenamiento", "origen": "B", "destino": "C"}, {"fase": "test_combinatorio", "origen": "A", "destino": "C"}]'::jsonb, '{"pasos": {"entrenamiento:A→B": "Toca {muestra}", "entrenamiento:B→C": "Copia", "test_combinatorio:A→C": "Escribe {muestra}"}, "alternativas": {"A→B": "Señala {muestra}", "A→C": "¿Cómo se escribe {muestra}?"}}'::jsonb, '{"entrenamiento:B→C": {"tipo": "copia", "opciones": []}, "test_combinatorio:A→C": {"tipo": "escritura", "opciones": []}}'::jsonb, $t$combinatorio$t$, $t$coordinacion$t$, false
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Escribir Oraciones$t$);
-- Sus clases: las de «Vincular Mutuamente Oraciones y Textos con sus Grafías», con la escrita a mano como C
with viejas as (
  select k.id, k.grupo, k.nombre from clases_rft_base k join programas_base p on p.id = k.programa_base_id
  where p.clinica_id is null and p.nombre = 'Vincular Mutuamente Oraciones y Textos con sus Grafías'
), nuevas as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Escribir Oraciones'), v.grupo, v.nombre, '{}'::jsonb, '{}'::jsonb from viejas v
  where not exists (select 1 from clases_rft_base x where x.programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Escribir Oraciones'))
  returning id, grupo, nombre
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen)
select n.id, e.nombre, e.etiqueta, e.posicion, e.pantalla, e.concepto_imagen
from nuevas n join viejas v on v.grupo = n.grupo and v.nombre = n.nombre join estimulos_rft_base e on e.clase_base_id = v.id
union all
select n.id, replace(e.nombre, 'Grafía oración', 'Escrita a mano'), 'C' || substring(e.etiqueta from 2), 'C', e.pantalla, null
from nuevas n join viejas v on v.grupo = n.grupo and v.nombre = n.nombre join estimulos_rft_base e on e.clase_base_id = v.id and e.posicion = 'B';

-- Leer oraciones y textos: al 2.6 (5.º), sin «Dame», con las consignas de la tableta
update programas_base set dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 6), orden = 5, area = $t$2.6 · Lectura y Escritura$t$,
  instrucciones_terapeuta = replace(replace(replace(replace(replace(instrucciones_terapeuta,
    'con la instrucción "Toca donde pone ___" (ej. "Toca donde pone: mamá come sopa")', 'con la instrucción "Toca ___" (ej. "Toca: mamá come sopa")'),
    'pida "Lee y toca el dibujo"', 'pida "Toca el igual"'),
    'pida "Toca donde pone lo que pasa aquí"', 'pida "Toca el igual"'),
    '(ver "Vincular Mutuamente Palabras Impresas con sus Nombres" del dominio 2.3 y "Vincular Mutuamente Palabras con sus Grafías" del dominio 2.3)', '(ver "Leer Palabras" del dominio 2.6)'),
    '"Vincular Mutuamente Palabras Impresas con sus Nombres"', '"Leer Palabras"')
where clinica_id is null and activo and nombre = 'Leer Oraciones y Textos';

-- Letras con su nombre: al final del 2.6, para deletrear y ordenar
update programas_base set dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 6), orden = 7, area = $t$2.6 · Lectura y Escritura$t$, nombre = 'Letras: Nombre y Abecedario',
  instrucciones_terapeuta = $t$Cuándo: al final de la lectura y la escritura. Para leer en español sirven el sonido y la sílaba (dominio 2.6); el nombre de las letras («be», «ce», «hache») se necesita para deletrear, ordenar alfabéticamente y nombrar las mayúsculas.

$t$ || instrucciones_terapeuta
where clinica_id is null and activo and nombre = 'Vincular Mutuamente Letras con sus Nombres';
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '"Vincular Mutuamente Letras con sus Nombres" del dominio 2.3', '"Letras: Nombre y Abecedario" del dominio 2.6') where clinica_id is null and instrucciones_terapeuta like '%"Vincular Mutuamente Letras con sus Nombres" del dominio 2.3%';

-- Retirados (los sustituyen los de 2.6 y 2.8)
create temporary table _retirar(nombre text) on commit drop;
insert into _retirar values ('Vincular Mutuamente Letras con sus Grafías'), ('Vincular Mutuamente Sílabas con sus Nombres'), ('Vincular Mutuamente Sílabas con sus Grafías'),
  ('Vincular Mutuamente Palabras Impresas con sus Nombres'), ('Vincular Mutuamente Palabras con sus Grafías'), ('Vincular Mutuamente Oraciones y Textos con sus Grafías'),
  ('Vincular Mutuamente Números con sus Nombres'), ('Vincular Mutuamente Números con sus Grafías');
delete from requisitos_programa where requisito_id in (select id from programas_base where clinica_id is null and nombre in (select nombre from _retirar));
update programas_base set activo = false, orden = null where clinica_id is null and nombre in (select nombre from _retirar);
-- El 2.3 sin huecos en el orden
update programas_base p set orden = x.n from (
  select id, row_number() over (order by orden) n from programas_base where clinica_id is null and activo and dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 3)
) x where p.id = x.id;

-- Preguntas: al 2.7, sin la prueba inversa (una característica corresponde a muchos objetos)
create temporary table _preg(nombre text, orden int) on commit drop;
insert into _preg values ('Responder a Preguntas sobre Características', 1), ('Responder a Preguntas sobre Funciones de los Objetos', 2), ('Responder a Preguntas ¿Quién?', 3),
  ('Responder a Preguntas ¿Dónde?', 4), ('Responder a Preguntas ¿Cuándo?', 5), ('Responder a Preguntas ¿Cómo?', 6);
update programas_base p set dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 7), orden = x.orden, area = $t$2.7 · Responder a Preguntas$t$,
  secuencia_rft = (select jsonb_agg(s) from jsonb_array_elements(p.secuencia_rft) s where not (s->>'fase' = 'test_combinatorio' and s->>'origen' = 'C' and s->>'destino' = 'A')),
  direccion_objetivo = 'aumentar',
  objetivo = case when p.objetivo like '%90%%' then p.objetivo else regexp_replace(p.objetivo, '\.?\s*$', $t$, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$) end,
  instrucciones_terapeuta = regexp_replace(regexp_replace(regexp_replace(p.instrucciones_terapeuta,
    '"Dame ([^"]*)" o "Toca', '"Toca', 'g'),
    '\n2\. Como prueba de la dirección inversa[^\n]*', E'\n2. Sin prueba inversa: una misma característica corresponde a muchos objetos, así que la pregunta al revés («¿Qué es amarillo?») no se deriva de esta red.'),
    ' \(pregunta objetivo\) y C → A', ' (la pregunta)')
  || $t$

Qué relación hay detrás: la pregunta sin el objeto se responde porque la palabra («plátano») está en coordinación con el objeto y el rasgo del objeto («amarillo») pasa a la palabra: es una transferencia de función por coordinación, como en el dominio 2.5. Por eso estos programas van después de nombrar (2.3) y de transferir funciones (2.5).$t$
from _preg x where p.clinica_id is null and p.activo and p.nombre = x.nombre;

commit;
