-- Atención conjunta (decidido con el usuario el 2026-12-13): dos programas en 1.1, porque son dos
-- operantes (Dube y otros, 2004; Holth, 2005). Responder: la mirada o el señalar del otro es el
-- discriminativo (escalones de ayuda de más a menos, como Whalen y Schreibman, 2003). Iniciar: lo
-- mantiene la reacción del otro hacia lo compartido (Taylor y Hoch, 2008; Isaksen y Holth, 2009),
-- con emparejamiento opcional si la atención del adulto aún no refuerza.
begin;

insert into modelos_banco (banco, fase, nombre, orden)
select b, f, n, o from (values
  -- Responder: cosas interesantes que el adulto señala o mira (se usan 3 por fase)
  ('rja', 'senalado', $t$Un juguete que se enciende$t$, 1),
  ('rja', 'senalado', $t$Pompas de jabón$t$, 2),
  ('rja', 'senalado', $t$Un peluche escondido$t$, 3),
  ('rja', 'senalado', $t$Una imagen en la pared$t$, 4),
  ('rja', 'senalado', $t$Un globo$t$, 5),
  ('rja', 'senalado', $t$Un coche que anda solo$t$, 6),
  ('rja', 'mirada', $t$Un juguete que se enciende$t$, 1),
  ('rja', 'mirada', $t$Pompas de jabón$t$, 2),
  ('rja', 'mirada', $t$Un peluche escondido$t$, 3),
  ('rja', 'mirada', $t$Una marioneta que asoma$t$, 4),
  ('rja', 'mirada', $t$Un globo$t$, 5),
  ('rja', 'mirada', $t$Una linterna en el techo$t$, 6),
  -- Iniciar: situaciones de novedad que monta el adulto sin decir nada
  ('ija', 'alternar', $t$Un juguete se enciende solo$t$, 1),
  ('ija', 'alternar', $t$Un globo se suelta y vuela$t$, 2),
  ('ija', 'alternar', $t$Suena una música inesperada$t$, 3),
  ('ija', 'alternar', $t$Aparece una marioneta$t$, 4),
  ('ija', 'alternar', $t$Se cae una torre de bloques$t$, 5),
  ('ija', 'alternar', $t$Un coche cruza la mesa$t$, 6),
  ('ija', 'alternar', $t$Una luz se enciende en la pared$t$, 7),
  ('ija', 'alternar', $t$Unas pompas salen de una caja$t$, 8),
  ('ija', 'mostrar', $t$Encuentra un juguete nuevo en la caja$t$, 1),
  ('ija', 'mostrar', $t$Saca una sorpresa de una bolsa$t$, 2),
  ('ija', 'mostrar', $t$Termina un dibujo o una construcción$t$, 3),
  ('ija', 'mostrar', $t$Encuentra un objeto raro (gafas grandes, sombrero)$t$, 4),
  ('ija', 'mostrar', $t$Abre un huevo sorpresa$t$, 5),
  ('ija', 'mostrar', $t$Encuentra una foto suya$t$, 6),
  ('ija', 'mostrar', $t$Coge un animal de juguete nuevo$t$, 7),
  ('ija', 'mostrar', $t$Monta un puzle$t$, 8),
  ('ija', 'senalar', $t$Un póster nuevo en la pared$t$, 1),
  ('ija', 'senalar', $t$Un peluche en lo alto de la estantería$t$, 2),
  ('ija', 'senalar', $t$Algo que pasa por la ventana$t$, 3),
  ('ija', 'senalar', $t$Un juguete que se mueve lejos$t$, 4),
  ('ija', 'senalar', $t$Una imagen en un libro$t$, 5),
  ('ija', 'senalar', $t$Una luz de colores en el techo$t$, 6),
  ('ija', 'senalar', $t$Un globo atado a la silla$t$, 7),
  ('ija', 'senalar', $t$Una marioneta que asoma por la puerta$t$, 8),
  ('ija', 'comentar', $t$Un póster nuevo en la pared$t$, 1),
  ('ija', 'comentar', $t$Algo que pasa por la ventana$t$, 2),
  ('ija', 'comentar', $t$Un juguete se enciende solo$t$, 3),
  ('ija', 'comentar', $t$Una imagen en un libro$t$, 4),
  ('ija', 'comentar', $t$Se cae una torre de bloques$t$, 5),
  ('ija', 'comentar', $t$Aparece una marioneta$t$, 6),
  ('ija', 'comentar', $t$Un globo se suelta y vuela$t$, 7),
  ('ija', 'comentar', $t$Encuentra un juguete nuevo en la caja$t$, 8)
) as x(b, f, n, o)
where not exists (select 1 from modelos_banco where banco in ('rja', 'ija'));

