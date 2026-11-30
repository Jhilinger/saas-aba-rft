-- Escribir en la tableta, fase 2 (activación): los programas de copia y
-- «Trazar Figuras Geométricas» traen cinco conjuntos, uno por paso de retirada
-- de la ayuda, con actividad «trazo» (y tipo de letra «palo» por defecto en las
-- letras, sílabas y palabras). Sustituyen al «Conjunto 1» de ejemplo.
begin;
delete from conjuntos_estimulos_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Trazar Figuras Geométricas$t$)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Trazar Figuras Geométricas$t$) and c.actividad_tablet is not null);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el modelo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazar Figuras Geométricas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, $t$trazo:circulo$t$), ($t$Cuadrado$t$, 2, $t$trazo:cuadrado$t$), ($t$Triángulo$t$, 3, $t$trazo:triangulo$t$), ($t$Rectángulo$t$, 4, $t$trazo:rectangulo$t$), ($t$Rombo$t$, 5, $t$trazo:rombo$t$)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazar Figuras Geométricas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, $t$trazo:circulo$t$), ($t$Cuadrado$t$, 2, $t$trazo:cuadrado$t$), ($t$Triángulo$t$, 3, $t$trazo:triangulo$t$), ($t$Rectángulo$t$, 4, $t$trazo:rectangulo$t$), ($t$Rombo$t$, 5, $t$trazo:rombo$t$)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazar Figuras Geométricas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, $t$trazo:circulo$t$), ($t$Cuadrado$t$, 2, $t$trazo:cuadrado$t$), ($t$Triángulo$t$, 3, $t$trazo:triangulo$t$), ($t$Rectángulo$t$, 4, $t$trazo:rectangulo$t$), ($t$Rombo$t$, 5, $t$trazo:rombo$t$)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazar Figuras Geométricas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, $t$trazo:circulo$t$), ($t$Cuadrado$t$, 2, $t$trazo:cuadrado$t$), ($t$Triángulo$t$, 3, $t$trazo:triangulo$t$), ($t$Rectángulo$t$, 4, $t$trazo:rectangulo$t$), ($t$Rombo$t$, 5, $t$trazo:rombo$t$)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazar Figuras Geométricas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, $t$trazo:circulo$t$), ($t$Cuadrado$t$, 2, $t$trazo:cuadrado$t$), ($t$Triángulo$t$, 3, $t$trazo:triangulo$t$), ($t$Rectángulo$t$, 4, $t$trazo:rectangulo$t$), ($t$Rombo$t$, 5, $t$trazo:rombo$t$)) as v(nombre, orden, concepto);
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (Skinner y Krakower, 1968; Trap, Milner-Davis, Joseph y Cooper, 1978): el programa trae cinco conjuntos, uno por paso de retirada de la ayuda: repasar el modelo, repasar los puntos, solo inicio-flecha-final, copiar del modelo y de memoria (se ve, se tapa y se destapa al acabar para comparar). Al tomar datos elija «En la tableta»: el alumno escribe con el dedo o con un lápiz para tableta sobre la pauta, ve en color lo que va dentro y en gris lo que se sale, y tras un error la tableta escribe el modelo despacio y el alumno lo repite. En línea base y en las sondas no hay color ni corrección. Dentro de cada paso, reduzca primero el tamaño y después la banda en «Escribir en la tableta» del conjunto, en la ficha del programa.

La app puntúa sola cada figura (recorre casi todo el modelo, casi toda la tinta dentro de la banda, empieza en el inicio y acaba en el final, en la dirección de la flecha); usted ve la nota y puede cambiarla.

