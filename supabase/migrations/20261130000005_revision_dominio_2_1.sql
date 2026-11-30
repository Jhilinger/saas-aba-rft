-- Revisión del dominio 2.1 (Abstracción de Claves Relacionales de Coordinación):
-- «Igualar Objetos» pasa a ser el primero; criterio y dirección en los
-- objetivos; ayudas de menos a más intrusiva; secuencia de registro A → A;
-- grupo de generalización en los programas de un solo grupo; grupo inicial de
-- dos opciones en «Igualar Imágenes»; concordancias en «Igualar Texturas»; la
-- sonda intermodal se queda en vista ↔ tacto.
begin;
create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 2 and d.numero = 1 and p.activo;

-- Orden: Objetos, Imágenes, Imágenes y Objetos
update programas_base set orden = 100 where id = (select id from _p where nombre = 'Igualar Imágenes');
update programas_base set orden = 1 where id = (select id from _p where nombre = 'Igualar Objetos');
update programas_base set orden = 2 where id = (select id from _p where nombre = 'Igualar Imágenes');

update programas_base set direccion_objetivo = 'aumentar',
  secuencia_rft = '[{"fase": "entrenamiento", "origen": "A", "destino": "A"}]'::jsonb,
  objetivo = regexp_replace(replace(objetivo, 'texturas idénticos', 'texturas idénticas'), '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set ayudas_posibles = $t$- Gestual: señalar o acercar levemente la opción correcta
- Visual: acercar la muestra a la opción correcta para facilitar la comparación
- Verbal parcial: dar una pista verbal breve ("Busca el igual...")
- Modelado: el terapeuta realiza la igualación primero como demostración
- Física parcial: guiar suavemente la mano del alumno hacia la opción correcta
- Física total: tomar la mano del alumno y dirigirla a la opción correcta$t$
where id in (select id from _p where nombre in ('Igualar Imágenes', 'Igualar Objetos', 'Igualar Imágenes y Objetos'));

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar la comparación correcta
- Visual: reducir el número de comparaciones
- Modelado: el terapeuta realiza primero la igualación como demostración
- Física parcial: guiar la mano del alumno hacia la comparación correcta$t$
where id in (select id from _p where nombre in ('Igualar Sonidos', 'Igualar Texturas', 'Igualar Olores', 'Igualar Sabores', 'Igualación Intermodal'));

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, 'texturas nuevas (ej. algodón, plástico, madera), nunca entrenados', 'texturas nuevas (ej. algodón, plástico, madera), nunca entrenadas')
where id = (select id from _p where nombre = 'Igualar Texturas');

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, 'presente objetos nuevos y otras modalidades (ej. oye un sonido y elige el objeto que lo produce), nunca entrenados', 'presente objetos nuevos, nunca entrenados, de la vista al tacto y del tacto a la vista')
where id = (select id from _p where nombre = 'Igualación Intermodal');

-- Grupos nuevos
create temporary table _g(programa text, grupo text, estimulos text[], conceptos text[]) on commit drop;
insert into _g values
  ('Igualar Imágenes', 'Grupo 0: dos opciones', array['Imagen de manzana', 'Imagen de coche'], array['alimentos/manzana', 'vehiculos/coche']),
  ('Igualar Objetos', 'Grupo 2 (generalización)', array['Tenedor', 'Coche', 'Taza'], null),
  ('Igualar Imágenes y Objetos', 'Grupo 2 (generalización)', array['Vaso (imagen ↔ objeto)', 'Zapato (imagen ↔ objeto)', 'Llave (imagen ↔ objeto)'], null),
  ('Igualar Sonidos', 'Grupo 2 (generalización)', array['Bote opaco con cascabeles', 'Bote opaco con garbanzos', 'Bote opaco con clips'], null),
  ('Igualar Texturas', 'Grupo 2 (generalización)', array['Lija', 'Algodón', 'Madera lisa'], null),
  ('Igualar Olores', 'Grupo 2 (generalización)', array['Menta', 'Naranja', 'Jabón'], null),
  ('Igualar Sabores', 'Grupo 2 (generalización)', array['Zumo de manzana', 'Zumo de naranja', 'Zumo de melocotón'], null),
  ('Igualación Intermodal', 'Grupo 2 (generalización)', array['Llave (vista ↔ tacto)', 'Peine (vista ↔ tacto)', 'Pieza de construcción (vista ↔ tacto)'], null);

create temporary table _n on commit drop as
select g.programa, pr.id programa_id, g.grupo, x.nombre, x.i, g.conceptos[x.i] concepto,
  (select count(*) from clases_rft_base k where k.programa_base_id = pr.id) + x.i as num
from _g g join _p pr on pr.nombre = g.programa
cross join lateral unnest(g.estimulos) with ordinality as x(nombre, i)
where not exists (select 1 from clases_rft_base k where k.programa_base_id = pr.id and k.grupo = g.grupo);

with clases as (
  insert into clases_rft_base (programa_base_id, grupo, nombre, respuestas_esperadas, opciones_por_fase)
  select programa_id, grupo, 'Clase ' || num, '{}'::jsonb, '{}'::jsonb from _n
  returning id, programa_base_id, nombre
)
insert into estimulos_rft_base (clase_base_id, nombre, etiqueta, posicion, concepto_imagen)
select c.id, n.nombre, 'A' || n.num, 'A', n.concepto
from clases c join _n n on n.programa_id = c.programa_base_id and c.nombre = 'Clase ' || n.num;

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Grupos que trae el programa: el «Grupo 2 (generalización)» tiene otros materiales, para la sonda de generalización.$t$
where id in (select id from _p where nombre <> 'Igualar Imágenes') and instrucciones_terapeuta not like '%Grupos que trae el programa%';

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Grupos que trae el programa: empiece por el «Grupo 0: dos opciones» (solo dos imágenes, también en la tableta) y siga con los grupos 1 a 8, de tres opciones. Use alguno de ellos como grupo de generalización.$t$
where id = (select id from _p where nombre = 'Igualar Imágenes') and instrucciones_terapeuta not like '%Grupos que trae el programa%';
commit;
