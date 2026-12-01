-- Piloto «Marco de Coordinación»: un solo programa con el paso 0 (abstraer la
-- clave: igualar objetos, imágenes e imágenes nuevas) y los grupos relacionales,
-- que no se abren hasta dominar la abstracción. De momento un grupo relacional
-- provisional (lineal A–B, B–C) para probar el paso 0; los grupos definitivos,
-- con las fichas de los conocidos y las estructuras, van después.
begin;
create temporary table _prog on commit drop as
with n as (
insert into programas_base (nombre, tipo, tipo_relacion, nivel_rft, area, dominio_id, orden, creado_por, visibilidad, formato_recogida,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_respuesta, respuesta_por_fase, opciones_clase, direccion_objetivo, secuencia_rft, consignas,
  objetivo, materiales, ayudas_posibles, instrucciones_terapeuta)
values ('Marco de Coordinación (piloto)', 'rft', 'coordinacion', 'combinatorio', '2.1 · Abstracción de Claves Relacionales de Coordinación',
  '5005bcc7-f0fb-47e4-a728-67437197dd37', 0, '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto',
  10, 3, 90, 'seleccion', '{}'::jsonb, false, 'aumentar',
  $j$[
   {"fase":"entrenamiento","origen":"A","destino":"B","nombre":"el desconocido con el conocido"},
   {"fase":"test_mutuo","origen":"B","destino":"A","nombre":"al revés"},
   {"fase":"entrenamiento","origen":"B","destino":"C","nombre":"otro desconocido"},
   {"fase":"test_combinatorio","origen":"A","destino":"C","nombre":"el conocido y el segundo desconocido"},
   {"fase":"test_combinatorio","origen":"C","destino":"A","nombre":"el segundo desconocido y el conocido"}
  ]$j$::jsonb,
  $j${"pasos":{"entrenamiento:A→A":"Toca el igual","entrenamiento:A→B":"Toca el que va con este","test_mutuo:B→A":"Toca el que va con este","entrenamiento:B→C":"Toca el que va con este","test_combinatorio:A→C":"Toca el que va con este","test_combinatorio:C→A":"Toca el que va con este"},"alternativas":{"A→A":"¿Cuál es igual?"}}$j$::jsonb,
  $t$Primero abstrae la clave de coordinación («Toca el igual» con objetos e imágenes, también nuevos); después relaciona estímulos desconocidos con uno conocido, deriva las relaciones al revés y combinando, y transforma funciones, en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.$t$,
  $t$- Paso 0: tres objetos iguales por pares (cuchara, vaso, pelota) y la tableta.
- Grupos: la tableta (imágenes del banco y figuras sin significado).$t$,
  $t$- Gestual: señalar la comparación correcta
- Visual: resaltar la comparación correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otra muestra$t$,
  $t$PILOTO del programa por marco: un solo programa con todo el recorrido de la coordinación.

Paso 0 - Abstraer la clave: grupos «Abstracción 1: igualar objetos» (con material), «Abstracción 2: igualar imágenes» (en la tableta) y «Abstracción 3: imágenes nuevas» (generalización). «Toca el igual». Los demás grupos están cerrados hasta dominar los tres: sin la clave abstraída no se puede aplicar a estímulos arbitrarios.

Grupos: cada grupo relaciona un estímulo conocido con desconocidos. Siga la hoja de ruta del grupo: la app dice qué toca y abre cada test cuando está dominado el entrenamiento anterior.

(El grupo 1 es provisional, para probar el paso 0.)$t$)
returning id)
select id from n;

-- Paso 0
create temporary table _abs(grupo text, orden int, nombre text, concepto text) on commit drop;
insert into _abs values
 ('Abstracción 1: igualar objetos',1,'Cuchara',null),('Abstracción 1: igualar objetos',2,'Vaso',null),('Abstracción 1: igualar objetos',3,'Pelota',null),
 ('Abstracción 2: igualar imágenes',4,'Imagen de coche','vehiculos/coche'),('Abstracción 2: igualar imágenes',5,'Imagen de pelota','objetos/pelota'),('Abstracción 2: igualar imágenes',6,'Imagen de manzana','alimentos/manzana'),
 ('Abstracción 3: imágenes nuevas',7,'Imagen de tostadora','electrodomesticos/tostadora'),('Abstracción 3: imágenes nuevas',8,'Imagen de globo','objetos/globo'),('Abstracción 3: imágenes nuevas',9,'Imagen de caballo','animales-de-granja/caballo');
with c as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, orden, opciones_por_fase)
  select (select id from _prog), grupo, 'Clase ' || orden, orden, '{}'::jsonb from _abs returning id, orden)
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, concepto_imagen)
select c.id, 'A' || a.orden, a.nombre, 'A', a.concepto from c join _abs a on a.orden = c.orden;

-- Grupo 1 provisional (lineal): A conocido; B y C figuras con el color rotado (el de la muestra nunca es el de la correcta)
create temporary table _rel(orden int, a_nombre text, a_img text, b_c int, c_c int) on commit drop;
insert into _rel values (10,'Manzana','alimentos/manzana',0,4),(11,'Perro','animales-de-granja/perro',4,7),(12,'Pelota','objetos/pelota',7,0);
with c as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, orden, opciones_por_fase)
  select (select id from _prog), 'Grupo 1', 'Clase ' || (orden - 9), orden, '{}'::jsonb from _rel returning id, orden)
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, concepto_imagen, pantalla)
select c.id, 'A' || (r.orden - 9), r.a_nombre, 'A', r.a_img, null from c join _rel r on r.orden = c.orden
union all
select c.id, 'B' || (r.orden - 9), 'Figura ' || (r.orden - 9) || 'B', 'B', null, jsonb_build_object('fig','abstracta','s','rft-coord-1-' || (r.orden - 9) || 'b','v', (r.orden - 10) % 3,'c', r.b_c) from c join _rel r on r.orden = c.orden
union all
select c.id, 'C' || (r.orden - 9), 'Figura ' || (r.orden - 9) || 'C', 'C', null, jsonb_build_object('fig','abstracta','s','rft-coord-1-' || (r.orden - 9) || 'c','v', (r.orden - 9) % 3,'c', r.c_c) from c join _rel r on r.orden = c.orden;
commit;
