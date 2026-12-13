-- «Imitación Vocal Generalizada» (2.1.0): mismo modelo que «Imitación Generalizada» (decidido con el
-- usuario el 2026-12-13). Fases: 0 emparejamiento estímulo-estímulo (opcional, para quien vocaliza
-- muy poco), 1 vocales y sonidos, 2 onomatopeyas, 3 sílabas, 4 sílabas encadenadas (de dos y de
-- tres, las forma la app con las sílabas que ya imita), 5 palabras (de dos sílabas y de tres o más),
-- 6 frases (de 2 palabras y de 3 o 4), 7 entonación y generalización (otra persona, sin «Di…»).
-- Dentro de cada fase, de más fácil a más difícil según el orden de adquisición de los fonemas
-- (Bosch, 2004). Al empezar, el terapeuta marca los sonidos que el alumno ya hace (salen primero).
-- Sustituye a 2.1.2–2.1.7; las copias en los PEI no se tocan. Sin requisito del programa motor:
-- la hoja de ruta avisa si aún no ha superado la fase «Cara y boca» de Imitación Generalizada.
begin;

-- Modelos que el alumno ya hace (null = la lista inicial aún no se ha rellenado)
alter table programas_alumno add column if not exists modelos_preferentes uuid[];

insert into modelos_banco (banco, fase, nombre, orden)
select 'vocal', f, n, o from (values
  ('vocales', $t$A$t$, 1),
  ('vocales', $t$Mmm$t$, 2),
  ('vocales', $t$O$t$, 3),
  ('vocales', $t$U$t$, 4),
  ('vocales', $t$I$t$, 5),
  ('vocales', $t$E$t$, 6),
  ('vocales', $t$Aaaa (larga, cantada)$t$, 7),
  ('vocales', $t$Oooo (larga)$t$, 8),
  ('vocales', $t$¡Ay!$t$, 9),
  ('vocales', $t$¡Uy!$t$, 10),
  ('onomatopeyas', $t$Muu$t$, 1),
  ('onomatopeyas', $t$Pum$t$, 2),
  ('onomatopeyas', $t$Bee$t$, 3),
  ('onomatopeyas', $t$Mua (beso)$t$, 4),
  ('onomatopeyas', $t$Pío pío$t$, 5),
  ('onomatopeyas', $t$Ñam ñam$t$, 6),
  ('onomatopeyas', $t$Pi pi$t$, 7),
  ('onomatopeyas', $t$Guau guau$t$, 8),
  ('onomatopeyas', $t$Miau$t$, 9),
  ('onomatopeyas', $t$Toc toc$t$, 10),
  ('onomatopeyas', $t$Brum brum$t$, 11),
  ('onomatopeyas', $t$Chu chu$t$, 12),
  ('onomatopeyas', $t$Cuac$t$, 13),
  ('onomatopeyas', $t$Oinc$t$, 14),
  ('onomatopeyas', $t$Tic tac$t$, 15),
  ('onomatopeyas', $t$Shhh$t$, 16),
  ('onomatopeyas', $t$Achís$t$, 17),
  ('onomatopeyas', $t$Ring ring$t$, 18),
  ('onomatopeyas', $t$Croac$t$, 19),
  ('onomatopeyas', $t$Quiquiriquí$t$, 20),
  ('silabas', $t$Ma$t$, 1),
  ('silabas', $t$Pa$t$, 2),
  ('silabas', $t$Ba$t$, 3),
  ('silabas', $t$Mo$t$, 4),
  ('silabas', $t$Pu$t$, 5),
  ('silabas', $t$Mi$t$, 6),
  ('silabas', $t$Pe$t$, 7),
  ('silabas', $t$Bo$t$, 8),
  ('silabas', $t$Ta$t$, 9),
  ('silabas', $t$Na$t$, 10),
  ('silabas', $t$Te$t$, 11),
  ('silabas', $t$No$t$, 12),
  ('silabas', $t$Da$t$, 13),
  ('silabas', $t$Ti$t$, 14),
  ('silabas', $t$Ca$t$, 15),
  ('silabas', $t$Co$t$, 16),
  ('silabas', $t$Ga$t$, 17),
  ('silabas', $t$La$t$, 18),
  ('silabas', $t$Sa$t$, 19),
  ('silabas', $t$Fa$t$, 20),
  ('pal2', $t$Mamá$t$, 1),
  ('pal2', $t$Papá$t$, 2),
  ('pal2', $t$Bebé$t$, 3),
  ('pal2', $t$Agua$t$, 4),
  ('pal2', $t$Pato$t$, 5),
  ('pal2', $t$Mano$t$, 6),
  ('pal2', $t$Boca$t$, 7),
  ('pal2', $t$Nene$t$, 8),
  ('pal2', $t$Moto$t$, 9),
  ('pal2', $t$Mono$t$, 10),
  ('pal2', $t$Tapa$t$, 11),
  ('pal2', $t$Casa$t$, 12),
  ('pal2', $t$Pelo$t$, 13),
  ('pal2', $t$Coche$t$, 14),
  ('pal2', $t$Gato$t$, 15),
  ('pal2', $t$Mesa$t$, 16),
  ('pal2', $t$Luna$t$, 17),
  ('pal2', $t$Sopa$t$, 18),
  ('pal2', $t$Foca$t$, 19),
  ('pal2', $t$Silla$t$, 20),
  ('pal3', $t$Pelota$t$, 1),
  ('pal3', $t$Patata$t$, 2),
  ('pal3', $t$Tomate$t$, 3),
  ('pal3', $t$Paloma$t$, 4),
  ('pal3', $t$Muñeca$t$, 5),
  ('pal3', $t$Galleta$t$, 6),
  ('pal3', $t$Zapato$t$, 7),
  ('pal3', $t$Manzana$t$, 8),
  ('pal3', $t$Ventana$t$, 9),
  ('pal3', $t$Cuchara$t$, 10),
  ('pal3', $t$Caballo$t$, 11),
  ('pal3', $t$Pijama$t$, 12),
  ('pal3', $t$Conejo$t$, 13),
  ('pal3', $t$Mariposa$t$, 14),
  ('pal3', $t$Chocolate$t$, 15),
  ('pal3', $t$Elefante$t$, 16),
  ('pal3', $t$Plátano$t$, 17),
  ('pal3', $t$Bicicleta$t$, 18),
  ('pal3', $t$Helicóptero$t$, 19),
  ('pal3', $t$Dinosaurio$t$, 20),
  ('fra2', $t$Más agua$t$, 1),
  ('fra2', $t$Hola mamá$t$, 2),
  ('fra2', $t$Adiós papá$t$, 3),
  ('fra2', $t$Mi pelota$t$, 4),
  ('fra2', $t$Dame pan$t$, 5),
  ('fra2', $t$Quiero más$t$, 6),
  ('fra2', $t$Ya está$t$, 7),
  ('fra2', $t$Muy bien$t$, 8),
  ('fra2', $t$Otra vez$t$, 9),
  ('fra2', $t$Ven aquí$t$, 10),
  ('fra2', $t$Mira esto$t$, 11),
  ('fra2', $t$No quiero$t$, 12),
  ('fra2', $t$Mamá come$t$, 13),
  ('fra2', $t$Papá salta$t$, 14),
  ('fra2', $t$Bebé duerme$t$, 15),
  ('fra2', $t$Gato come$t$, 16),
  ('fra2', $t$Pato nada$t$, 17),
  ('fra2', $t$Coche rojo$t$, 18),
  ('fra2', $t$Pelota azul$t$, 19),
  ('fra2', $t$Perro grande$t$, 20),
  ('fra34', $t$Quiero más agua$t$, 1),
  ('fra34', $t$Dame la pelota$t$, 2),
  ('fra34', $t$Mamá está aquí$t$, 3),
  ('fra34', $t$El bebé duerme$t$, 4),
  ('fra34', $t$El perro come$t$, 5),
  ('fra34', $t$Abre la puerta$t$, 6),
  ('fra34', $t$Mira el avión$t$, 7),
  ('fra34', $t$Vamos a jugar$t$, 8),
  ('fra34', $t$Yo quiero galleta$t$, 9),
  ('fra34', $t$El gato es negro$t$, 10),
  ('fra34', $t$Papá come pan$t$, 11),
  ('fra34', $t$El coche es rojo$t$, 12),
  ('fra34', $t$La pelota es grande$t$, 13),
  ('fra34', $t$Quiero ir al parque$t$, 14),
  ('fra34', $t$Me gusta el chocolate$t$, 15),
  ('fra34', $t$El pato está en el agua$t$, 16),
  ('fra34', $t$Dame el coche azul$t$, 17),
  ('fra34', $t$Mamá, abre la caja$t$, 18),
  ('fra34', $t$El niño come sopa$t$, 19),
  ('fra34', $t$Vamos a la calle$t$, 20),
  ('entonacion', $t$«Hola» fuerte$t$, 1),
  ('entonacion', $t$«Hola» flojito$t$, 2),
  ('entonacion', $t$«¡Bravo!» fuerte$t$, 3),
  ('entonacion', $t$«Shhh, a dormir» flojito$t$, 4),
  ('entonacion', $t$Su nombre fuerte$t$, 5),
  ('entonacion', $t$Su nombre flojito$t$, 6),
  ('entonacion', $t$«Aaa» con voz fina$t$, 7),
  ('entonacion', $t$«Ooo» con voz gorda$t$, 8),
  ('entonacion', $t$«¿Agua?» (pregunta)$t$, 9),
  ('entonacion', $t$«Agua.» (afirmación)$t$, 10),
  ('entonacion', $t$«¿Ya está?»$t$, 11),
  ('entonacion', $t$«¡Ya está!» (alegre)$t$, 12)
) as v(f, n, o)
where not exists (select 1 from modelos_banco where banco = 'vocal' and clinica_id is null);

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'b7d2e4f1-6a3c-4e58-9d07-3f1a2c5e8b16', 'Imitación Vocal Generalizada', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$Ante «Di…» y el modelo del adulto, el alumno imita a la primera sonidos y palabras que nunca ha imitado: vocales, onomatopeyas, sílabas solas y encadenadas, palabras de dos y de más sílabas, frases de 2 a 4 palabras y la entonación (fuerte, flojito, pregunta), y al final con otra persona como modelo. Criterio de cada fase: 4 de 5 modelos nuevos a la primera, sin ayudas. Cuenta como imitación si coinciden el número de sílabas y las vocales, aunque haya errores de articulación propios de su edad.$t$,
  $t$- Nada más que la voz y la cara del terapeuta, frente al alumno y a la altura de sus ojos.
