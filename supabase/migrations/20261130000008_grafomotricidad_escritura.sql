-- Nuevo dominio 1.5 «Grafomotricidad y escritura»: escribir en la tableta.
-- Columna para guardar lo escrito en cada ensayo; tres programas nuevos de
-- trazos con cinco pasos de retirada de la ayuda (conjuntos con actividad
-- «trazo»); los programas de copia pasan del 1.3 al 1.5 y se retira «Imitar
-- Trazos Básicos».
begin;
alter table ensayos_aba_detalle add column if not exists trazo jsonb;

insert into dominios_curriculo (nivel, numero, nombre)
select 1, 5, 'Grafomotricidad y Escritura'
where not exists (select 1 from dominios_curriculo where nivel = 1 and numero = 5);

update dominios_curriculo set nombre = 'Repertorios de Correspondencia (Imitación)' where nivel = 1 and numero = 3;

create temporary table _d on commit drop as
select (select id from dominios_curriculo where nivel = 1 and numero = 3) d13, (select id from dominios_curriculo where nivel = 1 and numero = 5) d15;

-- Retirar «Imitar Trazos Básicos» (lo sustituyen los programas de trazos)
delete from requisitos_programa where requisito_id in (select id from programas_base where clinica_id is null and nombre = 'Imitar Trazos Básicos');
update programas_base set activo = false, orden = null where clinica_id is null and nombre = 'Imitar Trazos Básicos';

-- Los de copia, al 1.5 (detrás de los tres de trazos)
create temporary table _mover(nombre text, orden int) on commit drop;
insert into _mover values ('Trazar Figuras Geométricas', 4), ('Colorear Igual que el Modelo', 5), ('Copiar Letras', 6), ('Copiar Números', 7), ('Copiar Sílabas', 8), ('Copiar Palabras Impresas', 9);
update programas_base p set dominio_id = (select d15 from _d), orden = m.orden, area = '1.5 · Grafomotricidad y Escritura'
from _mover m where p.clinica_id is null and p.activo and p.nombre = m.nombre and p.dominio_id = (select d13 from _d);
update programas_base set area = '1.3 · Repertorios de Correspondencia (Imitación)' where clinica_id is null and dominio_id = (select d13 from _d);
-- Las referencias en las instrucciones
update programas_base p set instrucciones_terapeuta = replace(p.instrucciones_terapeuta, '"' || m.nombre || '" del dominio 1.3', '"' || m.nombre || '" del dominio 1.5')
from _mover m where p.clinica_id is null and p.instrucciones_terapeuta like '%"' || m.nombre || '" del dominio 1.3%';


insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select d15 from _d), $t$Trazos Rectos$t$, 1, '1.5 · Grafomotricidad y Escritura', 'aba_clasico', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno hace los trazos rectos: horizontal, vertical, oblicuas en los dos sentidos, cruz, aspa y zigzag, empezando por el punto de inicio, en la dirección correcta y sin salirse de la pauta, desde repasarlos hasta hacerlos de memoria, en la tableta y con papel y lápiz, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$- Tableta, con el dedo o con un lápiz para tableta de punta redonda
- Papel con pauta de dos renglones y lápiz grueso o cera, para las sondas en papel y para trabajar con material$t$, $t$- Gestual: señalar el punto verde de inicio y, con el dedo en el aire, la dirección del trazo
- Visual: volver a mostrar la pauta del paso anterior (trazo o puntos) en ese ensayo
- Modelado: el terapeuta hace el trazo delante del alumno, despacio, y le deja hacerlo después
- Física parcial: guiar el codo o la muñeca del alumno
- Física total: guiar la mano del alumno (mano sobre mano)$t$, $t$Requisito previo: el alumno sujeta el lápiz o usa el dedo índice para señalar, y se mantiene sentado ante la mesa unos minutos.

