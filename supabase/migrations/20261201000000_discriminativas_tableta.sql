-- Funciones discriminativas en la tableta (2.5.4 y 2.5.9): paso «Responder a la
-- señal» (A → A: practicar el juego con la señal A, con refuerzo) y dos grupos
-- de tableta, «tocar o no tocar» (semáforo verde y rojo, con un estímulo de
-- control ante el que no se toca) y «a un lado o a otro» (flechas). En el test
-- de transformación el juego enseña B (o C) en lugar de A, sin instrucciones.
-- Con material, el juego se registra como ejecución, como hasta ahora.
begin;
update programas_base set
  secuencia_rft = '[{"fase": "entrenamiento", "origen": "A", "destino": "A"}]'::jsonb || secuencia_rft,
  respuesta_por_fase = '{"entrenamiento:A→A": {"tipo": "juego", "opciones": []}, "transformacion_funciones": {"tipo": "juego", "opciones": []}}'::jsonb,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Fase 1 - Entrenamiento', $t$Paso previo - Responder a la señal (A → A): compruebe y, si hace falta, enseñe que el alumno responde a cada señal A (se para, se acerca, toca…). Con material, registre si lo hace; en la tableta (grupos 9 y 10), es el juego con la señal A y con refuerzo.

Fase 1 - Entrenamiento$t$)
  || $t$

En la tableta (grupos 9 y 10): dos juegos sin instrucciones, en los que la señal dice qué hacer.
- «Tocar o no tocar» (grupo 9): con el semáforo verde se toca la burbuja que aparece; con el rojo se deja pasar (3 segundos). Hay además un estímulo de control, sin relación con nada, ante el que no se toca.
- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.
Primero el paso previo con las señales A (con refuerzo), después el emparejamiento y los tests como en el resto de grupos, y por último el test de transformación: la tableta enseña B en lugar de A, sin decir nada, y registra sola si el alumno hace lo que pedía la señal A y cuánto tarda.$t$
where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$ and not secuencia_rft @> '[{"fase": "entrenamiento", "origen": "A", "destino": "A"}]'::jsonb;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, $t$Clase 9.1$t$, '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = $t$Clase 9.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Semáforo en verde («toca»)$t$, $t$A91$t$, $t$A$t$, null::jsonb, $t$senales/semaforo-en-verde$t$), ($t$Figura 9.1$t$, $t$B91$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-9-1b", "v": 1, "c": 2}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, $t$Clase 9.2$t$, '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "no_tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = $t$Clase 9.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Semáforo en rojo («no toques»)$t$, $t$A92$t$, $t$A$t$, null::jsonb, $t$senales/semaforo-en-rojo$t$), ($t$Figura 9.2$t$, $t$B92$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-9-2b", "v": 2, "c": 5}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, 'Control', '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "no_tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = 'Control')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 9.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-9-control", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10: a un lado o a otro$t$, $t$Clase 10.1$t$, '{}'::jsonb, '{"juego": {"tipo": "lados", "accion": "izquierda"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 10: a un lado o a otro$t$ and x.nombre = $t$Clase 10.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Flecha a la izquierda$t$, $t$A101$t$, $t$A$t$, '{"t": "←"}'::jsonb, null), ($t$Figura 10.1$t$, $t$B101$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-10-1b", "v": 1, "c": 3}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10: a un lado o a otro$t$, $t$Clase 10.2$t$, '{}'::jsonb, '{"juego": {"tipo": "lados", "accion": "derecha"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 10: a un lado o a otro$t$ and x.nombre = $t$Clase 10.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Flecha a la derecha$t$, $t$A102$t$, $t$A$t$, '{"t": "→"}'::jsonb, null), ($t$Figura 10.2$t$, $t$B102$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-10-2b", "v": 2, "c": 6}'::jsonb, null)) as v(n, e, p, pa, c);
update programas_base set
  secuencia_rft = '[{"fase": "entrenamiento", "origen": "A", "destino": "A"}]'::jsonb || secuencia_rft,
  respuesta_por_fase = '{"entrenamiento:A→A": {"tipo": "juego", "opciones": []}, "transformacion_funciones": {"tipo": "juego", "opciones": []}}'::jsonb,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Fase 1 - Entrenamiento', $t$Paso previo - Responder a la señal (A → A): compruebe y, si hace falta, enseñe que el alumno responde a cada señal A (se para, se acerca, toca…). Con material, registre si lo hace; en la tableta (grupos 9 y 10), es el juego con la señal A y con refuerzo.

Fase 1 - Entrenamiento$t$)
  || $t$