- Reforzadores identificados en la evaluación de preferencias.
- No se usa la tableta: el modelo tiene que ser una persona.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
0. Antes de empezar, marque los sonidos que el alumno ya hace por sí solo: la app empieza por ellos. Si vocaliza muy poco, puede empezar por «Emparejar sonidos»: diga el sonido tres veces mientras le da el reforzador y observe 10 segundos; «Lo hace» si vocaliza algo. Se supera con el 50 % en 2 bloques.
1. Sondeo (al empezar cada fase y tras dominar un conjunto): 5 modelos nuevos, cada uno una vez. Capte su atención, diga «Di…» y el modelo, claro y un poco exagerado. Sin ayudas y sin refuerzo por la respuesta. Cuenta solo si lo imita a la primera. Con 4 de 5, la fase está superada.
2. Enseñar: 3 modelos mezclados al azar. Refuerce enseguida cada imitación y, al principio, también las aproximaciones; pero registre «Lo hace» solo si coinciden el número de sílabas y las vocales («tato» por «gato» vale; «ta» por «pelota», no). Criterio: 90 % en 2 bloques seguidos; después, nuevo sondeo con otros modelos.
3. Si en 2 bloques no llega al 50 %, la hoja de ruta ofrece «Enseñar uno a uno».
Entonación: imite también el volumen o el tono («Hola» flojito, «¿Agua?» como pregunta). En «Su nombre», diga el nombre del alumno.
Generalización (última fase): que haga de modelo otra persona, sin decir «Di…» antes (en el juego, de forma natural).
Modelos propios: quien diseña puede añadir modelos para la clínica o para este alumno.$t$,
  $t$- Modelado: repetir el modelo más despacio, alargando las vocales