Pasos (cada conjunto del programa es un paso de retirada de la ayuda; los estímulos son los trazos rectos: horizontal, vertical, oblicuas en los dos sentidos, cruz, aspa y zigzag):
1. Repasar el trazo: el trazo continuo, grueso y grande, con su banda.
2. Repasar los puntos: el mismo trazo en punteado.
3. Inicio, flecha y final: solo el punto verde de inicio, la flecha de la dirección y el punto naranja del final.
4. Copiar del modelo: el modelo pequeño arriba y la pauta vacía; el alumno lo hace en la pauta.
5. De memoria: el modelo se ve unos segundos, se tapa y el alumno lo hace; al terminar se destapa para comparar.

Empiece por el primer paso que el alumno no haga ya en la línea base. Dentro de cada paso, cuando acierte casi siempre, reduzca primero el tamaño (grande → mediano → normal) y después la banda (ancha → media → estrecha) en «Escribir en la tableta» del conjunto, en la ficha del programa: es moldeamiento.

Cada ensayo: la tableta da la consigna («Repasa», «Traza», «Copia» o «Míralo… Ahora tú»), el alumno traza y toca «Terminado». La app puntúa sola: es correcto si recorre al menos el 90 % del trazo, deja al menos el 85 % de la tinta dentro de la banda, empieza en el punto de inicio y va en la dirección de la flecha. Usted ve la nota abajo y puede cambiarla antes de tocar «Siguiente».

Color al trazar (Skinner y Krakower, 1968): mientras traza, lo que va dentro de la banda se ve en color y lo que se sale, en gris. Se puede quitar en el conjunto.

Corrección del error (Trap, Milner-Davis, Joseph y Cooper, 1978): tras un error, la tableta dibuja el trazo despacio y el alumno lo repite en ese momento. El ensayo cuenta como error; la repetición se anota en las notas del bloque. En línea base y en las sondas no hay color ni corrección.

Paso al papel: lo que se aprende en la pantalla no siempre aparece en el papel. Antes de dar un paso por dominado, haga una sonda con papel y lápiz (pauta de dos renglones, mismo tamaño) y regístrela como «Sonda de generalización».

Muchos ejemplos: en Trap y otros (1978) la mejora no se extendió de forma constante a las letras que no se habían entrenado ni practicado. Trabaje todos los trazos del programa y no dé el programa por aprendido con uno solo.

Lápiz: si el alumno apoya la mano en la pantalla, marque «Solo con lápiz» al empezar el bloque.

Con material: los mismos pasos en papel (trazo continuo, punteado, puntos de inicio y final, modelo al lado, de memoria), registrando «Con material» y puntuando usted.

