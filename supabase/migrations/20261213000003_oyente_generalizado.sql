-- «Oyente Generalizado» (2.2.0): seguir instrucciones con el mismo modelo de fases que la imitación
-- (decidido con el usuario el 2026-12-13 tras revisar la literatura: Luciano et al., 2007; Feder,
-- Luciano y Ruiz, 2015; Greer et al., 2005; Kodak et al., 2015, 2022; Petursdottir y Carr, 2011;
-- matrices verbo × objeto con generalización recombinativa, Axe y Sainato, 2010). Fases: acciones con
-- el cuerpo sin modelo, una acción con el objeto que tiene delante, matriz 5 × 5 (se enseña la
-- diagonal y se sondean combinaciones no enseñadas), dos y tres pasos (con acciones que ya sigue) y
-- generalización (otra persona, a distancia, en rutinas, sin señalar ni mirar al objeto).
-- Seleccionar objetos por su nombre se queda en «Aprender a Nombrar». Sustituye a 2.2.1 y 2.2.2
-- (nombrar la acción se trabaja en el Naming); las copias en los PEI no se tocan.
begin;

insert into modelos_banco (banco, fase, nombre, orden)
select 'oyente', f, n, o from (values
  ('acciones', $t$Aplaude$t$, 1),
  ('acciones', $t$Siéntate$t$, 2),
  ('acciones', $t$Levántate$t$, 3),
  ('acciones', $t$Di adiós$t$, 4),
  ('acciones', $t$Levanta los brazos$t$, 5),
  ('acciones', $t$Toca la cabeza$t$, 6),
  ('acciones', $t$Toca la barriga$t$, 7),
  ('acciones', $t$Salta$t$, 8),
  ('acciones', $t$Toca la nariz$t$, 9),
  ('acciones', $t$Manda un beso$t$, 10),
  ('acciones', $t$Pisa fuerte$t$, 11),
  ('acciones', $t$Choca los cinco$t$, 12),
  ('acciones', $t$Toca los pies$t$, 13),
  ('acciones', $t$Agáchate$t$, 14),
  ('acciones', $t$Abre la boca$t$, 15),
  ('acciones', $t$Cierra los ojos$t$, 16),
  ('acciones', $t$Tápate los ojos$t$, 17),
  ('acciones', $t$Da una vuelta$t$, 18),
  ('acciones', $t$Toca las orejas$t$, 19),
  ('acciones', $t$Vuela como un pájaro$t$, 20),
  ('conObjeto', $t$Tira la pelota$t$, 1),
  ('conObjeto', $t$Empuja el coche$t$, 2),
  ('conObjeto', $t$Abraza al muñeco$t$, 3),
  ('conObjeto', $t$Bebe del vaso$t$, 4),
  ('conObjeto', $t$Ponte el gorro$t$, 5),
  ('conObjeto', $t$Toca el tambor$t$, 6),
  ('conObjeto', $t$Mete la pieza en la caja$t$, 7),
  ('conObjeto', $t$Peina al muñeco$t$, 8),
  ('conObjeto', $t$Agita la maraca$t$, 9),
  ('conObjeto', $t$Habla por el teléfono$t$, 10),
  ('conObjeto', $t$Da de comer al muñeco$t$, 11),
  ('conObjeto', $t$Pon el bloque encima$t$, 12),
  ('conObjeto', $t$Tapa la caja$t$, 13),
  ('conObjeto', $t$Haz rodar la pelota$t$, 14),
  ('conObjeto', $t$Ponte las gafas$t$, 15),
  ('conObjeto', $t$Limpia la mesa con la esponja$t$, 16),
  ('conObjeto', $t$Duerme al muñeco$t$, 17),
  ('conObjeto', $t$Llena el vaso$t$, 18),
  ('conObjeto', $t$Abre el libro$t$, 19),
  ('conObjeto', $t$Lanza el avión$t$, 20),
  ('verbos', $t$Toca$t$, 1),
  ('verbos', $t$Dame$t$, 2),
  ('verbos', $t$Empuja$t$, 3),
  ('verbos', $t$Levanta$t$, 4),
  ('verbos', $t$Agita$t$, 5),
  ('objMatriz', $t$el coche$t$, 1),
  ('objMatriz', $t$la pelota$t$, 2),
  ('objMatriz', $t$el muñeco$t$, 3),
  ('objMatriz', $t$el vaso$t$, 4),
  ('objMatriz', $t$el cubo$t$, 5),
  ('objMatriz', $t$la cuchara$t$, 6),
  ('objMatriz', $t$la caja$t$, 7),
  ('objMatriz', $t$el peine$t$, 8),
  ('objMatriz', $t$el plato$t$, 9),
  ('objMatriz', $t$el tren$t$, 10)
) as v(f, n, o)
where not exists (select 1 from modelos_banco where banco = 'oyente' and clinica_id is null);

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27', 'Oyente Generalizado', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno sigue a la primera instrucciones que nunca se le han enseñado: acciones con el cuerpo, acciones con un objeto, combinaciones nuevas de verbos y objetos conocidos, instrucciones de dos y tres pasos y, al final, dichas por otra persona, desde lejos o en una rutina. Criterio de cada fase: 4 de 5 instrucciones nuevas a la primera, sin ayudas, sin modelo y sin que el adulto señale o mire al objeto.$t$,
  $t$- Objetos de juego para las fases 2 y 3 (pelota, coche, muñeco, vaso, cubo…). Si no tiene alguno, pulse «No tengo este objeto» y la app lo cambia.