-- Hueco en 1.1: Contacto visual 1, Responder 2, Iniciar 3, Seguir visualmente 4
update programas_base p set orden = 4
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.activo and p.clinica_id is null and p.nombre = 'Seguir visualmente';

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61', 'Responder a la Atención Conjunta', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 2,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno mira lo que otra persona señala o mira cuando le dice «¡Mira!»: primero siguiendo el señalado (cerca, al otro lado de la sala y fuera de su campo visual) y después solo la mirada (girando la cabeza y solo con los ojos), con personas y en sitios distintos. Es un operante distinto de iniciar la atención conjunta: aquí el gesto del otro es la señal y refuerza lo que encuentra.$t$,
  $t$- Cosas interesantes para el alumno (juguetes que se encienden o se mueven, pompas, globos, marionetas).
- Reforzadores identificados en la evaluación de preferencias.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
1. Seguir el señalado, por escalones: cerca, al alcance de la mano; al otro lado de la sala; fuera de su campo visual (detrás o a un lado).
2. Seguir la mirada, por escalones: girando la cabeza; solo con los ojos.
3. Otra persona y otro sitio: sondeo con alguien de la familia u otro terapeuta, en otro sitio o en una rutina.
En cada ensayo, ponga la cosa donde indica el escalón sin que el alumno la esté mirando, diga «¡Mira!» y haga el gesto. «Lo hace» si mira la cosa en menos de 3 s; refuerce con la propia cosa (que se encienda, se mueva o dársela). Criterio de cada escalón: 90 % en 2 bloques seguidos.$t$,
  $t$- Señalar más cerca de la cosa o tocarla
- Hacer que la cosa suene o se mueva al señalar
- Volver al escalón anterior si no avanza.$t$
from dominios_curriculo d where d.nivel = 1 and d.numero = 1
and not exists (select 1 from programas_base where id = 'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72', 'Iniciar la Atención Conjunta', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 3,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$Ante algo nuevo o interesante, el alumno busca compartirlo con otra persona: alterna la mirada entre la cosa y el adulto, se la muestra, la señala mirándole y la comenta («¡Mira!», «¡Un avión!»), con personas y en sitios distintos. Lo que mantiene la conducta es la reacción del otro hacia lo compartido, no conseguir la cosa: señalar para pedir es un mando, no atención conjunta.$t$,
  $t$- Situaciones de novedad que se puedan repetir con variaciones (juguetes que se encienden, globos, marionetas, sorpresas en una caja o bolsa).
- Reforzadores identificados en la evaluación de preferencias, solo para la fase de emparejamiento si hace falta.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
0. Que compartir valga (opcional, antes de empezar): si la atención del adulto aún no le refuerza, empareje su reacción con lo interesante sin pedirle nada.
1. Alternar la mirada: mira la cosa, a usted y otra vez la cosa.
2. Mostrar: le enseña la cosa mirándole, sin dársela.
3. Señalar para compartir: señala y le mira.
4. Comentar: señala o mira y dice algo para compartir.
5. Otra persona y otro sitio.
Cada fase empieza con un sondeo de 5 situaciones nuevas (con 4 de 5, se supera); si no, se enseñan 3 y se vuelve a sondear con otras. Monte la situación sin decir nada y espere 5 s. Al iniciar, reaccione enseguida con entusiasmo hacia la cosa («¡Sí, un avión!»), nunca dándosela. Varíe lo concreto dentro de cada situación para que siga siendo novedad.$t$,
  $t$- Mirar la cosa y luego al alumno, con expresión de sorpresa
- Señalar usted la cosa (modelo)
- Ayuda física ligera para señalar, retirándola enseguida
- Modelo verbal en «Comentar» («¡Mira!»).$t$
from dominios_curriculo d where d.nivel = 1 and d.numero = 1
and not exists (select 1 from programas_base where id = 'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72');

-- Requisitos (solo avisan): iniciar requiere responder; responder, contacto visual
insert into requisitos_programa (programa_base_id, requisito_id)
select 'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72'::uuid, 'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61'::uuid
union all
select 'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61'::uuid, p.id from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 1 and d.numero = 1 and p.activo and p.clinica_id is null and p.nombre = 'Contacto visual'
on conflict do nothing;

commit;