Muestras: en la ficha del programa se ven, para cada trazo, lo primero y lo último que escribió el alumno en la tableta.

Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.$t$
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Trazos Rectos$t$);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el trazo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Rectos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Línea horizontal$t$, 1, 'trazo:horizontal'), ($t$Línea vertical$t$, 2, 'trazo:vertical'), ($t$Línea oblicua hacia la derecha$t$, 3, 'trazo:oblicua-derecha'), ($t$Línea oblicua hacia la izquierda$t$, 4, 'trazo:oblicua-izquierda'), ($t$Cruz$t$, 5, 'trazo:cruz'), ($t$Aspa$t$, 6, 'trazo:aspa'), ($t$Zigzag$t$, 7, 'trazo:zigzag')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Rectos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Línea horizontal$t$, 1, 'trazo:horizontal'), ($t$Línea vertical$t$, 2, 'trazo:vertical'), ($t$Línea oblicua hacia la derecha$t$, 3, 'trazo:oblicua-derecha'), ($t$Línea oblicua hacia la izquierda$t$, 4, 'trazo:oblicua-izquierda'), ($t$Cruz$t$, 5, 'trazo:cruz'), ($t$Aspa$t$, 6, 'trazo:aspa'), ($t$Zigzag$t$, 7, 'trazo:zigzag')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Rectos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Línea horizontal$t$, 1, 'trazo:horizontal'), ($t$Línea vertical$t$, 2, 'trazo:vertical'), ($t$Línea oblicua hacia la derecha$t$, 3, 'trazo:oblicua-derecha'), ($t$Línea oblicua hacia la izquierda$t$, 4, 'trazo:oblicua-izquierda'), ($t$Cruz$t$, 5, 'trazo:cruz'), ($t$Aspa$t$, 6, 'trazo:aspa'), ($t$Zigzag$t$, 7, 'trazo:zigzag')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Rectos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Línea horizontal$t$, 1, 'trazo:horizontal'), ($t$Línea vertical$t$, 2, 'trazo:vertical'), ($t$Línea oblicua hacia la derecha$t$, 3, 'trazo:oblicua-derecha'), ($t$Línea oblicua hacia la izquierda$t$, 4, 'trazo:oblicua-izquierda'), ($t$Cruz$t$, 5, 'trazo:cruz'), ($t$Aspa$t$, 6, 'trazo:aspa'), ($t$Zigzag$t$, 7, 'trazo:zigzag')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Rectos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Línea horizontal$t$, 1, 'trazo:horizontal'), ($t$Línea vertical$t$, 2, 'trazo:vertical'), ($t$Línea oblicua hacia la derecha$t$, 3, 'trazo:oblicua-derecha'), ($t$Línea oblicua hacia la izquierda$t$, 4, 'trazo:oblicua-izquierda'), ($t$Cruz$t$, 5, 'trazo:cruz'), ($t$Aspa$t$, 6, 'trazo:aspa'), ($t$Zigzag$t$, 7, 'trazo:zigzag')) as v(nombre, orden, concepto);

insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select d15 from _d), $t$Trazos Curvos$t$, 2, '1.5 · Grafomotricidad y Escritura', 'aba_clasico', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno hace los trazos curvos: círculo, curvas abiertas como la c y la u, arco y ondas, empezando por el punto de inicio, en la dirección correcta y sin salirse de la pauta, desde repasarlos hasta hacerlos de memoria, en la tableta y con papel y lápiz, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$- Tableta, con el dedo o con un lápiz para tableta de punta redonda
- Papel con pauta de dos renglones y lápiz grueso o cera, para las sondas en papel y para trabajar con material$t$, $t$- Gestual: señalar el punto verde de inicio y, con el dedo en el aire, la dirección del trazo
- Visual: volver a mostrar la pauta del paso anterior (trazo o puntos) en ese ensayo
- Modelado: el terapeuta hace el trazo delante del alumno, despacio, y le deja hacerlo después
- Física parcial: guiar el codo o la muñeca del alumno
- Física total: guiar la mano del alumno (mano sobre mano)$t$, $t$Requisito previo: el alumno sujeta el lápiz o usa el dedo índice para señalar, y se mantiene sentado ante la mesa unos minutos.

Pasos (cada conjunto del programa es un paso de retirada de la ayuda; los estímulos son los trazos curvos: círculo, curvas abiertas como la c y la u, arco y ondas):
1. Repasar el trazo: el trazo continuo, grueso y grande, con su banda.
2. Repasar los puntos: el mismo trazo en punteado.
3. Inicio, flecha y final: solo el punto verde de inicio, la flecha de la dirección y el punto naranja del final.
4. Copiar del modelo: el modelo pequeño arriba y la pauta vacía; el alumno lo hace en la pauta.
5. De memoria: el modelo se ve unos segundos, se tapa y el alumno lo hace; al terminar se destapa para comparar.

Empiece por el primer paso que el alumno no haga ya en la línea base. Dentro de cada paso, cuando acierte casi siempre, reduzca primero el tamaño (grande → mediano → normal) y después la banda (ancha → media → estrecha) en «Escribir en la tableta» del conjunto, en la ficha del programa: es moldeamiento.

