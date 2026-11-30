-- Dominio 1.1: los programas de tiempo y de turnos traen ya creados sus
-- escalones como conjuntos, para que al pasarlos al PEI se pueda tomar datos
-- sin crear nada a mano.
begin;

create temporary table _escalones(programa text, conjunto text, orden int, estimulos text[]) on commit drop;
insert into _escalones values
  ('Contacto visual', 'Mirar 1 s', 1, array['Su nombre', 'Mírame', 'Durante el juego']),
  ('Contacto visual', 'Mirar 2 s', 2, array['Su nombre', 'Mírame', 'Durante el juego']),
  ('Contacto visual', 'Mirar 3 s', 3, array['Su nombre', 'Mírame', 'Durante el juego']),
  ('Permanecer sentado', 'Sentado 30 s', 1, array['Mesa de trabajo', 'Juego', 'Comida']),
  ('Permanecer sentado', 'Sentado 1 min', 2, array['Mesa de trabajo', 'Juego', 'Comida']),
  ('Permanecer sentado', 'Sentado 3 min', 3, array['Mesa de trabajo', 'Juego', 'Comida']),
  ('Esperar sin tocar', 'Esperar 3 s', 1, array['Juguete preferido', 'Comida preferida', 'Objeto nuevo']),
  ('Esperar sin tocar', 'Esperar 5 s', 2, array['Juguete preferido', 'Comida preferida', 'Objeto nuevo']),
  ('Esperar sin tocar', 'Esperar 10 s', 3, array['Juguete preferido', 'Comida preferida', 'Objeto nuevo']),
  ('Esperar turno', 'Esperar 1 turno', 1, array['Lanzar la pelota', 'Juego de mesa', 'Construir una torre']),
  ('Esperar turno', 'Esperar 2 turnos', 2, array['Lanzar la pelota', 'Juego de mesa', 'Construir una torre']),
  ('Esperar turno', 'Esperar 3 turnos', 3, array['Lanzar la pelota', 'Juego de mesa', 'Construir una torre']);

-- Programas del currículo (dominio 1.1) que aún no tienen conjuntos
create temporary table _progs on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 1 and d.numero = 1
  and p.nombre in (select distinct programa from _escalones)
  and not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = p.id);

with nuevos as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden)
  select pr.id, e.conjunto, e.orden from _escalones e join _progs pr on pr.nombre = e.programa
  returning id, programa_base_id, nombre
)
insert into estimulos_base (conjunto_id, nombre, orden)
select n.id, s.nombre, s.orden
from nuevos n
join _progs pr on pr.id = n.programa_base_id
join _escalones e on e.programa = pr.nombre and e.conjunto = n.nombre
cross join lateral unnest(e.estimulos) with ordinality as s(nombre, orden);

-- El texto de los escalones: ya vienen creados
update programas_base p set instrucciones_terapeuta = regexp_replace(
  p.instrucciones_terapeuta,
  'Escalones de (tiempo|turnos): cree en el PEI del alumno un conjunto por escalón, con (el tiempo|el número de turnos) en el nombre, y ',
  'Escalones de \1: el programa trae ya un conjunto por escalón, con \2 en el nombre (puede cambiar \2, añadir escalones o borrar los que no necesite en el PEI del alumno), y ')
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null
  and p.nombre in ('Contacto visual', 'Permanecer sentado', 'Esperar sin tocar', 'Esperar turno');

commit;

-- Párrafo de escalones reescrito, más claro
begin;
create temporary table _parrafo(programa text, t text) on commit drop;
insert into _parrafo values
('Contacto visual', $t$Escalones de tiempo: el programa ya trae un conjunto por escalón: «Mirar 1 s», «Mirar 2 s» y «Mirar 3 s». En cada uno, los estímulos son las formas de pedir la mirada («Su nombre», «Mírame», «Durante el juego»). Al tomar datos de un escalón, la pantalla le ofrece un cronómetro con su tiempo: marque «Lo hace» si mantiene la mirada hasta que se cumpla. Cuando domine un escalón, pase al siguiente. En el PEI del alumno puede cambiar los tiempos (escritos en el nombre del conjunto, como «Mirar 4 s»), añadir escalones o borrar los que no necesite.$t$),
('Permanecer sentado', $t$Escalones de tiempo: el programa ya trae un conjunto por escalón: «Sentado 30 s», «Sentado 1 min» y «Sentado 3 min». En cada uno, los estímulos son las actividades («Mesa de trabajo», «Juego», «Comida»). Empiece por un tiempo que el alumno ya consiga casi siempre. Al tomar datos de un escalón, la pantalla le ofrece un cronómetro con su tiempo: marque «Lo hace» si permanece sentado hasta que se cumpla. Cuando domine un escalón, pase al siguiente. En el PEI del alumno puede cambiar los tiempos (escritos en el nombre del conjunto, como «Sentado 2 min»), añadir escalones o borrar los que no necesite.$t$),
('Esperar sin tocar', $t$Escalones de tiempo: el programa ya trae un conjunto por escalón: «Esperar 3 s», «Esperar 5 s» y «Esperar 10 s». En cada uno, los estímulos son los objetos que se le ponen delante («Juguete preferido», «Comida preferida», «Objeto nuevo»). Empiece por un tiempo que el alumno ya consiga casi siempre. Al tomar datos de un escalón, la pantalla le ofrece un cronómetro con su tiempo: marque «Lo hace» si espera sin tocar hasta que se cumpla. Cuando domine un escalón, pase al siguiente. En el PEI del alumno puede cambiar los tiempos (escritos en el nombre del conjunto, como «Esperar 15 s»), añadir escalones o borrar los que no necesite.$t$),
('Esperar turno', $t$Escalones de turnos: el programa ya trae un conjunto por escalón: «Esperar 1 turno», «Esperar 2 turnos» y «Esperar 3 turnos». En cada uno, los estímulos son las actividades («Lanzar la pelota», «Juego de mesa», «Construir una torre»). Empiece por un número que el alumno ya consiga casi siempre. Cada ensayo es una ronda: marque «Lo hace» si espera todos los turnos del escalón sin interrumpir. Cuando domine un escalón, pase al siguiente. En el PEI del alumno puede cambiar el número de turnos, añadir escalones o borrar los que no necesite.$t$);

update programas_base p set instrucciones_terapeuta = regexp_replace(p.instrucciones_terapeuta, 'Escalones de .*$', x.t)
from _parrafo x, dominios_curriculo d
where x.programa = p.nombre and d.id = p.dominio_id and d.nivel = 1 and d.numero = 1 and p.clinica_id is null;
commit;
