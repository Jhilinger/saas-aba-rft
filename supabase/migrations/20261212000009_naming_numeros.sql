-- «Naming: Números» (4.2.1, matemáticas; decidido con el usuario el 2026-12-11 y 12): el naming
-- de los números escritos del 0 al 10, con el mismo formato que las demás categorías (test de
-- oyente generalizado, hablante y test de naming). B es el número escrito en la tableta
-- (pantalla {t}), sin fotos. Pide «Aprender a Nombrar». Después vendrá la red de coordinación
-- nombre–grafía–cantidad («Números: Nombre, Grafía y Cantidad»).
update programas_base set orden = orden + 1
where dominio_id = '8a7cd2f8-3673-4925-97a8-27b1a4479f81' and activo
and not exists (select 1 from programas_base where nombre = 'Naming: Números');

insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales,
  visibilidad, formato_recogida, nivel_rft, dominio_id, tipo_respuesta, secuencia_rft
)
select
  'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 'Naming: Números', p.tipo, 'Matemáticas', a.ayudas_posibles, p.creado_por, true,
  'Aprende los nombres de los números escritos del 0 al 10 a la primera: tras oír una sola vez el nombre de un número que no conoce, lo elige cuando se le pide («Toca el siete») y lo dice («¿Qué número es?»), con 5 de 6 aciertos en cada test con números nuevos.',
  'Mismo formato que «Aprender a Nombrar», con los números escritos en la tableta. La app elige los números y lleva el recorrido: test de oyente, hablante y test de naming. Si el alumno ya conoce un número, cámbielo antes del test. Después, relacione el nombre y la grafía con la cantidad en «Números: Nombre, Grafía y Cantidad».',
  p.ensayos_por_bloque, p.bloques_para_dominio, p.porcentaje_dominio, p.tipo_relacion, 1,
  '- Tableta: los números escritos del 0 al 10.
- Fuera de la tableta: números en tarjetas, imanes o en el entorno (portales, calendario, mando a distancia), con el mismo formato.',
  p.visibilidad, p.formato_recogida, p.nivel_rft, '8a7cd2f8-3673-4925-97a8-27b1a4479f81', p.tipo_respuesta, p.secuencia_rft
from programas_base p, programas_base a
where p.nombre = 'Naming: Alimentos' and p.activo and a.id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
and not exists (select 1 from programas_base where nombre = 'Naming: Números');

-- Banco: una clase por número (A = nombre dicho, B = número escrito)
with numeros(n, palabra) as (values
  (0,'Cero'),(1,'Uno'),(2,'Dos'),(3,'Tres'),(4,'Cuatro'),(5,'Cinco'),(6,'Seis'),(7,'Siete'),(8,'Ocho'),(9,'Nueve'),(10,'Diez')
), clases as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden)
  select 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 'Clase ' || (n + 1), 'Grupo ' || (n / 3 + 1), n + 1 from numeros
  where not exists (select 1 from clases_rft_base where programa_base_id = 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02')
  returning id, orden
)
insert into estimulos_rft_base (clase_base_id, etiqueta, nombre, posicion, pantalla)
select c.id, 'A' || c.orden, '"' || x.palabra || '"', 'A', null from clases c join numeros x on x.n + 1 = c.orden
union all
select c.id, 'B' || c.orden, x.n::text, 'B', jsonb_build_object('t', x.n::text) from clases c join numeros x on x.n + 1 = c.orden;

insert into requisitos_programa (programa_base_id, requisito_id)
select 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
where not exists (select 1 from requisitos_programa where programa_base_id = 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02' and requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');

-- La red nombre–grafía–cantidad pide el naming de los números
insert into requisitos_programa (programa_base_id, requisito_id)
select p.id, 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02' from programas_base p
where p.nombre = 'Números: Nombre, Grafía y Cantidad' and p.activo
and not exists (select 1 from requisitos_programa x where x.programa_base_id = p.id and x.requisito_id = 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02');