Cada ensayo: la tableta da la consigna («Repasa», «Traza», «Copia» o «Míralo… Ahora tú»), el alumno traza y toca «Terminado». La app puntúa sola: es correcto si recorre al menos el 90 % del trazo, deja al menos el 85 % de la tinta dentro de la banda, empieza en el punto de inicio y va en la dirección de la flecha. Usted ve la nota abajo y puede cambiarla antes de tocar «Siguiente».

Color al trazar (Skinner y Krakower, 1968): mientras traza, lo que va dentro de la banda se ve en color y lo que se sale, en gris. Se puede quitar en el conjunto.

Corrección del error (Trap, Milner-Davis, Joseph y Cooper, 1978): tras un error, la tableta dibuja el trazo despacio y el alumno lo repite en ese momento. El ensayo cuenta como error; la repetición se anota en las notas del bloque. En línea base y en las sondas no hay color ni corrección.

Paso al papel: lo que se aprende en la pantalla no siempre aparece en el papel. Antes de dar un paso por dominado, haga una sonda con papel y lápiz (pauta de dos renglones, mismo tamaño) y regístrela como «Sonda de generalización».

Muchos ejemplos: en Trap y otros (1978) la mejora no se extendió de forma constante a las letras que no se habían entrenado ni practicado. Trabaje todos los trazos del programa y no dé el programa por aprendido con uno solo.

Lápiz: si el alumno apoya la mano en la pantalla, marque «Solo con lápiz» al empezar el bloque.

Con material: los mismos pasos en papel (trazo continuo, punteado, puntos de inicio y final, modelo al lado, de memoria), registrando «Con material» y puntuando usted.

Muestras: en la ficha del programa se ven, para cada trazo, lo primero y lo último que escribió el alumno en la tableta.

Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.$t$
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Trazos Curvos$t$);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el trazo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Curvos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, 'trazo:circulo'), ($t$Curva abierta (como la c)$t$, 2, 'trazo:curva-c'), ($t$Curva abierta (como la u)$t$, 3, 'trazo:curva-u'), ($t$Arco$t$, 4, 'trazo:arco'), ($t$Ondas$t$, 5, 'trazo:ondas')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Curvos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, 'trazo:circulo'), ($t$Curva abierta (como la c)$t$, 2, 'trazo:curva-c'), ($t$Curva abierta (como la u)$t$, 3, 'trazo:curva-u'), ($t$Arco$t$, 4, 'trazo:arco'), ($t$Ondas$t$, 5, 'trazo:ondas')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Curvos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, 'trazo:circulo'), ($t$Curva abierta (como la c)$t$, 2, 'trazo:curva-c'), ($t$Curva abierta (como la u)$t$, 3, 'trazo:curva-u'), ($t$Arco$t$, 4, 'trazo:arco'), ($t$Ondas$t$, 5, 'trazo:ondas')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Curvos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, 'trazo:circulo'), ($t$Curva abierta (como la c)$t$, 2, 'trazo:curva-c'), ($t$Curva abierta (como la u)$t$, 3, 'trazo:curva-u'), ($t$Arco$t$, 4, 'trazo:arco'), ($t$Ondas$t$, 5, 'trazo:ondas')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Trazos Curvos$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Círculo$t$, 1, 'trazo:circulo'), ($t$Curva abierta (como la c)$t$, 2, 'trazo:curva-c'), ($t$Curva abierta (como la u)$t$, 3, 'trazo:curva-u'), ($t$Arco$t$, 4, 'trazo:arco'), ($t$Ondas$t$, 5, 'trazo:ondas')) as v(nombre, orden, concepto);

