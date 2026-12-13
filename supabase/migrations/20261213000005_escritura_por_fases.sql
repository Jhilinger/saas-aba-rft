-- Grafomotricidad y escritura con fases (decidido con el usuario el 2026-12-13): tres programas con
-- fases de lista cerrada en la tableta (sondeo copiando; enseñar desde el paso 3 bajando o subiendo de
-- paso; sonda final en papel, 80 %). «Trazos y Figuras» (1.5) sustituye a Trazos Rectos, Curvos,
-- Bucles y Muelles y Trazar Figuras Geométricas; «Escribir Copiando» (4.1, antes de «Escribir
-- Vocales y Sílabas») a Copiar Letras, Sílabas y Palabras Impresas; «Copiar Números» (4.2, antes de
-- «Escribir Números») a Copiar Números. Sin «de memoria»: el dictado se deriva en los programas RFT de
-- escritura. «Colorear Igual que el Modelo» sigue con material. Las copias en los PEI no se tocan.
begin;

alter table programas_alumno add column if not exists tipo_letra text check (tipo_letra in ('palo', 'script', 'ligada'));

insert into modelos_banco (banco, fase, nombre, orden)
select b, f, n, o from (values
  ('trazos', 'rectos', $t$Línea horizontal$t$, 1),
  ('trazos', 'rectos', $t$Línea vertical$t$, 2),
  ('trazos', 'rectos', $t$Línea oblicua hacia la derecha$t$, 3),
  ('trazos', 'rectos', $t$Línea oblicua hacia la izquierda$t$, 4),
  ('trazos', 'rectos', $t$Cruz$t$, 5),
  ('trazos', 'rectos', $t$Aspa$t$, 6),
  ('trazos', 'rectos', $t$Zigzag$t$, 7),
  ('trazos', 'curvos', $t$Círculo$t$, 1),
  ('trazos', 'curvos', $t$Curva abierta (como la c)$t$, 2),
  ('trazos', 'curvos', $t$Curva abierta (como la u)$t$, 3),
  ('trazos', 'curvos', $t$Arco$t$, 4),
  ('trazos', 'curvos', $t$Ondas$t$, 5),
  ('trazos', 'bucles', $t$Muelle hacia la derecha$t$, 1),
  ('trazos', 'bucles', $t$Muelle hacia la izquierda$t$, 2),
  ('trazos', 'bucles', $t$Bucles hacia arriba$t$, 3),
  ('trazos', 'bucles', $t$Bucles hacia abajo$t$, 4),
  ('trazos', 'bucles', $t$Espiral$t$, 5),
  ('trazos', 'figuras', $t$Círculo$t$, 1),
  ('trazos', 'figuras', $t$Cuadrado$t$, 2),
  ('trazos', 'figuras', $t$Triángulo$t$, 3),
  ('trazos', 'figuras', $t$Rectángulo$t$, 4),
  ('trazos', 'figuras', $t$Rombo$t$, 5),
  ('escribir', 'eVocales', $t$a$t$, 1),
  ('escribir', 'eVocales', $t$e$t$, 2),
  ('escribir', 'eVocales', $t$i$t$, 3),
  ('escribir', 'eVocales', $t$o$t$, 4),
  ('escribir', 'eVocales', $t$u$t$, 5),
  ('escribir', 'eConsonantes', $t$m$t$, 1),
  ('escribir', 'eConsonantes', $t$p$t$, 2),
  ('escribir', 'eConsonantes', $t$l$t$, 3),
  ('escribir', 'eConsonantes', $t$s$t$, 4),
  ('escribir', 'eConsonantes', $t$t$t$, 5),
  ('escribir', 'eConsonantes', $t$d$t$, 6),
  ('escribir', 'eConsonantes', $t$n$t$, 7),
  ('escribir', 'eConsonantes', $t$f$t$, 8),
  ('escribir', 'eConsonantes', $t$b$t$, 9),
  ('escribir', 'eConsonantes', $t$c$t$, 10),
  ('escribir', 'eConsonantes', $t$r$t$, 11),
  ('escribir', 'eConsonantes', $t$g$t$, 12),
  ('escribir', 'eConsonantes', $t$ñ$t$, 13),
  ('escribir', 'eConsonantes', $t$h$t$, 14),
  ('escribir', 'eConsonantes', $t$j$t$, 15),
  ('escribir', 'eConsonantes', $t$v$t$, 16),
  ('escribir', 'eConsonantes', $t$ll$t$, 17),
  ('escribir', 'eConsonantes', $t$ch$t$, 18),
  ('escribir', 'eConsonantes', $t$y$t$, 19),
  ('escribir', 'eConsonantes', $t$z$t$, 20),
  ('escribir', 'eConsonantes', $t$q$t$, 21),
  ('escribir', 'eConsonantes', $t$k$t$, 22),
  ('escribir', 'eSilabas', $t$ma$t$, 1),
  ('escribir', 'eSilabas', $t$pe$t$, 2),
  ('escribir', 'eSilabas', $t$li$t$, 3),
  ('escribir', 'eSilabas', $t$so$t$, 4),
  ('escribir', 'eSilabas', $t$tu$t$, 5),
  ('escribir', 'eSilabas', $t$me$t$, 6),
  ('escribir', 'eSilabas', $t$pa$t$, 7),
  ('escribir', 'eSilabas', $t$lo$t$, 8),
  ('escribir', 'eSilabas', $t$su$t$, 9),
  ('escribir', 'eSilabas', $t$ti$t$, 10),
  ('escribir', 'eSilabas', $t$mo$t$, 11),
  ('escribir', 'eSilabas', $t$pi$t$, 12),
  ('escribir', 'eSilabas', $t$la$t$, 13),
  ('escribir', 'eSilabas', $t$se$t$, 14),
  ('escribir', 'eSilabas', $t$to$t$, 15),
  ('escribir', 'eSilabas', $t$mu$t$, 16),
  ('escribir', 'eSilabas', $t$po$t$, 17),
  ('escribir', 'eSilabas', $t$le$t$, 18),
  ('escribir', 'eSilabas', $t$si$t$, 19),
  ('escribir', 'eSilabas', $t$ta$t$, 20),
  ('escribir', 'ePalabras', $t$mamá$t$, 1),
  ('escribir', 'ePalabras', $t$papá$t$, 2),
  ('escribir', 'ePalabras', $t$pato$t$, 3),
  ('escribir', 'ePalabras', $t$luna$t$, 4),
  ('escribir', 'ePalabras', $t$sopa$t$, 5),
  ('escribir', 'ePalabras', $t$mesa$t$, 6),
  ('escribir', 'ePalabras', $t$pelo$t$, 7),
  ('escribir', 'ePalabras', $t$casa$t$, 8),
  ('escribir', 'ePalabras', $t$dedo$t$, 9),
  ('escribir', 'ePalabras', $t$foca$t$, 10),
  ('escribir', 'ePalabras', $t$lana$t$, 11),
  ('escribir', 'ePalabras', $t$moto$t$, 12),
  ('escribir', 'ePalabras', $t$nido$t$, 13),
  ('escribir', 'ePalabras', $t$pala$t$, 14),
  ('escribir', 'ePalabras', $t$rosa$t$, 15),
  ('escribir', 'ePalabras', $t$sapo$t$, 16),
  ('escribir', 'ePalabras', $t$toro$t$, 17),
  ('escribir', 'ePalabras', $t$vaso$t$, 18),
  ('escribir', 'ePalabras', $t$gato$t$, 19),
  ('escribir', 'ePalabras', $t$bota$t$, 20),
  ('numeros', 'digitos', $t$0$t$, 1),
  ('numeros', 'digitos', $t$1$t$, 2),
  ('numeros', 'digitos', $t$2$t$, 3),
  ('numeros', 'digitos', $t$3$t$, 4),
  ('numeros', 'digitos', $t$4$t$, 5),
  ('numeros', 'digitos', $t$5$t$, 6),
  ('numeros', 'digitos', $t$6$t$, 7),
  ('numeros', 'digitos', $t$7$t$, 8),
  ('numeros', 'digitos', $t$8$t$, 9),
  ('numeros', 'digitos', $t$9$t$, 10)
) as v(b, f, n, o)
where not exists (select 1 from modelos_banco m where m.banco = v.b and m.clinica_id is null);

