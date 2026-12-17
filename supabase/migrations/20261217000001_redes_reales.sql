-- Matemáticas se reparte entre los marcos (decidido con el usuario el 2026-12-17):
--   3.1 Coordinación: nueva fase final «Redes con estímulos reales», después de «Generalizar al
--       lenguaje», con las clases de «Números: Nombre, Grafía y Cantidad», «La Hora» y «Monedas y
--       Billetes» (grupos «1 Números · Grupo N», «2 La hora · Grupo N», «3 Monedas y billetes ·
--       Grupo N»), cada una con su secuencia.
--   3.6 Temporales: fase final con las clases de «Orden de los Números» («Orden de los números ·
--       Grupo N»): se enseña «después» y se prueba «antes».
-- Las consignas de cada programa pasan a sus clases (tienen prioridad sobre las del marco).
-- Se retiran los cuatro programas; sus requisitos y preguntas de la entrevista pasan al marco.
-- Las copias de los PEI de Coordinación y Temporales (solo datos de prueba) reciben las clases
-- y la secuencia nuevas; las de los cuatro retirados no se tocan.
begin;
create temp table _fuentes(id uuid, destino uuid, prefijo text, pasos jsonb) on commit drop;
insert into _fuentes values
  ('99198cc3-5dd1-4817-b74f-b37a4d94ef90', '19cb1815-6ea0-4b83-b233-0cacc266e2f3', '1 Números', '[
    {"grupo": "1 Números *", "fase": "entrenamiento", "origen": "A", "destino": "C", "nombre": "números: nombre y cantidad"},
    {"grupo": "1 Números *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "números: nombre y grafía"},
    {"grupo": "1 Números *", "fase": "test_mutuo", "origen": "C", "destino": "A", "nombre": "números: ¿cuántos hay?"},
    {"grupo": "1 Números *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "números: leer el número"},
    {"grupo": "1 Números *", "fase": "test_combinatorio", "origen": "B", "destino": "C", "nombre": "números: grafía y cantidad"},
    {"grupo": "1 Números *", "fase": "test_combinatorio", "origen": "C", "destino": "B", "nombre": "números: cantidad y grafía"}]'),
  ('a4b2f7d6-e7e9-4b1f-b11c-3df95761501f', '19cb1815-6ea0-4b83-b233-0cacc266e2f3', '2 La hora', '[
    {"grupo": "2 La hora *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "la hora: dicha y reloj de agujas"},
    {"grupo": "2 La hora *", "fase": "entrenamiento", "origen": "A", "destino": "C", "nombre": "la hora: dicha y reloj digital"},
    {"grupo": "2 La hora *", "fase": "test_combinatorio", "origen": "B", "destino": "C", "nombre": "la hora: de agujas a digital"},
    {"grupo": "2 La hora *", "fase": "test_combinatorio", "origen": "C", "destino": "B", "nombre": "la hora: de digital a agujas"},
    {"grupo": "2 La hora *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "la hora: decir la hora"}]'),
  ('0562b37f-e38e-4d45-b069-3949589caac7', '19cb1815-6ea0-4b83-b233-0cacc266e2f3', '3 Monedas y billetes', '[
    {"grupo": "3 Monedas y billetes *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "monedas: nombre y moneda"},
    {"grupo": "3 Monedas y billetes *", "fase": "entrenamiento", "origen": "B", "destino": "C", "nombre": "monedas: moneda y valor escrito"},
    {"grupo": "3 Monedas y billetes *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "monedas: decir cuánto es"},
    {"grupo": "3 Monedas y billetes *", "fase": "test_combinatorio", "origen": "C", "destino": "B", "nombre": "monedas: valor escrito y moneda"},
    {"grupo": "3 Monedas y billetes *", "fase": "test_combinatorio", "origen": "A", "destino": "C", "nombre": "monedas: nombre y valor escrito"}]'),
  ('d8ed9060-411d-4e17-a0ca-e811bdd1ba76', 'a83aa2a4-2d25-4799-8568-72e33ab14a81', 'Orden de los números', '[
    {"grupo": "Orden de los números *", "fase": "entrenamiento", "origen": "A", "destino": "B", "nombre": "orden de los números: después"},
    {"grupo": "Orden de los números *", "fase": "test_mutuo", "origen": "B", "destino": "A", "nombre": "orden de los números: antes"}]');

-- Clases base, con las consignas del programa de origen dentro de cada clase
create temp table _mapa(vieja uuid, nueva uuid, destino uuid) on commit drop;
insert into _mapa select c.id, gen_random_uuid(), f.destino from clases_rft_base c join _fuentes f on f.id = c.programa_base_id;
insert into clases_rft_base (id, programa_base_id, nombre, grupo, orden, respuestas_esperadas, consignas, generado, opciones_por_fase)
select m.nueva, f.destino, c.nombre,
       f.prefijo || ' · ' || substring(c.grupo from '^Grupo \d+'),
       1000 + c.orden, c.respuestas_esperadas,
       nullif(coalesce(p.consignas->'pasos', '{}'::jsonb) || coalesce(c.consignas, '{}'::jsonb), '{}'::jsonb),
       c.generado, c.opciones_por_fase
from clases_rft_base c
join _fuentes f on f.id = c.programa_base_id
join programas_base p on p.id = f.id
join _mapa m on m.vieja = c.id;
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, orden, concepto_imagen, pantalla)
select m.nueva, e.etiqueta, e.nombre, e.posicion, e.orden, e.concepto_imagen, e.pantalla
from estimulos_rft_base e join _mapa m on m.vieja = e.clase_base_id;

-- Secuencia: los pasos nuevos al final
update programas_base p set
  secuencia_rft = p.secuencia_rft || (select jsonb_agg(x order by f.prefijo, n) from _fuentes f, jsonb_array_elements(f.pasos) with ordinality as t(x, n) where f.destino = p.id),
  contenido_actualizado_at = now()
where p.id in (select destino from _fuentes);

update programas_base set
  objetivo = objetivo || ' Al final, lo aplica a redes con estímulos reales: el nombre, la grafía y la cantidad de los números; la hora dicha, el reloj de agujas y el digital; y el nombre, la moneda o el billete y su valor escrito.',
  instrucciones_terapeuta = instrucciones_terapeuta || '

Redes con estímulos reales (última fase, tras «Generalizar al lenguaje»): números (nombre, grafía y cantidad), la hora (dicha, reloj de agujas y digital) y monedas y billetes (nombre, moneda o billete y valor escrito), cada una por grupos. En cada grupo se enseñan unas relaciones y las demás se prueban sin enseñarlas (Sidman, 1971; Keintz, Miguel, Kao y Finn, 2011): haga el primer bloque de cada test sin ayudas. Para «¿Cuántos hay?» y «Dame tres», el alumno necesita contar uno a uno (prerrequisito, fuera del currículo). Adapte las monedas y billetes a los de su país.'
where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';

update programas_base set
  objetivo = objetivo || ' Al final, lo aplica al orden de los números: dice cuál va después y deriva cuál va antes.',
  instrucciones_terapeuta = instrucciones_terapeuta || '

Orden de los números (última fase): se enseña qué número va después de otro y se prueba, sin enseñarlo, cuál va antes. Haga el primer bloque del test sin ayudas.'
where id = 'a83aa2a4-2d25-4799-8568-72e33ab14a81';

-- Copias de los PEI de los dos marcos: clases y secuencia nuevas
create temp table _copias(vieja uuid, nueva uuid, pa uuid) on commit drop;
insert into _copias
select m.nueva, gen_random_uuid(), pa.id
from _mapa m join programas_alumno pa on pa.programa_base_id = m.destino;
insert into clases_rft (id, programa_alumno_id, nombre, tipo_relacion, grupo, respuestas_esperadas, consignas, generado, opciones_por_fase)
select k.nueva, k.pa, c.nombre, pb.tipo_relacion, c.grupo, c.respuestas_esperadas, c.consignas, c.generado, c.opciones_por_fase
from _copias k join clases_rft_base c on c.id = k.vieja join programas_base pb on pb.id = c.programa_base_id;
insert into estimulos_rft (clase_id, etiqueta, nombre, orden, posicion, concepto_imagen, pantalla)
select k.nueva, e.etiqueta, e.nombre, coalesce(e.orden, 0), e.posicion, e.concepto_imagen, e.pantalla
from _copias k join estimulos_rft_base e on e.clase_base_id = k.vieja;
update programas_alumno pa set secuencia_rft = pb.secuencia_rft, objetivo = pb.objetivo, instrucciones_terapeuta = pb.instrucciones_terapeuta
from programas_base pb where pb.id = pa.programa_base_id and pb.id in (select destino from _fuentes);

-- Requisitos: quien pedía alguno de los cuatro pide el marco
insert into requisitos_programa (programa_base_id, requisito_id)
  select distinct rp.programa_base_id, f.destino from requisitos_programa rp join _fuentes f on f.id = rp.requisito_id
  where rp.programa_base_id not in (select id from _fuentes) and rp.programa_base_id <> f.destino
    and not exists (select 1 from requisitos_programa x where x.programa_base_id = rp.programa_base_id and x.requisito_id = f.destino);
delete from requisitos_programa where programa_base_id in (select id from _fuentes) or requisito_id in (select id from _fuentes);

insert into evaluacion_item_programas (item_id, programa_base_id)
  select distinct eip.item_id, f.destino from evaluacion_item_programas eip join _fuentes f on f.id = eip.programa_base_id
  where not exists (select 1 from evaluacion_item_programas x where x.item_id = eip.item_id and x.programa_base_id = f.destino);
delete from evaluacion_item_programas where programa_base_id in (select id from _fuentes);

update programas_base set activo = false, orden = null where id in (select id from _fuentes);

-- Huecos en el orden de 4.3 (los códigos son posicionales)
with o as (
  select id, row_number() over (order by orden, nombre) n from programas_base
  where activo and clinica_id is null and dominio_id = (select id from dominios_curriculo where nivel = 4 and numero = 3)
)
update programas_base p set orden = o.n from o where p.id = o.id;
update programas_alumno pa set orden = d.nivel * 100000 + d.numero * 1000 + pb.orden
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.clinica_id is null and pb.orden is not null
  and pa.orden is distinct from d.nivel * 100000 + d.numero * 1000 + pb.orden;
commit;