insert into programas_base (clinica_id, creado_por, dominio_id, nombre, orden, area, tipo, formato_recogida, tipo_respuesta, direccion_objetivo, visibilidad, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, ayudas_posibles, instrucciones_terapeuta)
select null, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', (select d15 from _d), $t$Bucles y Muelles$t$, 3, '1.5 · Grafomotricidad y Escritura', 'aba_clasico', 'ensayo_discreto', 'seleccion', 'aumentar', 'clinica', 10, 3, 90, $t$El alumno hace los trazos de bucles: muelles hacia la derecha y hacia la izquierda, bucles hacia arriba y hacia abajo, y espiral, empezando por el punto de inicio, en la dirección correcta y sin salirse de la pauta, desde repasarlos hasta hacerlos de memoria, en la tableta y con papel y lápiz, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$, $t$- Tableta, con el dedo o con un lápiz para tableta de punta redonda
- Papel con pauta de dos renglones y lápiz grueso o cera, para las sondas en papel y para trabajar con material$t$, $t$- Gestual: señalar el punto verde de inicio y, con el dedo en el aire, la dirección del trazo
- Visual: volver a mostrar la pauta del paso anterior (trazo o puntos) en ese ensayo
- Modelado: el terapeuta hace el trazo delante del alumno, despacio, y le deja hacerlo después
- Física parcial: guiar el codo o la muñeca del alumno
- Física total: guiar la mano del alumno (mano sobre mano)$t$, $t$Requisito previo: el alumno sujeta el lápiz o usa el dedo índice para señalar, y se mantiene sentado ante la mesa unos minutos.

Pasos (cada conjunto del programa es un paso de retirada de la ayuda; los estímulos son los trazos de bucles: muelles hacia la derecha y hacia la izquierda, bucles hacia arriba y hacia abajo, y espiral):
1. Repasar el trazo: el trazo continuo, grueso y grande, con su banda.
2. Repasar los puntos: el mismo trazo en punteado.
3. Inicio, flecha y final: solo el punto verde de inicio, la flecha de la dirección y el punto naranja del final.
4. Copiar del modelo: el modelo pequeño arriba y la pauta vacía; el alumno lo hace en la pauta.
5. De memoria: el modelo se ve unos segundos, se tapa y el alumno lo hace; al terminar se destapa para comparar.

Empiece por el primer paso que el alumno no haga ya en la línea base. Dentro de cada paso, cuando acierte casi siempre, reduzca primero el tamaño (grande → mediano → normal) y después la banda (ancha → media → estrecha) en «Escribir en la tableta» del conjunto, en la ficha del programa: es moldeamiento.

Cada ensayo: la tableta da la consigna («Repasa», «Traza», «Copia» o «Míralo… Ahora tú»), el alumno traza y toca «Terminado». La app puntúa sola: es correcto si recorre al menos el 90 % del trazo, deja al menos el 85 % de la tinta dentro de la banda, empieza en el punto de inicio y va en la dirección de la flecha. Usted ve la nota abajo y puede cambiarla antes de tocar «Siguiente».

Color al trazar (Skinner y Krakower, 1968): mientras traza, lo que va dentro de la banda se ve en color y lo que se sale, en gris. Se puede quitar en el conjunto.

Corrección del error (Trap, Milner-Davis, Joseph y Cooper, 1978): tras un error, la tableta dibuja el trazo despacio y el alumno lo repite en ese momento. El ensayo cuenta como error; la repetición se anota en las notas del bloque. En línea base y en las sondas no hay color ni corrección.

Paso al papel: lo que se aprende en la pantalla no siempre aparece en el papel. Antes de dar un paso por dominado, haga una sonda con papel y lápiz (pauta de dos renglones, mismo tamaño) y regístrela como «Sonda de generalización».

Muchos ejemplos: en Trap y otros (1978) la mejora no se extendió de forma constante a las letras que no se habían entrenado ni practicado. Trabaje todos los trazos del programa y no dé el programa por aprendido con uno solo.

Lápiz: si el alumno apoya la mano en la pantalla, marque «Solo con lápiz» al empezar el bloque.

