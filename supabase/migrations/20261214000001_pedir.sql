-- Un programa por operante (decidido con el usuario el 2026-12-14): «Pedir» (2.3) sustituye a los
-- seis programas de Mandos. Las fases cambian la operación motivadora y lo que se consigue: elegir
-- (escalones de 2, 3 y 4 opciones), pedir lo que ve, lo que falta, acciones y ayuda, rechazar,
-- pedir información (Sundberg y otros, 2002), pedir permiso y generalización.
-- Las copias que ya están en los PEI no se tocan.
begin;

insert into modelos_banco (banco, fase, nombre, orden)
select b, f, n, o from (values
  -- Elegir: tipos de opciones que se presentan juntas (se usan 3)
  ('pedir', 'elegir', $t$Comida$t$, 1),
  ('pedir', 'elegir', $t$Juguetes$t$, 2),
  ('pedir', 'elegir', $t$Actividades$t$, 3),
  ('pedir', 'elegir', $t$Cuentos$t$, 4),
  ('pedir', 'elegir', $t$Canciones$t$, 5),
  -- Pedir lo que ve: a la vista y fuera de su alcance
  ('pedir', 'pedirVe', $t$Comida preferida en un bote transparente$t$, 1),
  ('pedir', 'pedirVe', $t$Bebida en la mesa del adulto$t$, 2),
  ('pedir', 'pedirVe', $t$Juguete preferido en una estantería$t$, 3),
  ('pedir', 'pedirVe', $t$Pompas de jabón en la mano del adulto$t$, 4),
  ('pedir', 'pedirVe', $t$Pelota$t$, 5),
  ('pedir', 'pedirVe', $t$Coche de juguete$t$, 6),
  ('pedir', 'pedirVe', $t$Cuento$t$, 7),
  ('pedir', 'pedirVe', $t$Globo$t$, 8),
  ('pedir', 'pedirVe', $t$Plastilina$t$, 9),
  ('pedir', 'pedirVe', $t$Pegatinas$t$, 10),
  ('pedir', 'pedirVe', $t$Muñeco o peluche$t$, 11),
  ('pedir', 'pedirVe', $t$Tableta o música$t$, 12),
  ('pedir', 'pedirVe', $t$Fruta cortada$t$, 13),
  ('pedir', 'pedirVe', $t$Bloques de construcción$t$, 14),
  -- Pedir lo que falta: una actividad que quiere sin algo imprescindible (fuera de su vista)
  ('pedir', 'pedirFalta', $t$Yogur sin cuchara$t$, 1),
  ('pedir', 'pedirFalta', $t$Dibujo sin lápiz o pintura$t$, 2),
  ('pedir', 'pedirFalta', $t$Puzle con una pieza que falta$t$, 3),
  ('pedir', 'pedirFalta', $t$Pompas sin el aro$t$, 4),
  ('pedir', 'pedirFalta', $t$Zumo sin pajita o vaso$t$, 5),
  ('pedir', 'pedirFalta', $t$Juguete a pilas sin pilas$t$, 6),
  ('pedir', 'pedirFalta', $t$Recortar sin tijeras$t$, 7),
  ('pedir', 'pedirFalta', $t$Pegar sin pegamento$t$, 8),
  ('pedir', 'pedirFalta', $t$Ensartar sin cordón$t$, 9),
  ('pedir', 'pedirFalta', $t$Torre sin bloques suficientes$t$, 10),
  ('pedir', 'pedirFalta', $t$Ponerse el abrigo sin el abrigo a mano$t$, 11),
  ('pedir', 'pedirFalta', $t$Juego de mesa sin el dado$t$, 12),
  -- Pedir acciones y ayuda: no puede solo
  ('pedir', 'pedirAccion', $t$Bote con tapa apretada$t$, 1),
  ('pedir', 'pedirAccion', $t$Preferido en un sitio alto$t$, 2),
  ('pedir', 'pedirAccion', $t$Juguete de cuerda parado$t$, 3),
  ('pedir', 'pedirAccion', $t$Columpio que se para$t$, 4),
  ('pedir', 'pedirAccion', $t$Envoltorio difícil de abrir$t$, 5),
  ('pedir', 'pedirAccion', $t$Puerta cerrada hacia algo que quiere$t$, 6),
  ('pedir', 'pedirAccion', $t$Cosquillas o juego físico que se acaba$t$, 7),
  ('pedir', 'pedirAccion', $t$Globo que hay que inflar$t$, 8),
  ('pedir', 'pedirAccion', $t$Grifo que no alcanza$t$, 9),
  ('pedir', 'pedirAccion', $t$Cremallera atascada$t$, 10),
  ('pedir', 'pedirAccion', $t$Canción que se para a la mitad$t$, 11),
  ('pedir', 'pedirAccion', $t$Pelota que rueda lejos$t$, 12),
  -- Rechazar: solo situaciones evitables y poco molestas
  ('pedir', 'rechazar', $t$Alimento que no le gusta$t$, 1),
  ('pedir', 'rechazar', $t$Juego que no le interesa$t$, 2),
  ('pedir', 'rechazar', $t$Sonido algo molesto$t$, 3),
  ('pedir', 'rechazar', $t$Cosquillas cuando no quiere$t$, 4),
  ('pedir', 'rechazar', $t$Juguete que no le gusta$t$, 5),
  ('pedir', 'rechazar', $t$Canción que no le gusta$t$, 6),
  ('pedir', 'rechazar', $t$Bebida que no le gusta$t$, 7),
  ('pedir', 'rechazar', $t$Ponerle una gorra o un disfraz$t$, 8),
  ('pedir', 'rechazar', $t$Cambiar de actividad cuando está jugando$t$, 9),
  ('pedir', 'rechazar', $t$Luz fuerte o persiana subida$t$, 10),
  ('pedir', 'rechazar', $t$Que le cojan de la mano$t$, 11),
  ('pedir', 'rechazar', $t$Más comida cuando ya no quiere$t$, 12),
  -- Pedir información: «¿Dónde está?», «¿Qué es?», «¿Quién lo tiene?» mezclados
  ('pedir', 'pedirInfo', $t$¿Dónde está? Su preferido escondido en una de tres cajas$t$, 1),
  ('pedir', 'pedirInfo', $t$¿Qué es? Una bolsa cerrada con algo que suena$t$, 2),
  ('pedir', 'pedirInfo', $t$¿Quién lo tiene? Otra persona guarda su juguete$t$, 3),
  ('pedir', 'pedirInfo', $t$¿Dónde está? Falta una pieza que se ha guardado$t$, 4),
  ('pedir', 'pedirInfo', $t$¿Qué es? Una caja de regalo envuelta$t$, 5),
  ('pedir', 'pedirInfo', $t$¿Quién lo tiene? Un compañero tiene la pelota$t$, 6),
  ('pedir', 'pedirInfo', $t$¿Dónde está? Le dicen «Tu galleta está escondida»$t$, 7),
  ('pedir', 'pedirInfo', $t$¿Qué es? Un dibujo tapado que se destapa a trozos$t$, 8),
  ('pedir', 'pedirInfo', $t$¿Quién lo tiene? Dos adultos con las manos a la espalda$t$, 9),
  ('pedir', 'pedirInfo', $t$¿Dónde está? Su abrigo no está en la percha$t$, 10),
  ('pedir', 'pedirInfo', $t$¿Qué es? Un objeto que no conoce$t$, 11),
  ('pedir', 'pedirInfo', $t$¿Quién lo tiene? Falta un juguete de la caja$t$, 12),
  -- Pedir permiso: lo que, por norma del contexto, requiere permiso
  ('pedir', 'permiso', $t$Juguete de otra persona$t$, 1),
  ('pedir', 'permiso', $t$Material del terapeuta$t$, 2),
  ('pedir', 'permiso', $t$Salir del aula o del espacio$t$, 3),
  ('pedir', 'permiso', $t$Comida de la mesa del adulto$t$, 4),
  ('pedir', 'permiso', $t$Usar la tableta o el móvil$t$, 5),
  ('pedir', 'permiso', $t$Abrir un armario o un cajón$t$, 6),
  ('pedir', 'permiso', $t$Ir al baño$t$, 7),
  ('pedir', 'permiso', $t$Sentarse en la silla del adulto$t$, 8),
  ('pedir', 'permiso', $t$Coger el bolso o la mochila de otro$t$, 9),
  ('pedir', 'permiso', $t$Encender la luz o la música$t$, 10),
  ('pedir', 'permiso', $t$Unirse al juego de otros niños$t$, 11),
  ('pedir', 'permiso', $t$Tocar algo del escaparate o la estantería$t$, 12)
) as x(b, f, n, o)
where not exists (select 1 from modelos_banco where banco = 'pedir');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83', 'Pedir', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno pide lo que quiere o necesita sin que se le pregunte, con palabra, signo o pictograma: elige entre opciones, pide lo que ve, lo que le falta para seguir, acciones y ayuda, rechaza lo que no quiere, pide información («¿Dónde está?», «¿Qué es?», «¿Quién lo tiene?») y pide permiso, en situaciones nuevas y con personas distintas. Es un solo operante (el mando): lo que cambia de una fase a otra es la operación motivadora y lo que consigue.$t$,
  $t$- Objetos, comida y actividades preferidos (evaluación de preferencias), a la vista y fuera de su alcance.
