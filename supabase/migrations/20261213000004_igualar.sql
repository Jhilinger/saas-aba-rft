-- «Igualar» (1.3.0): igualar con material con el mismo modelo de fases que la imitación (decidido
-- con el usuario el 2026-12-13). Fases: objetos idénticos, imágenes idénticas, objeto con su imagen,
-- distinto ejemplar, por color, forma y tamaño, clasificar en dos y tres grupos y generalización.
-- Las sensoriales (sonidos, texturas, olores, sabores e intermodal) son fases opcionales que se
-- abren al superar la 1. Tras un error, sin «No» y reduciendo el campo de comparaciones (Luciano et
-- al., 2007, exp. 2). Sustituye a 1.3.1–1.3.7; las copias en los PEI no se tocan.
begin;

insert into modelos_banco (banco, fase, nombre, orden)
select 'igualar', f, n, o from (values
  ('idObjetos', $t$Cuchara$t$, 1),
  ('idObjetos', $t$Vaso$t$, 2),
  ('idObjetos', $t$Pelota$t$, 3),
  ('idObjetos', $t$Coche$t$, 4),
  ('idObjetos', $t$Cubo$t$, 5),
  ('idObjetos', $t$Peine$t$, 6),
  ('idObjetos', $t$Plato$t$, 7),
  ('idObjetos', $t$Calcetín$t$, 8),
  ('idObjetos', $t$Tenedor$t$, 9),
  ('idObjetos', $t$Llave$t$, 10),
  ('idObjetos', $t$Lápiz$t$, 11),
  ('idObjetos', $t$Taza$t$, 12),
  ('idObjetos', $t$Cepillo de dientes$t$, 13),
  ('idObjetos', $t$Pinza$t$, 14),
  ('idObjetos', $t$Tapón$t$, 15),
  ('idObjetos', $t$Muñeco$t$, 16),
  ('idObjetos', $t$Zapato$t$, 17),
  ('idObjetos', $t$Esponja$t$, 18),
  ('idObjetos', $t$Libro$t$, 19),
  ('idObjetos', $t$Botella$t$, 20),
  ('idImagenes', $t$Perro$t$, 1),
  ('idImagenes', $t$Gato$t$, 2),
  ('idImagenes', $t$Casa$t$, 3),
  ('idImagenes', $t$Árbol$t$, 4),
  ('idImagenes', $t$Sol$t$, 5),
  ('idImagenes', $t$Coche$t$, 6),
  ('idImagenes', $t$Manzana$t$, 7),
  ('idImagenes', $t$Plátano$t$, 8),
  ('idImagenes', $t$Pelota$t$, 9),
  ('idImagenes', $t$Zapato$t$, 10),
  ('idImagenes', $t$Flor$t$, 11),
  ('idImagenes', $t$Pez$t$, 12),
  ('idImagenes', $t$Pájaro$t$, 13),
  ('idImagenes', $t$Tren$t$, 14),
  ('idImagenes', $t$Avión$t$, 15),
  ('idImagenes', $t$Barco$t$, 16),
  ('idImagenes', $t$Silla$t$, 17),
  ('idImagenes', $t$Mesa$t$, 18),
  ('idImagenes', $t$Cama$t$, 19),
  ('idImagenes', $t$Reloj$t$, 20),
  ('objImagen', $t$Cuchara$t$, 1),
  ('objImagen', $t$Vaso$t$, 2),
  ('objImagen', $t$Pelota$t$, 3),
  ('objImagen', $t$Coche$t$, 4),
  ('objImagen', $t$Cubo$t$, 5),
  ('objImagen', $t$Peine$t$, 6),
  ('objImagen', $t$Plato$t$, 7),
  ('objImagen', $t$Calcetín$t$, 8),
  ('objImagen', $t$Tenedor$t$, 9),
  ('objImagen', $t$Llave$t$, 10),
  ('objImagen', $t$Lápiz$t$, 11),
  ('objImagen', $t$Taza$t$, 12),
  ('objImagen', $t$Cepillo de dientes$t$, 13),
  ('objImagen', $t$Pinza$t$, 14),
  ('objImagen', $t$Tapón$t$, 15),
  ('objImagen', $t$Muñeco$t$, 16),
  ('objImagen', $t$Zapato$t$, 17),
  ('objImagen', $t$Esponja$t$, 18),
  ('objImagen', $t$Libro$t$, 19),
  ('objImagen', $t$Botella$t$, 20),
  ('ejemplares', $t$Tazas$t$, 1),
  ('ejemplares', $t$Coches$t$, 2),
  ('ejemplares', $t$Pelotas$t$, 3),
  ('ejemplares', $t$Cucharas$t$, 4),
  ('ejemplares', $t$Zapatos$t$, 5),
  ('ejemplares', $t$Calcetines$t$, 6),
  ('ejemplares', $t$Peines$t$, 7),
  ('ejemplares', $t$Lápices$t$, 8),
  ('ejemplares', $t$Llaves$t$, 9),
  ('ejemplares', $t$Vasos$t$, 10),
  ('ejemplares', $t$Muñecos$t$, 11),
  ('ejemplares', $t$Libros$t$, 12),
  ('ejemplares', $t$Gorros$t$, 13),
  ('ejemplares', $t$Platos$t$, 14),
  ('ejemplares', $t$Cepillos$t$, 15),
  ('ejemplares', $t$Botellas$t$, 16),
  ('ejemplares', $t$Cajas$t$, 17),
  ('ejemplares', $t$Sillas de juguete$t$, 18),
  ('ejemplares', $t$Pinzas$t$, 19),
  ('ejemplares', $t$Gafas$t$, 20),
  ('color', $t$Rojo$t$, 1),
  ('color', $t$Azul$t$, 2),
  ('color', $t$Amarillo$t$, 3),
  ('color', $t$Verde$t$, 4),
  ('color', $t$Blanco$t$, 5),
  ('color', $t$Negro$t$, 6),
  ('color', $t$Naranja$t$, 7),
  ('color', $t$Rosa$t$, 8),
  ('color', $t$Morado$t$, 9),
  ('color', $t$Marrón$t$, 10),
  ('forma', $t$Círculo$t$, 1),
  ('forma', $t$Cuadrado$t$, 2),
  ('forma', $t$Triángulo$t$, 3),
  ('forma', $t$Rectángulo$t$, 4),
  ('forma', $t$Estrella$t$, 5),
  ('forma', $t$Corazón$t$, 6),
  ('forma', $t$Óvalo$t$, 7),
  ('forma', $t$Cruz$t$, 8),
  ('tamano', $t$Pelota grande$t$, 1),
  ('tamano', $t$Cubo pequeño$t$, 2),
  ('tamano', $t$Coche grande$t$, 3),
  ('tamano', $t$Cuchara pequeña$t$, 4),
  ('tamano', $t$Vaso grande$t$, 5),
  ('tamano', $t$Muñeco pequeño$t$, 6),
  ('tamano', $t$Aro grande$t$, 7),
  ('tamano', $t$Libro pequeño$t$, 8),
  ('tamano', $t$Plato grande$t$, 9),
  ('tamano', $t$Lápiz pequeño$t$, 10),
  ('tamano', $t$Caja grande$t$, 11),
  ('tamano', $t$Botella pequeña$t$, 12),
  ('sonidos', $t$Arroz$t$, 1),
  ('sonidos', $t$Garbanzos$t$, 2),
  ('sonidos', $t$Monedas$t$, 3),
  ('sonidos', $t$Agua$t$, 4),
  ('sonidos', $t$Cascabel$t$, 5),
  ('sonidos', $t$Arena$t$, 6),
  ('sonidos', $t$Clips$t$, 7),
  ('sonidos', $t$Botones$t$, 8),
  ('sonidos', $t$Piedras$t$, 9),
  ('sonidos', $t$Alubias grandes$t$, 10),
  ('texturas', $t$Lija$t$, 1),
  ('texturas', $t$Algodón$t$, 2),
  ('texturas', $t$Terciopelo$t$, 3),
  ('texturas', $t$Papel de burbujas$t$, 4),
  ('texturas', $t$Esponja$t$, 5),
  ('texturas', $t$Corcho$t$, 6),
  ('texturas', $t$Papel de aluminio$t$, 7),
  ('texturas', $t$Lana$t$, 8),
  ('texturas', $t$Fieltro$t$, 9),
  ('texturas', $t$Plástico liso$t$, 10),
  ('olores', $t$Limón$t$, 1),
  ('olores', $t$Canela$t$, 2),
  ('olores', $t$Café$t$, 3),
  ('olores', $t$Vainilla$t$, 4),
  ('olores', $t$Menta$t$, 5),
  ('olores', $t$Naranja$t$, 6),
  ('olores', $t$Chocolate$t$, 7),
  ('olores', $t$Plátano$t$, 8),
  ('sabores', $t$Azúcar$t$, 1),
  ('sabores', $t$Sal$t$, 2),
  ('sabores', $t$Limón$t$, 3),
  ('sabores', $t$Chocolate$t$, 4),
  ('sabores', $t$Plátano$t$, 5),
  ('sabores', $t$Manzana$t$, 6),
  ('sabores', $t$Galleta$t$, 7),
  ('sabores', $t$Yogur$t$, 8),
  ('intermodal', $t$Por el tacto: cuchara$t$, 1),
  ('intermodal', $t$Por el tacto: pelota$t$, 2),
  ('intermodal', $t$Por el tacto: llave$t$, 3),
  ('intermodal', $t$Por el tacto: peine$t$, 4),
  ('intermodal', $t$Por el tacto: cubo$t$, 5),
  ('intermodal', $t$Por el tacto: coche$t$, 6),
  ('intermodal', $t$Por el tacto: aro$t$, 7),
  ('intermodal', $t$Por el tacto: pinza$t$, 8),
  ('intermodal', $t$Por el sonido: cascabel$t$, 9),
  ('intermodal', $t$Por el sonido: tambor$t$, 10),
  ('intermodal', $t$Por el sonido: campana$t$, 11),
  ('intermodal', $t$Por el sonido: maraca$t$, 12)
) as v(f, n, o)
where not exists (select 1 from modelos_banco where banco = 'igualar' and clinica_id is null);

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38', 'Igualar', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno pone cada cosa con su igual a la primera con modelos que nunca se le han enseñado: objetos idénticos, imágenes idénticas, un objeto con su imagen, ejemplares distintos del mismo objeto y por color, forma y tamaño; después clasifica en dos y tres grupos y lo hace con otra persona y otro material. Fases opcionales: sonidos, texturas, olores, sabores e intermodal. Criterio de cada fase: 4 de 5 modelos nuevos a la primera, sin ayudas.$t$,
  $t$- Parejas de objetos cotidianos y de juguete (cucharas, coches, pelotas…), láminas o fotos por duplicado y fotos de los objetos. Si no tiene alguno, pulse «No tengo este objeto» y la app lo cambia.