- Reforzadores identificados en la evaluación de preferencias.
- No se usa la tableta.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
1. Sondeo (al empezar cada fase y tras dominar un conjunto): 5 instrucciones nuevas, cada una una vez. Dígala una sola vez, sin gestos, sin hacer el modelo y sin mirar al objeto. Sin ayudas ni refuerzo por la respuesta. «Lo hace» si la cumple en 5 segundos. Con 4 de 5, la fase está superada.
2. Enseñar: 3 instrucciones mezcladas al azar. La ayuda principal es hacer el modelo mientras da la instrucción (el alumno ya imita) y retirarlo en los ensayos siguientes. Criterio: 90 % en 2 bloques seguidos; después, nuevo sondeo con otras.
3. Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece «Enseñar uno a uno».
Con un objeto (fase 2): ponga delante solo ese objeto. Matriz (fase 3): ponga delante los 5 objetos de la matriz en cada ensayo, cambiando su posición.
Generalización (última fase): que dé la instrucción otra persona, desde lejos o dentro de una rutina (al recoger, al vestirse), sin señalar ni mirar.
Modelos propios: quien diseña puede añadir instrucciones para la clínica o para este alumno.$t$,
  $t$- Modelado: hacer la acción mientras da la instrucción, y retirarlo poco a poco
- Gestual: señalar el objeto o la parte del cuerpo
- Física parcial: guiar levemente la mano
- En los sondeos, ninguna ayuda (ni mirar al objeto).$t$
from dominios_curriculo d where d.nivel = 2 and d.numero = 2
and not exists (select 1 from programas_base where id = 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27');

create temp table _antiguos on commit drop as
select p.id from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where d.nivel = 2 and d.numero = 2 and p.activo and p.id <> 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27'
  and p.nombre in ('Seguir una Instrucción que Implica una Acción', 'Seguir Instrucciones para Dos Acciones');

insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27'::uuid from requisitos_programa r
where r.requisito_id in (select id from _antiguos) and r.programa_base_id not in (select id from _antiguos)
  and not exists (select 1 from requisitos_programa y where y.programa_base_id = r.programa_base_id and y.requisito_id = 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27');

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct item_id, 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27'::uuid from evaluacion_item_programas
where programa_base_id in (select id from _antiguos)
on conflict do nothing;

delete from requisitos_programa where requisito_id in (select id from _antiguos) or programa_base_id in (select id from _antiguos);
update programas_base set activo = false where id in (select id from _antiguos);

commit;