- Actividades a las que les falta algo imprescindible y tareas que no puede hacer solo (y otras que sí, para el contraste).
- Cosas poco preferidas y evitables, nunca muy molestas.
- Cajas, bolsas y escondites para pedir información.
- Tarjetas o pictogramas si el alumno los usa.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre.
1. Elegir, por escalones: 2, 3 y 4 opciones («¿Cuál quieres?»; cualquier elección vale).
2. Pedir lo que ve.
3. Pedir lo que falta.
4. Pedir acciones y ayuda (con ensayos de contraste, sin registrar).
5. Rechazar (solo situaciones evitables).
6. Pedir información: «¿Dónde está?», «¿Qué es?», «¿Quién lo tiene?», mezclados.
7. Pedir permiso (con contraste de cosas de libre acceso, sin registrar).
8. Otra persona y otro sitio.
De la 2 a la 7, cada fase empieza con un sondeo de 5 situaciones nuevas (con 4 de 5, se supera); si no, se enseñan 3 y se vuelve a sondear con otras. Prepare la situación y espere sin preguntar «¿Qué quieres?». Si no pide, dé el modelo directo (sin «Di…») y retírelo por demora: 0 s, 2 s, 4 s. Entregue enseguida lo que pide y no anticipe la petición. Cuando la petición de una palabra sea estable, acepte y modele formas más largas («Quiero galleta», «Ayúdame a abrir»).$t$,
  $t$- Modelo directo de la petición, retirado por demora (0 s, 2 s, 4 s)
