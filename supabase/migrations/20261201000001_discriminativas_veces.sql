-- Funciones discriminativas en la tableta: tercer juego, «una o dos veces»
-- (grupo 11): con un tambor se toca una vez; con dos tambores, dos veces.
begin;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11: una o dos veces$t$, $t$Clase 11.1$t$, '{}'::jsonb, '{"juego": {"tipo": "veces", "accion": "una"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 11: una o dos veces$t$ and x.nombre = $t$Clase 11.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Un tambor («toca una vez»)$t$, $t$A111$t$, $t$A$t$, '{"e": "🥁"}'::jsonb), ($t$Figura 11.1$t$, $t$B111$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-11-1b", "v": 1, "c": 7}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11: una o dos veces$t$, $t$Clase 11.2$t$, '{}'::jsonb, '{"juego": {"tipo": "veces", "accion": "dos"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 11: una o dos veces$t$ and x.nombre = $t$Clase 11.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Dos tambores («toca dos veces»)$t$, $t$A112$t$, $t$A$t$, '{"par": [{"e": "🥁"}, {"e": "🥁"}]}'::jsonb), ($t$Figura 11.2$t$, $t$B112$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-sim-11-2b", "v": 2, "c": 0}'::jsonb)) as v(n, e, p, pa);
update programas_base set instrucciones_terapeuta = replace(replace(instrucciones_terapeuta, 'En la tableta (grupos 9 y 10)', 'En la tableta (grupos 9, 10 y 11)'),
  '- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.',
  '- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.' || chr(10) || '- «Una o dos veces» (grupo 11): con un tambor se toca el tambor de la pantalla una vez; con dos tambores, dos veces. La respuesta termina cuando el alumno lleva un momento sin tocar. Es el más difícil: déjelo para el final.')
where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios$t$;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11: una o dos veces$t$, $t$Clase 11.1$t$, '{}'::jsonb, '{"juego": {"tipo": "veces", "accion": "una"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 11: una o dos veces$t$ and x.nombre = $t$Clase 11.1$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Un tambor («toca una vez»)$t$, $t$A111$t$, $t$A$t$, '{"e": "🥁"}'::jsonb), ($t$Figura 11.1$t$, $t$B111$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-11-1b", "v": 1, "c": 7}'::jsonb), ($t$Figura 11.1C$t$, $t$C111$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-11-1c"}'::jsonb)) as v(n, e, p, pa);
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 11: una o dos veces$t$, $t$Clase 11.2$t$, '{}'::jsonb, '{"juego": {"tipo": "veces", "accion": "dos"}}'::jsonb from programas_base where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = programas_base.id and x.grupo = $t$Grupo 11: una o dos veces$t$ and x.nombre = $t$Clase 11.2$t$)
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, v.n, v.e, v.p, v.pa from k, (values ($t$Dos tambores («toca dos veces»)$t$, $t$A112$t$, $t$A$t$, '{"par": [{"e": "🥁"}, {"e": "🥁"}]}'::jsonb), ($t$Figura 11.2$t$, $t$B112$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-tfd-red-11-2b", "v": 2, "c": 0}'::jsonb), ($t$Figura 11.2C$t$, $t$C112$t$, $t$C$t$, '{"fig": "simbolo", "s": "rft-tfd-red-11-2c"}'::jsonb)) as v(n, e, p, pa);
update programas_base set instrucciones_terapeuta = replace(replace(instrucciones_terapeuta, 'En la tableta (grupos 9 y 10)', 'En la tableta (grupos 9, 10 y 11)'),
  '- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.',
  '- «A un lado o a otro» (grupo 10): con la flecha, la pelota va a la cesta de ese lado.' || chr(10) || '- «Una o dos veces» (grupo 11): con un tambor se toca el tambor de la pantalla una vez; con dos tambores, dos veces. La respuesta termina cuando el alumno lleva un momento sin tocar. Es el más difícil: déjelo para el final.')
where clinica_id is null and activo and nombre = $t$Transferir Funciones Discriminativas a Estímulos Arbitrarios en Redes Combinatorias$t$;
commit;