En la tableta (grupos 9 y 10): dos juegos sin instrucciones, en los que la señal dice qué hacer.
- «Tocar o no tocar» (grupo 9): con el semáforo verde se toca la burbuja que aparece; con el rojo se deja pasar (3 segundos). Hay además un estímulo de control, sin relación con nada, ante el que no se toca.
- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.
Primero el paso previo con las señales A (con refuerzo), después el emparejamiento y los tests como en el resto de grupos, y por último el test de transformación: la tableta enseña C en lugar de A, sin decir nada, y registra sola si el alumno hace lo que pedía la señal A y cuánto tarda.$t$
where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$ and not secuencia_rft @> '[{"fase": "entrenamiento", "origen": "A", "destino": "A"}]'::jsonb;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, $t$Clase 9.1$t$, '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = $t$Clase 9.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Semáforo en verde («toca»)$t$, $t$A91$t$, $t$A$t$, null::jsonb, $t$senales/semaforo-en-verde$t$), ($t$Figura 9.1$t$, $t$B91$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-9-1b", "v": 1, "c": 2}'::jsonb, null), ($t$Figura 9.1C$t$, $t$C91$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-9-1c"}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, $t$Clase 9.2$t$, '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "no_tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = $t$Clase 9.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Semáforo en rojo («no toques»)$t$, $t$A92$t$, $t$A$t$, null::jsonb, $t$senales/semaforo-en-rojo$t$), ($t$Figura 9.2$t$, $t$B92$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-9-2b", "v": 2, "c": 5}'::jsonb, null), ($t$Figura 9.2C$t$, $t$C92$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-9-2c"}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9: tocar o no tocar$t$, 'Control', '{}'::jsonb, '{"juego": {"tipo": "tocar", "accion": "no_tocar"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 9: tocar o no tocar$t$ and x.nombre = 'Control')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 9.X$t$, $t$Cx$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-9-control", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10: a un lado o a otro$t$, $t$Clase 10.1$t$, '{}'::jsonb, '{"juego": {"tipo": "lados", "accion": "izquierda"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 10: a un lado o a otro$t$ and x.nombre = $t$Clase 10.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Flecha a la izquierda$t$, $t$A101$t$, $t$A$t$, '{"t": "←"}'::jsonb, null), ($t$Figura 10.1$t$, $t$B101$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-10-1b", "v": 1, "c": 3}'::jsonb, null), ($t$Figura 10.1C$t$, $t$C101$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-10-1c"}'::jsonb, null)) as v(n, e, p, pa, c);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10: a un lado o a otro$t$, $t$Clase 10.2$t$, '{}'::jsonb, '{"juego": {"tipo": "lados", "accion": "derecha"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 10: a un lado o a otro$t$ and x.nombre = $t$Clase 10.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla, concepto_imagen) select k.id, v.n, v.e, v.p, v.pa, v.c from k, (values ($t$Flecha a la derecha$t$, $t$A102$t$, $t$A$t$, '{"t": "→"}'::jsonb, null), ($t$Figura 10.2$t$, $t$B102$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-10-2b", "v": 2, "c": 6}'::jsonb, null), ($t$Figura 10.2C$t$, $t$C102$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-10-2c"}'::jsonb, null)) as v(n, e, p, pa, c);
commit;

-- Flechas grandes (emoji) en el juego de las cestas
update estimulos_rft_base e set pantalla = case when e.pantalla->>'t' = '←' then '{"e": "⬅️"}'::jsonb else '{"e": "➡️"}'::jsonb end from clases_rft_base k join programas_base p on p.id = k.programa_base_id where e.clase_base_id = k.id and p.clinica_id is null and p.nombre like 'Transferir Funciones Discriminativas%' and e.pantalla->>'t' in ('←', '→');
update estimulos_rft e set pantalla = case when e.pantalla->>'t' = '←' then '{"e": "⬅️"}'::jsonb else '{"e": "➡️"}'::jsonb end where e.pantalla->>'t' in ('←', '→');