- Ejemplares distintos del mismo objeto (dos tazas diferentes), objetos de colores, encajables o piezas de formas y objetos en dos tamaños.
- Cajas o bandejas para clasificar.
- Fases opcionales: botellas opacas por parejas, muestras de texturas, botes de olores, muestras de sabores (antes, confirme alergias con la familia) y una bolsa opaca.
- No se usa la tableta: la igualdad con imágenes en la tableta está en la clave del programa de coordinación.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
1. Sondeo (al empezar cada fase y tras dominar un conjunto): 5 modelos nuevos, cada uno una vez. Ponga delante 3 comparaciones (la igual y dos distintas), dele el modelo y diga una sola vez «Pon con el igual». Sin ayudas ni refuerzo por la respuesta. Con 4 de 5, la fase está superada.
2. Enseñar: 3 modelos mezclados al azar, cambiando la posición de las comparaciones. Tras un error no diga «No»: retire el modelo, deje 1 o 2 comparaciones y vuelva a presentarlo; vuelva a 3 en cuanto acierte. Criterio: 90 % en 2 bloques seguidos; después, nuevo sondeo con otros.
3. Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece «Enseñar uno a uno».
Clasificar (fase 8): mezcle de 6 a 9 cosas de los grupos indicados y ponga un ejemplo de cada grupo en su caja; «Lo hace» si las reparte todas bien.
Generalización (fase 9): que lo presente otra persona, con otro material o al recoger («guarda cada cosa con las suyas»).
Fases opcionales (A a E): se abren al superar la fase 1; pulse «Empezar esta fase» cuando el alumno la necesite. Mientras dura es la fase actual; al superarla, se vuelve al punto de la secuencia principal.
Modelos propios: quien diseña puede añadir modelos para la clínica o para este alumno.$t$,
  $t$- Reducir el campo: dejar 1 o 2 comparaciones y volver a 3 enseguida
- Gestual: señalar la comparación igual
- Física parcial: guiar levemente la mano
- En los sondeos, ninguna ayuda.$t$
from dominios_curriculo d where d.nivel = 1 and d.numero = 3
and not exists (select 1 from programas_base where id = 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38');

create temp table _antiguos on commit drop as
select p.id from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 1 and d.numero = 3 and p.activo and p.id <> 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38';

insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38'::uuid from requisitos_programa r
where r.requisito_id in (select id from _antiguos) and r.programa_base_id not in (select id from _antiguos)
  and not exists (select 1 from requisitos_programa y where y.programa_base_id = r.programa_base_id and y.requisito_id = 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38');

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct item_id, 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38'::uuid from evaluacion_item_programas
where programa_base_id in (select id from _antiguos)
on conflict do nothing;

delete from requisitos_programa where requisito_id in (select id from _antiguos) or programa_base_id in (select id from _antiguos);
update programas_base set activo = false where id in (select id from _antiguos);

commit;
