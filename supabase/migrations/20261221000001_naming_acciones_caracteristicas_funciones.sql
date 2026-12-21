-- Tres programas nuevos en Naming (decidido con el usuario el 2026-12-21), por su importancia para
-- otras habilidades: N2 Naming de Acciones, N3 Naming de Características y N4 Naming de Funciones.
-- Usan el formato de Aprender a Nombrar (Feder, Luciano y Ruiz, 2015): prueba de oyente con una
-- sola presentación, hablante, prueba de naming con estímulos nuevos y ampliación. Cambian el banco
-- y las consignas (naming-programas.ts).
--   Acciones: el banco de «Naming: Acciones» (24 acciones, 3 ejemplares cada una).
--   Características: colores, formas y estados (en ese orden). Colores y Figuras salen del banco de
--     Aprender a Nombrar; los estados son los de R12 1.1 «Nombrar características», que pasan aquí.
--     Texturas, temperatura y sabor quedan fuera (piden objetos reales).
--   Funciones: los 24 objetos de R12 1.2 «Nombrar funciones», que pasan aquí.
-- R12 (Comprensión Relacional) se queda con las relaciones combinatorias (1.3 y 1.4) y las
-- preguntas, y pide como requisito (aviso, no bloquea) Características y Funciones.
begin;

-- Dominios N2–N4 (el N1 es Aprender a Nombrar)
insert into dominios_curriculo (nivel, numero, nombre) values
  (2, 2, 'Naming de Acciones'),
  (2, 3, 'Naming de Características'),
  (2, 4, 'Naming de Funciones');

-- Los programas, copiados de Aprender a Nombrar (misma secuencia de naming y ajustes)
create temporary table nuevos on commit drop as
select * from programas_base where id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01';
insert into nuevos select * from nuevos;
insert into nuevos select * from nuevos limit 1;
with numerados as (select ctid, row_number() over () n from nuevos)
update nuevos t set
  id = (array['a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21', 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32', 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43'])[n]::uuid,
  nombre = (array['Naming de Acciones', 'Naming de Características', 'Naming de Funciones'])[n],
  dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = n + 1),
  created_at = now(),
  contenido_actualizado_at = now(),
  objetivo = (array[
    'Aprende el nombre de una acción a la primera: tras oírlo una sola vez con su imagen, elige la acción cuando se le pide (oyente) y la dice cuando se le pregunta «¿Qué hace?» (naming), con 5 de 6 aciertos en cada test con acciones nuevas.',
    'Aprende el nombre de una característica a la primera: color, forma y estado (abierto, lleno, roto…). Tras oírlo una sola vez, elige el estímulo con esa característica (oyente) y la dice cuando se le pregunta «¿De qué color es?», «¿Qué forma es?» o «¿Cómo está?» (naming), con 5 de 6 aciertos en cada test con estímulos nuevos.',
    'Aprende para qué sirve un objeto a la primera: tras oír una sola vez su función («Mira, esto es para cortar»), elige el objeto cuando se le pide (oyente) y dice la función cuando se le pregunta «¿Para qué sirve esto?» (naming), con 5 de 6 aciertos en cada test con objetos nuevos. Las funciones son la base de la transformación de funciones en los marcos relacionales.'])[n],
  instrucciones_terapeuta = (array[
    E'La app elige las acciones y lleva el recorrido: siga las fases con «Empezar». Es el formato de Aprender a Nombrar con acciones.\n1. Test de oyente: se presentan tres acciones que el alumno no conoce («Mira: saltar») y se le piden más tarde («Toca: saltar»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otras nuevas.\n2. Hablante: con las acciones del test superado, «¿Qué hace?».\n3. Test de naming: acciones nuevas, presentadas una vez y nombradas más tarde.\nVale «salta» o «saltando» como respuesta. Fuera de la tableta, haga usted la acción y pregunte «¿Qué hago?».',
    E'La app elige los estímulos y lleva el recorrido: siga las fases con «Empezar». Es el formato de Aprender a Nombrar con características, por este orden: colores, formas y estados.\n1. Test de oyente: se presentan tres características que el alumno no conoce («Mira, esto es rojo») y se le piden más tarde («Toca el rojo»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otras nuevas.\n2. Hablante: con las del test superado, «¿De qué color es?», «¿Qué forma es?» o «¿Cómo está?».\n3. Test de naming: características nuevas, presentadas una vez y nombradas más tarde.\nLo que se enseña es la característica, no el objeto: fuera de la tableta, use objetos distintos con la misma característica (cosas rojas, cajas y puertas abiertas…).',
    E'La app elige los objetos y lleva el recorrido: siga las fases con «Empezar». Es el formato de Aprender a Nombrar con funciones.\n1. Test de oyente: se presentan tres objetos con su función («Mira, esto es para cortar») y se piden más tarde («¿Cuál es para cortar?»), sin refuerzo. Si no lo supera, se enseñan y se prueba con otros nuevos.\n2. Hablante: con los del test superado, «¿Para qué sirve esto?».\n3. Test de naming: objetos nuevos, presentados una vez y preguntados más tarde.\nVale cualquier forma de decir la función («cortar», «para cortar»). Fuera de la tableta, con el objeto real: «¿Para qué sirve esto?» y «¿Qué hacemos con esto?».'])[n],
  materiales = (array[
    E'- Tableta: imágenes de acciones (tres ejemplares de cada una).\n- Fuera de la tableta: las acciones hechas por usted o por otras personas.',
    E'- Tableta: colores, formas y estados dibujados o en imagen.\n- Fuera de la tableta: objetos reales con la misma característica (varios objetos de cada color, recipientes llenos y vacíos…).',
    E'- Tableta: imágenes de objetos cotidianos.\n- Fuera de la tableta: los objetos reales.'])[n]
from numerados where t.ctid = numerados.ctid;
insert into programas_base select * from nuevos;

-- Los estados (R12 1.1) y las funciones (R12 1.2) pasan a ser el banco de los programas nuevos
update clases_rft_base set programa_base_id = 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32'
where programa_base_id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25' and grupo like '1.1 %';
update clases_rft_base set programa_base_id = 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43'
where programa_base_id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25' and grupo like '1.2 %';
update programas_base set
  secuencia_rft = (select jsonb_agg(x) from jsonb_array_elements(secuencia_rft::jsonb) x where x->>'grupo' not in ('1.1 *', '1.2 *')),
  contenido_actualizado_at = now()
where id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25';

insert into requisitos_programa (programa_base_id, requisito_id) values
  ('b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25', 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32'),
  ('b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25', 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43')
on conflict do nothing;

update programas_base p set area = n.letra || d.numero || ' · ' || n.nombre
from dominios_curriculo d join niveles_curriculo n on n.numero = d.nivel
where d.id = p.dominio_id and d.nivel = 2 and p.activo and p.clinica_id is null;
commit;