Con material: los mismos pasos en papel (trazo continuo, punteado, puntos de inicio y final, modelo al lado, de memoria), registrando «Con material» y puntuando usted.

Muestras: en la ficha del programa se ven, para cada trazo, lo primero y lo último que escribió el alumno en la tableta.

Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.$t$
where not exists (select 1 from programas_base where clinica_id is null and nombre = $t$Bucles y Muelles$t$);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 1: repasar el trazo$t$, 1, '{"tipo": "trazo", "paso": 1, "tamano": "grande", "banda": "ancha", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Bucles y Muelles$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 1)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Muelle hacia la derecha$t$, 1, 'trazo:muelle-derecha'), ($t$Muelle hacia la izquierda$t$, 2, 'trazo:muelle-izquierda'), ($t$Bucles hacia arriba$t$, 3, 'trazo:bucles-arriba'), ($t$Bucles hacia abajo$t$, 4, 'trazo:bucles-abajo'), ($t$Espiral$t$, 5, 'trazo:espiral')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 2: repasar los puntos$t$, 2, '{"tipo": "trazo", "paso": 2, "tamano": "grande", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Bucles y Muelles$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 2)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Muelle hacia la derecha$t$, 1, 'trazo:muelle-derecha'), ($t$Muelle hacia la izquierda$t$, 2, 'trazo:muelle-izquierda'), ($t$Bucles hacia arriba$t$, 3, 'trazo:bucles-arriba'), ($t$Bucles hacia abajo$t$, 4, 'trazo:bucles-abajo'), ($t$Espiral$t$, 5, 'trazo:espiral')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 3: inicio, flecha y final$t$, 3, '{"tipo": "trazo", "paso": 3, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Bucles y Muelles$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 3)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Muelle hacia la derecha$t$, 1, 'trazo:muelle-derecha'), ($t$Muelle hacia la izquierda$t$, 2, 'trazo:muelle-izquierda'), ($t$Bucles hacia arriba$t$, 3, 'trazo:bucles-arriba'), ($t$Bucles hacia abajo$t$, 4, 'trazo:bucles-abajo'), ($t$Espiral$t$, 5, 'trazo:espiral')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 4: copiar del modelo$t$, 4, '{"tipo": "trazo", "paso": 4, "tamano": "mediano", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Bucles y Muelles$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 4)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Muelle hacia la derecha$t$, 1, 'trazo:muelle-derecha'), ($t$Muelle hacia la izquierda$t$, 2, 'trazo:muelle-izquierda'), ($t$Bucles hacia arriba$t$, 3, 'trazo:bucles-arriba'), ($t$Bucles hacia abajo$t$, 4, 'trazo:bucles-abajo'), ($t$Espiral$t$, 5, 'trazo:espiral')) as v(nombre, orden, concepto);
with c as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden, actividad_tablet)
  select p.id, $t$Paso 5: de memoria$t$, 5, '{"tipo": "trazo", "paso": 5, "tamano": "normal", "banda": "media", "feedback": true}'::jsonb from programas_base p
  where p.clinica_id is null and p.nombre = $t$Bucles y Muelles$t$ and not exists (select 1 from conjuntos_estimulos_base x where x.programa_base_id = p.id and x.orden = 5)
  returning id
)
insert into estimulos_base (conjunto_id, nombre, orden, concepto_imagen)
select c.id, v.nombre, v.orden, v.concepto from c, (values ($t$Muelle hacia la derecha$t$, 1, 'trazo:muelle-derecha'), ($t$Muelle hacia la izquierda$t$, 2, 'trazo:muelle-izquierda'), ($t$Bucles hacia arriba$t$, 3, 'trazo:bucles-arriba'), ($t$Bucles hacia abajo$t$, 4, 'trazo:bucles-abajo'), ($t$Espiral$t$, 5, 'trazo:espiral')) as v(nombre, orden, concepto);
commit;