-- Huecos en el orden de 4.1 y 4.2
update programas_base p set orden = p.orden + 1 from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 4 and d.numero = 1 and p.orden >= 4
  and not exists (select 1 from programas_base where id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52');
update programas_base p set orden = p.orden + 1 from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 4 and d.numero = 2 and p.orden >= 5
  and not exists (select 1 from programas_base where id = 'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40', 'Trazos y Figuras', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno copia con lápiz y papel, a partir de un modelo, los trazos rectos, curvos, los bucles y muelles y las figuras geométricas, empezando por el inicio, en la dirección correcta y sin salirse mucho. Se aprende en la tableta retirando la ayuda paso a paso. Criterio de cada fase: 80 % en una sonda en papel con todos sus trazos.$t$,
  $t$- Tableta con lápiz digital (o el dedo) para la enseñanza.
- Lápiz y hojas para las sondas en papel.
- Reforzadores identificados en la evaluación de preferencias.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre. La tableta puntúa cada trazo.
1. Sondeo en la tableta (al empezar la fase y tras aprender unos modelos): copia del modelo, sin color al trazar, sin ayudas ni refuerzo por la respuesta.
2. Enseñar: lo que no copia bien, de 3 en 3, empezando por el paso 3 (inicio, flecha y final). Criterio: 90 % en 2 bloques seguidos; entonces se sube un paso hasta copiar (paso 4). Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece bajar un paso de ayuda.
3. Sonda en papel: cuando ha aprendido toda la lista de la fase, con lápiz y papel, un ensayo por modelo. Con el 80 %, la fase está superada; lo que falle se vuelve a enseñar copiando en la tableta y se sondea de nuevo en papel.$t$,
  $t$- Pasos de ayuda en la tableta: 1 repasar el trazo, 2 repasar los puntos, 3 inicio, flecha y final, 4 copiar del modelo
- Tras un error, la tableta enseña cómo se hace y se repite
- En los sondeos y en papel, ninguna ayuda.$t$
from dominios_curriculo d where d.nivel = 1 and d.numero = 5
and not exists (select 1 from programas_base where id = 'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52', 'Escribir Copiando', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 4,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno copia con lápiz y papel, a partir de un modelo, vocales, consonantes, sílabas y palabras en su tipo de letra (mayúscula de palo, minúscula escolar o ligada), con la forma y el orden de trazos correctos y dentro de la pauta. Se aprende en la tableta retirando la ayuda paso a paso. Criterio de cada fase: 80 % en una sonda en papel con toda su lista. Es la base motora de «Escribir Vocales y Sílabas» y «Escribir Palabras», donde el dictado se deriva.$t$,
  $t$- Tableta con lápiz digital (o el dedo) para la enseñanza.
- Lápiz y hojas con pauta para las sondas en papel.
- Al empezar, elija el tipo de letra del alumno (el del colegio).
- Reforzadores identificados en la evaluación de preferencias.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre. La tableta puntúa cada trazo.
1. Sondeo en la tableta (al empezar la fase y tras aprender unos modelos): copia del modelo, sin color al trazar, sin ayudas ni refuerzo por la respuesta.
2. Enseñar: lo que no copia bien, de 3 en 3, empezando por el paso 3 (inicio, flecha y final). Criterio: 90 % en 2 bloques seguidos; entonces se sube un paso hasta copiar (paso 4). Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece bajar un paso de ayuda.
3. Sonda en papel: cuando ha aprendido toda la lista de la fase, con lápiz y papel, un ensayo por modelo. Con el 80 %, la fase está superada; lo que falle se vuelve a enseñar copiando en la tableta y se sondea de nuevo en papel.
Diga solo «Copia», sin nombrar la letra: nombrarla es otro programa.$t$,
  $t$- Pasos de ayuda en la tableta: 1 repasar el trazo, 2 repasar los puntos, 3 inicio, flecha y final, 4 copiar del modelo
- Tras un error, la tableta enseña cómo se hace y se repite
- En los sondeos y en papel, ninguna ayuda.$t$
from dominios_curriculo d where d.nivel = 4 and d.numero = 1
and not exists (select 1 from programas_base where id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63', 'Copiar Números', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 5,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno copia con lápiz y papel, a partir de un modelo, los números del 0 al 9, con la forma y el orden de trazos correctos. Se aprende en la tableta retirando la ayuda paso a paso. Criterio: 80 % en una sonda en papel con los diez. Es la base motora de «Escribir Números», donde el dictado se deriva.$t$,
  $t$- Tableta con lápiz digital (o el dedo) para la enseñanza.
- Lápiz y hojas con pauta para la sonda en papel.
- Reforzadores identificados en la evaluación de preferencias.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre. La tableta puntúa cada trazo.
1. Sondeo en la tableta (al empezar la fase y tras aprender unos modelos): copia del modelo, sin color al trazar, sin ayudas ni refuerzo por la respuesta.
2. Enseñar: lo que no copia bien, de 3 en 3, empezando por el paso 3 (inicio, flecha y final). Criterio: 90 % en 2 bloques seguidos; entonces se sube un paso hasta copiar (paso 4). Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece bajar un paso de ayuda.
3. Sonda en papel: cuando ha aprendido toda la lista de la fase, con lápiz y papel, un ensayo por modelo. Con el 80 %, la fase está superada; lo que falle se vuelve a enseñar copiando en la tableta y se sondea de nuevo en papel.
Diga solo «Copia», sin nombrar el número.$t$,
  $t$- Pasos de ayuda en la tableta: 1 repasar el trazo, 2 repasar los puntos, 3 inicio, flecha y final, 4 copiar del modelo
- Tras un error, la tableta enseña cómo se hace y se repite
- En los sondeos y en papel, ninguna ayuda.$t$
from dominios_curriculo d where d.nivel = 4 and d.numero = 2
and not exists (select 1 from programas_base where id = 'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63');

create temp table _antiguos on commit drop as
select p.id, case
  when p.nombre in ('Trazos Rectos', 'Trazos Curvos', 'Bucles y Muelles', 'Trazar Figuras Geométricas') then 'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40'::uuid
  when p.nombre = 'Copiar Números' then 'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63'::uuid
  else 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'::uuid end as nuevo
from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 1 and d.numero = 5 and p.activo
  and p.nombre in ('Trazos Rectos', 'Trazos Curvos', 'Bucles y Muelles', 'Trazar Figuras Geométricas', 'Copiar Letras', 'Copiar Números', 'Copiar Sílabas', 'Copiar Palabras Impresas');

insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, a.nuevo from requisitos_programa r join _antiguos a on a.id = r.requisito_id
where r.programa_base_id not in (select id from _antiguos)
on conflict do nothing;

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct e.item_id, a.nuevo from evaluacion_item_programas e join _antiguos a on a.id = e.programa_base_id
on conflict do nothing;

delete from requisitos_programa where requisito_id in (select id from _antiguos) or programa_base_id in (select id from _antiguos);
update programas_base set activo = false where id in (select id from _antiguos);

-- Requisitos nuevos (solo avisan)
insert into requisitos_programa (programa_base_id, requisito_id)
select x.p, x.r from (values ('a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'::uuid, 'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40'::uuid), ('b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63'::uuid, 'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40'::uuid)) as x(p, r)
union all
select p.id, 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'::uuid from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 4 and d.numero = 1 and p.activo and p.nombre in ('Escribir Vocales y Sílabas', 'Escribir Palabras', 'Escribir Oraciones')
union all
select p.id, 'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63'::uuid from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 4 and d.numero = 2 and p.activo and p.nombre = 'Escribir Números'
on conflict do nothing;

commit;