- Gestual o visual: señalar la boca, exagerar la posición de los labios
- Encadenamiento: por partes («pe… lo… ta») y luego entero
- En los sondeos, ninguna ayuda.$t$
from dominios_curriculo d where d.nivel = 2 and d.numero = 1
and not exists (select 1 from programas_base where id = 'b7d2e4f1-6a3c-4e58-9d07-3f1a2c5e8b16');

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct item_id, 'b7d2e4f1-6a3c-4e58-9d07-3f1a2c5e8b16'::uuid from evaluacion_item_programas
where programa_base_id in ('b277082c-7578-4f2e-ae5c-7202d06e738c', '26a0a9ee-1bb6-41ed-abf6-e400f536df52', '286dced8-402c-44a7-aeb9-afb21b70146b', '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5', '0822de92-e47d-4115-8074-1ffbf247ec1c', 'ace8e20b-d39e-4c7d-aec9-497def058fe8')
on conflict do nothing;

delete from requisitos_programa
where requisito_id in ('b277082c-7578-4f2e-ae5c-7202d06e738c', '26a0a9ee-1bb6-41ed-abf6-e400f536df52', '286dced8-402c-44a7-aeb9-afb21b70146b', '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5', '0822de92-e47d-4115-8074-1ffbf247ec1c', 'ace8e20b-d39e-4c7d-aec9-497def058fe8')
   or programa_base_id in ('b277082c-7578-4f2e-ae5c-7202d06e738c', '26a0a9ee-1bb6-41ed-abf6-e400f536df52', '286dced8-402c-44a7-aeb9-afb21b70146b', '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5', '0822de92-e47d-4115-8074-1ffbf247ec1c', 'ace8e20b-d39e-4c7d-aec9-497def058fe8');

update programas_base set activo = false
where id in ('b277082c-7578-4f2e-ae5c-7202d06e738c', '26a0a9ee-1bb6-41ed-abf6-e400f536df52', '286dced8-402c-44a7-aeb9-afb21b70146b', '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5', '0822de92-e47d-4115-8074-1ffbf247ec1c', 'ace8e20b-d39e-4c7d-aec9-497def058fe8');

commit;