Paso al papel: antes de dar un paso por dominado, haga una sonda con papel y lápiz y regístrela como «Sonda de generalización». En la ficha del programa se ven, para cada estímulo, lo primero y lo último que escribió en la tableta.$t$
where clinica_id is null and nombre = $t$Trazar Figuras Geométricas$t$ and instrucciones_terapeuta not like '%En la tableta (Skinner%';
delete from conjuntos_estimulos_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Letras$t$)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Letras$t$) and c.actividad_tablet is not null);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el modelo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Letras$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$A$t$, 1, null), ($t$E$t$, 2, null), ($t$I$t$, 3, null), ($t$O$t$, 4, null), ($t$U$t$, 5, null), ($t$M$t$, 6, null), ($t$P$t$, 7, null), ($t$L$t$, 8, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Letras$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$A$t$, 1, null), ($t$E$t$, 2, null), ($t$I$t$, 3, null), ($t$O$t$, 4, null), ($t$U$t$, 5, null), ($t$M$t$, 6, null), ($t$P$t$, 7, null), ($t$L$t$, 8, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Letras$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$A$t$, 1, null), ($t$E$t$, 2, null), ($t$I$t$, 3, null), ($t$O$t$, 4, null), ($t$U$t$, 5, null), ($t$M$t$, 6, null), ($t$P$t$, 7, null), ($t$L$t$, 8, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Letras$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$A$t$, 1, null), ($t$E$t$, 2, null), ($t$I$t$, 3, null), ($t$O$t$, 4, null), ($t$U$t$, 5, null), ($t$M$t$, 6, null), ($t$P$t$, 7, null), ($t$L$t$, 8, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Letras$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$A$t$, 1, null), ($t$E$t$, 2, null), ($t$I$t$, 3, null), ($t$O$t$, 4, null), ($t$U$t$, 5, null), ($t$M$t$, 6, null), ($t$P$t$, 7, null), ($t$L$t$, 8, null)) as v(nombre, orden, concepto);
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (Skinner y Krakower, 1968; Trap, Milner-Davis, Joseph y Cooper, 1978): el programa trae cinco conjuntos, uno por paso de retirada de la ayuda: repasar el modelo, repasar los puntos, solo inicio-flecha-final, copiar del modelo y de memoria (se ve, se tapa y se destapa al acabar para comparar). Al tomar datos elija «En la tableta»: el alumno escribe con el dedo o con un lápiz para tableta sobre la pauta, ve en color lo que va dentro y en gris lo que se sale, y tras un error la tableta escribe el modelo despacio y el alumno lo repite. En línea base y en las sondas no hay color ni corrección. Dentro de cada paso, reduzca primero el tamaño y después la banda en «Escribir en la tableta» del conjunto, en la ficha del programa.

Tipo de letra: cada conjunto tiene el suyo (mayúscula de palo, minúscula escolar o ligada, modelo Rubio), y se cambia en «Escribir en la tableta». Puede escribir cualquier letra, sílaba o palabra como estímulo: la tableta la dibuja en ese tipo de letra (en palo, en mayúsculas; en escolar, en minúsculas; en ligada, tal como la escriba, salvo una palabra entera en mayúsculas, que pasa a minúsculas). En las letras, la nota automática es solo una sugerencia: decida usted si está bien escrita.