- Sonido inicial o primera sílaba
- Gesto: señalar la cosa o tender la mano
- Pictograma o signo, retirándolo cuando pida de otra forma
- Dos personas: otro adulto, detrás o al lado, pide delante del alumno.$t$
from dominios_curriculo d where d.nivel = 2 and d.numero = 3
and not exists (select 1 from programas_base where id = 'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83');

create temp table _antiguos on commit drop as
select p.id from programas_base p
where p.id in ('d572c53c-27a7-43a1-a334-e3560342f4b9', '41895321-c772-4704-a90c-1088dc4191e6', '7358539e-2daa-49f6-88c4-0fc4f3b431ff',
               'e103eaa0-dbfc-4259-85a6-2e7bf22fbfcd', 'bc99b7ea-6b6a-4ab3-bf0d-13f1aa993f75', '0c05bb8f-c403-482e-8fee-702390ed0bae');

insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, 'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83'::uuid from requisitos_programa r join _antiguos a on a.id = r.requisito_id
where r.programa_base_id not in (select id from _antiguos)
on conflict do nothing;

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct e.item_id, 'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83'::uuid from evaluacion_item_programas e join _antiguos a on a.id = e.programa_base_id
on conflict do nothing;
delete from evaluacion_item_programas where programa_base_id in (select id from _antiguos);

delete from requisitos_programa where requisito_id in (select id from _antiguos) or programa_base_id in (select id from _antiguos);
update programas_base set activo = false where id in (select id from _antiguos);

commit;
