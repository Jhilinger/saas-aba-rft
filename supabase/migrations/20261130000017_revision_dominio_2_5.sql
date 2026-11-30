-- Revisión del dominio 2.5: criterio y dirección en los objetivos, ayudas de
-- menos a más intrusiva, requisitos al día tras reordenar el nivel 2 (las
-- funciones con el objeto delante están en 2.3; las redes piden la
-- combinatoria con figuras del 2.4), distractor no entrenado en el test de
-- transformación de los programas que no lo tenían y el grupo 1 de «Objetos
-- Conocidos» sin mezclar palabras y figuras. La sonda de línea base de la
-- transformación está en el motor (fase «linea_base»).
begin;
create temporary table _p on commit drop as
select p.id, p.nombre, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 2 and d.numero = 5 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', $t$, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$)
where id in (select id from _p) and objetivo not like '%90%%';

-- Ayudas: la física al final
update programas_base set ayudas_posibles = regexp_replace(ayudas_posibles, '(\n- Física parcial:[^\n]*)((\n- [^\n]*)*)$', '\2\1')
where id in (select id from _p) and ayudas_posibles ~ '\n- Física parcial:[^\n]*\n- ';

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta,
  '(ver programas de Funciones de los Objetos y Características de los dominios 2.3 y 2.4)',
  '(ver "Vincular Mutuamente Funciones de los Objetos con sus Nombres" y "Vincular Mutuamente Características con sus Nombres" del dominio 2.3)')
where id in (select id from _p);
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, 'Requisito previo: el alumno ha superado el programa ',
  'Requisito previo: el alumno ha superado "Vincular Combinatoriamente Estímulos Arbitrarios" (dominio 2.4) y el programa ')
where id in (select id from _p where orden >= 6) and instrucciones_terapeuta not like '%Vincular Combinatoriamente Estímulos Arbitrarios%';

-- Grupo 1 de «Objetos Conocidos»: RET pasa a ser una figura, como las otras dos
update estimulos_rft_base e set nombre = 'Figura 1.3', pantalla = '{"fig": "abstracta", "s": "rft-tfoc-g1-3", "v": 2, "c": 2}'::jsonb
from clases_rft_base k where e.clase_base_id = k.id and k.programa_base_id = (select id from _p where orden = 1) and k.grupo = 'Grupo 1' and e.nombre = 'RET';
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '(sol → RET)', '(sol → Figura 1.3)'), materiales = replace(materiales, 'RET', 'Figura 1.3')
where id = (select id from _p where orden = 1);

-- Distractores no entrenados (un estímulo del tipo de los de respuesta, sin relación con nada)
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 1.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-1", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$TISCH$t$, $t$Bx$t$, $t$B$t$, '{"t": "TISCH"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 3.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-3", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 4.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-4", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 5.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-5", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 6.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-6", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 7.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-7", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 1
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 8.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-1-8", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 1.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-1", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$GABEL$t$, $t$Bx$t$, $t$B$t$, '{"t": "GABEL"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 3.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-3", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 4.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-4", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 5.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-5", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 6.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-6", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 7.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-7", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 3
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 8.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-3-8", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 1.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-1", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$NUFA$t$, $t$Bx$t$, $t$B$t$, '{"t": "NUFA"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 3.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-3", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 4.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-4", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 5.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-5", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 6.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-6", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 7.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-7", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 5
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 8.X$t$, $t$Bx$t$, $t$B$t$, '{"fig": "abstracta", "s": "rft-dist-5-8", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$PELK$t$, $t$Cx$t$, $t$C$t$, '{"t": "PELK"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 10$t$, $t$Distractor 10$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 10$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$DOSI$t$, $t$Cx$t$, $t$C$t$, '{"t": "DOSI"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 2.X$t$, $t$Cx$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-dist-6-2", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$MAVE$t$, $t$Cx$t$, $t$C$t$, '{"t": "MAVE"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$TUGO$t$, $t$Cx$t$, $t$C$t$, '{"t": "TUGO"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$FIRA$t$, $t$Cx$t$, $t$C$t$, '{"t": "FIRA"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$SOKE$t$, $t$Cx$t$, $t$C$t$, '{"t": "SOKE"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$BAGU$t$, $t$Cx$t$, $t$C$t$, '{"t": "BAGU"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$RIBO$t$, $t$Cx$t$, $t$C$t$, '{"t": "RIBO"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 9$t$, $t$Distractor 9$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 6
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 9$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$GUME$t$, $t$Cx$t$, $t$C$t$, '{"t": "GUME"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$PUNI$t$, $t$Cx$t$, $t$C$t$, '{"t": "PUNI"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 2.X$t$, $t$Cx$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-dist-8-2", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$TEFO$t$, $t$Cx$t$, $t$C$t$, '{"t": "TEFO"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$KAZU$t$, $t$Cx$t$, $t$C$t$, '{"t": "KAZU"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$ZOLU$t$, $t$Cx$t$, $t$C$t$, '{"t": "ZOLU"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$FEKA$t$, $t$Cx$t$, $t$C$t$, '{"t": "FEKA"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$NIBO$t$, $t$Cx$t$, $t$C$t$, '{"t": "NIBO"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 8
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$SEVI$t$, $t$Cx$t$, $t$C$t$, '{"t": "SEVI"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 1$t$, $t$Distractor 1$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 1$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$KOLE$t$, $t$Cx$t$, $t$C$t$, '{"t": "KOLE"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 2$t$, $t$Distractor 2$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 2$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$Figura 2.X$t$, $t$Cx$t$, $t$C$t$, '{"fig": "abstracta", "s": "rft-dist-10-2", "v": 2, "c": 8}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 3$t$, $t$Distractor 3$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 3$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$POGA$t$, $t$Cx$t$, $t$C$t$, '{"t": "POGA"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 4$t$, $t$Distractor 4$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 4$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$DUVI$t$, $t$Cx$t$, $t$C$t$, '{"t": "DUVI"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 5$t$, $t$Distractor 5$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 5$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$MEKO$t$, $t$Cx$t$, $t$C$t$, '{"t": "MEKO"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 6$t$, $t$Distractor 6$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 6$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$SAFU$t$, $t$Cx$t$, $t$C$t$, '{"t": "SAFU"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 7$t$, $t$Distractor 7$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 7$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$TIBA$t$, $t$Cx$t$, $t$C$t$, '{"t": "TIBA"}'::jsonb from k;
with k as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select id, $t$Grupo 8$t$, $t$Distractor 8$t$, '{}'::jsonb, '{}'::jsonb from _p where orden = 10
  and not exists (select 1 from clases_rft_base x where x.programa_base_id = _p.id and x.grupo = $t$Grupo 8$t$ and x.nombre like 'Distractor%')
  returning id
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, pantalla) select k.id, $t$LOPE$t$, $t$Cx$t$, $t$C$t$, '{"t": "LOPE"}'::jsonb from k;
commit;