Paso al papel: antes de dar un paso por dominado, haga una sonda con papel y lápiz y regístrela como «Sonda de generalización». En la ficha del programa se ven, para cada estímulo, lo primero y lo último que escribió en la tableta.$t$
where clinica_id is null and nombre = $t$Copiar Letras$t$ and instrucciones_terapeuta not like '%En la tableta (Skinner%';
delete from conjuntos_estimulos_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Números$t$)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Números$t$) and c.actividad_tablet is not null);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el modelo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Números$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$1$t$, 1, null), ($t$2$t$, 2, null), ($t$3$t$, 3, null), ($t$4$t$, 4, null), ($t$5$t$, 5, null), ($t$6$t$, 6, null), ($t$7$t$, 7, null), ($t$8$t$, 8, null), ($t$9$t$, 9, null), ($t$0$t$, 10, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Números$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$1$t$, 1, null), ($t$2$t$, 2, null), ($t$3$t$, 3, null), ($t$4$t$, 4, null), ($t$5$t$, 5, null), ($t$6$t$, 6, null), ($t$7$t$, 7, null), ($t$8$t$, 8, null), ($t$9$t$, 9, null), ($t$0$t$, 10, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Números$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$1$t$, 1, null), ($t$2$t$, 2, null), ($t$3$t$, 3, null), ($t$4$t$, 4, null), ($t$5$t$, 5, null), ($t$6$t$, 6, null), ($t$7$t$, 7, null), ($t$8$t$, 8, null), ($t$9$t$, 9, null), ($t$0$t$, 10, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Números$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$1$t$, 1, null), ($t$2$t$, 2, null), ($t$3$t$, 3, null), ($t$4$t$, 4, null), ($t$5$t$, 5, null), ($t$6$t$, 6, null), ($t$7$t$, 7, null), ($t$8$t$, 8, null), ($t$9$t$, 9, null), ($t$0$t$, 10, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Números$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$1$t$, 1, null), ($t$2$t$, 2, null), ($t$3$t$, 3, null), ($t$4$t$, 4, null), ($t$5$t$, 5, null), ($t$6$t$, 6, null), ($t$7$t$, 7, null), ($t$8$t$, 8, null), ($t$9$t$, 9, null), ($t$0$t$, 10, null)) as v(nombre, orden, concepto);
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (Skinner y Krakower, 1968; Trap, Milner-Davis, Joseph y Cooper, 1978): el programa trae cinco conjuntos, uno por paso de retirada de la ayuda: repasar el modelo, repasar los puntos, solo inicio-flecha-final, copiar del modelo y de memoria (se ve, se tapa y se destapa al acabar para comparar). Al tomar datos elija «En la tableta»: el alumno escribe con el dedo o con un lápiz para tableta sobre la pauta, ve en color lo que va dentro y en gris lo que se sale, y tras un error la tableta escribe el modelo despacio y el alumno lo repite. En línea base y en las sondas no hay color ni corrección. Dentro de cada paso, reduzca primero el tamaño y después la banda en «Escribir en la tableta» del conjunto, en la ficha del programa.

Puede añadir cualquier número como estímulo: la tableta lo dibuja con el orden y la dirección de sus trazos. La nota automática es una sugerencia: decida usted.

Paso al papel: antes de dar un paso por dominado, haga una sonda con papel y lápiz y regístrela como «Sonda de generalización». En la ficha del programa se ven, para cada estímulo, lo primero y lo último que escribió en la tableta.$t$
where clinica_id is null and nombre = $t$Copiar Números$t$ and instrucciones_terapeuta not like '%En la tableta (Skinner%';
delete from conjuntos_estimulos_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Sílabas$t$)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Sílabas$t$) and c.actividad_tablet is not null);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el modelo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Sílabas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MA$t$, 1, null), ($t$PE$t$, 2, null), ($t$SO$t$, 3, null), ($t$LU$t$, 4, null), ($t$TA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Sílabas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MA$t$, 1, null), ($t$PE$t$, 2, null), ($t$SO$t$, 3, null), ($t$LU$t$, 4, null), ($t$TA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Sílabas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MA$t$, 1, null), ($t$PE$t$, 2, null), ($t$SO$t$, 3, null), ($t$LU$t$, 4, null), ($t$TA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Sílabas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MA$t$, 1, null), ($t$PE$t$, 2, null), ($t$SO$t$, 3, null), ($t$LU$t$, 4, null), ($t$TA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Sílabas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MA$t$, 1, null), ($t$PE$t$, 2, null), ($t$SO$t$, 3, null), ($t$LU$t$, 4, null), ($t$TA$t$, 5, null)) as v(nombre, orden, concepto);
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (Skinner y Krakower, 1968; Trap, Milner-Davis, Joseph y Cooper, 1978): el programa trae cinco conjuntos, uno por paso de retirada de la ayuda: repasar el modelo, repasar los puntos, solo inicio-flecha-final, copiar del modelo y de memoria (se ve, se tapa y se destapa al acabar para comparar). Al tomar datos elija «En la tableta»: el alumno escribe con el dedo o con un lápiz para tableta sobre la pauta, ve en color lo que va dentro y en gris lo que se sale, y tras un error la tableta escribe el modelo despacio y el alumno lo repite. En línea base y en las sondas no hay color ni corrección. Dentro de cada paso, reduzca primero el tamaño y después la banda en «Escribir en la tableta» del conjunto, en la ficha del programa.

Tipo de letra: cada conjunto tiene el suyo (mayúscula de palo, minúscula escolar o ligada, modelo Rubio), y se cambia en «Escribir en la tableta». Puede escribir cualquier letra, sílaba o palabra como estímulo: la tableta la dibuja en ese tipo de letra (en palo, en mayúsculas; en escolar, en minúsculas; en ligada, tal como la escriba, salvo una palabra entera en mayúsculas, que pasa a minúsculas). En las letras, la nota automática es solo una sugerencia: decida usted si está bien escrita.

Paso al papel: antes de dar un paso por dominado, haga una sonda con papel y lápiz y regístrela como «Sonda de generalización». En la ficha del programa se ven, para cada estímulo, lo primero y lo último que escribió en la tableta.$t$
where clinica_id is null and nombre = $t$Copiar Sílabas$t$ and instrucciones_terapeuta not like '%En la tableta (Skinner%';
delete from conjuntos_estimulos_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Palabras Impresas$t$)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = (select id from programas_base where clinica_id is null and nombre = $t$Copiar Palabras Impresas$t$) and c.actividad_tablet is not null);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el modelo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Palabras Impresas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MAMÁ$t$, 1, null), ($t$PESO$t$, 2, null), ($t$SOPA$t$, 3, null), ($t$PATO$t$, 4, null), ($t$LUNA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Palabras Impresas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MAMÁ$t$, 1, null), ($t$PESO$t$, 2, null), ($t$SOPA$t$, 3, null), ($t$PATO$t$, 4, null), ($t$LUNA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Palabras Impresas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MAMÁ$t$, 1, null), ($t$PESO$t$, 2, null), ($t$SOPA$t$, 3, null), ($t$PATO$t$, 4, null), ($t$LUNA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Palabras Impresas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MAMÁ$t$, 1, null), ($t$PESO$t$, 2, null), ($t$SOPA$t$, 3, null), ($t$PATO$t$, 4, null), ($t$LUNA$t$, 5, null)) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true, "letra": "palo"}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Copiar Palabras Impresas$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5 and x.actividad_tablet is not null)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$MAMÁ$t$, 1, null), ($t$PESO$t$, 2, null), ($t$SOPA$t$, 3, null), ($t$PATO$t$, 4, null), ($t$LUNA$t$, 5, null)) as v(nombre, orden, concepto);
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (Skinner y Krakower, 1968; Trap, Milner-Davis, Joseph y Cooper, 1978): el programa trae cinco conjuntos, uno por paso de retirada de la ayuda: repasar el modelo, repasar los puntos, solo inicio-flecha-final, copiar del modelo y de memoria (se ve, se tapa y se destapa al acabar para comparar). Al tomar datos elija «En la tableta»: el alumno escribe con el dedo o con un lápiz para tableta sobre la pauta, ve en color lo que va dentro y en gris lo que se sale, y tras un error la tableta escribe el modelo despacio y el alumno lo repite. En línea base y en las sondas no hay color ni corrección. Dentro de cada paso, reduzca primero el tamaño y después la banda en «Escribir en la tableta» del conjunto, en la ficha del programa.

Tipo de letra: cada conjunto tiene el suyo (mayúscula de palo, minúscula escolar o ligada, modelo Rubio), y se cambia en «Escribir en la tableta». Puede escribir cualquier letra, sílaba o palabra como estímulo: la tableta la dibuja en ese tipo de letra (en palo, en mayúsculas; en escolar, en minúsculas; en ligada, tal como la escriba, salvo una palabra entera en mayúsculas, que pasa a minúsculas). En las letras, la nota automática es solo una sugerencia: decida usted si está bien escrita.

Paso al papel: antes de dar un paso por dominado, haga una sonda con papel y lápiz y regístrela como «Sonda de generalización». En la ficha del programa se ven, para cada estímulo, lo primero y lo último que escribió en la tableta.$t$
where clinica_id is null and nombre = $t$Copiar Palabras Impresas$t$ and instrucciones_terapeuta not like '%En la tableta (Skinner%';
update programas_base set materiales = materiales || E'\n- Tableta, con el dedo o con un lápiz para tableta de punta redonda (opcional)'
where clinica_id is null and nombre in ('Trazar Figuras Geométricas', 'Copiar Letras', 'Copiar Números', 'Copiar Sílabas', 'Copiar Palabras Impresas') and materiales not like '%Tableta%';
commit;
