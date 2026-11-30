-- Revisión del dominio 1.3 (imitación y copia): criterio y dirección en los
-- objetivos; ayudas de menos a más intrusiva, sin ayudas verbales que nombran la
-- respuesta en imitación motora y copia, y sin ayuda física en imitación vocal;
-- registro de las aproximaciones; concordancias; conjuntos en los programas que
-- no tenían; arreglos de ejemplos y del requisito de «Colorear».
begin;
create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 1 and d.numero = 3 and p.activo;

update programas_base set ayudas_posibles = $t$- Gestual: señalar la parte del cuerpo que debe moverse
- Visual: mostrar una imagen o pictograma del movimiento
- Modelado: repetir el modelo más despacio o de forma exagerada
- Física parcial: guiar levemente el brazo o la parte del cuerpo involucrada
- Física total: guiar completamente el cuerpo del alumno para realizar el movimiento (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Imitar un movimiento de motricidad gruesa$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la parte del cuerpo que debe moverse en cada paso
- Visual: mostrar imágenes o pictogramas de la secuencia de movimientos
- Modelado: repetir la secuencia completa más despacio o dividida en pasos más pequeños antes de unirla
- Física parcial: guiar levemente el brazo o la parte del cuerpo involucrada en cada paso
- Física total: guiar completamente el cuerpo del alumno para realizar cada movimiento de la secuencia$t$ where id = (select id from _p where nombre = $t$Imitar 2 o más Movimientos de Motricidad Gruesa$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el objeto o la parte del objeto con la que se hace la acción
- Visual: mostrar una imagen o pictograma de la acción con el objeto
- Modelado: repetir la acción más despacio o de forma exagerada
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para realizar la acción con el objeto$t$ where id = (select id from _p where nombre = $t$Imitar Movimientos con Objetos$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la parte de la mano o el material involucrado
- Visual: mostrar una imagen o pictograma del movimiento
- Modelado: repetir el modelo más despacio o de forma exagerada
- Física parcial: guiar levemente los dedos o la mano del alumno
- Física total: guiar completamente la mano del alumno para realizar el movimiento (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Imitar Movimientos de Motricidad Fina$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la parte del rostro involucrada en el movimiento
- Visual: usar el espejo para que el alumno observe su propia ejecución
- Modelado: repetir el movimiento más despacio o de forma exagerada
- Física parcial: guiar suavemente la parte del rostro involucrada, con precaución y solo si es apropiado$t$ where id = (select id from _p where nombre = $t$Imitar Movimientos Orofaciales$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la boca del terapeuta mientras se modela el sonido
- Visual: usar un espejo para que el alumno observe la posición de su boca, o mostrar la forma de la boca sin emitir sonido
- Modelado: repetir el sonido varias veces, más despacio, exagerando la apertura bucal$t$ where id = (select id from _p where nombre = $t$Imitar Vocales$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la boca del terapeuta mientras se modela el sonido
- Visual: usar un espejo para que el alumno observe la posición de su boca, o mostrar la forma de la boca sin emitir sonido
- Verbal parcial: dar solo el primer fonema de la sílaba
- Modelado: repetir la sílaba varias veces, más despacio, exagerando la articulación$t$ where id = (select id from _p where nombre = $t$Imitar Sílabas$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la imagen del animal mientras se modela el sonido
- Visual: mostrar la imagen del animal junto con un pictograma del sonido (si existe)
- Verbal parcial: dar solo el primer fonema del sonido
- Modelado: repetir el sonido varias veces, más despacio o exagerando la entonación$t$ where id = (select id from _p where nombre = $t$Imitar Sonidos de Animales$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar la boca del terapeuta o el objeto o imagen relacionado con la palabra
- Visual: mostrar la imagen u objeto correspondiente junto con el modelo
- Verbal parcial: dar solo la primera sílaba de la palabra
- Modelado: repetir la palabra varias veces, más despacio, separando las sílabas$t$ where id = (select id from _p where nombre = $t$Imitar Palabras$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el objeto o imagen relacionada con la frase
- Visual: mostrar la imagen correspondiente junto con el modelo
- Verbal parcial: dar solo la primera palabra o el primer segmento de la frase
- Modelado: repetir la frase varias veces, más despacio, segmentada por palabras$t$ where id = (select id from _p where nombre = $t$Imitar Frases y Oraciones$t$);
update programas_base set ayudas_posibles = $t$- Gestual: usar gestos asociados al volumen (manos alejándose para "fuerte", dedo en los labios para "suave")
- Visual: mostrar una imagen o icono que represente volumen alto o bajo
- Modelado: repetir el modelo exagerando aún más el contraste de volumen$t$ where id = (select id from _p where nombre = $t$Imitar Volumen Vocal$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Modelado: repetir el trazo más despacio o de forma exagerada
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar el trazo (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Imitar Trazos Básicos$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Modelado: repetir el trazo más despacio o de forma exagerada
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la figura (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Trazar Figuras Geométricas$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Modelado: repetir el trazo más despacio o de forma exagerada
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la letra (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Copiar Letras$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Modelado: repetir el trazo más despacio o de forma exagerada
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar el número (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Copiar Números$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar en el modelo la letra que toca escribir, el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o dos casillas marcadas en el papel para ubicar cada letra
- Modelado: repetir el trazo más despacio o de forma exagerada, letra por letra
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la sílaba (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Copiar Sílabas$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar en el modelo la letra que toca escribir o el punto de inicio del trazo
- Visual: dejar una guía punteada o casillas marcadas en el papel (una por letra), o tapar el resto del modelo para mostrar solo la sílaba que se está copiando
- Modelado: repetir el trazo más despacio o de forma exagerada, sílaba por sílaba
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la palabra (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Copiar Palabras Impresas$t$);
update programas_base set ayudas_posibles = $t$- Gestual: señalar en el modelo la zona y su color, y después el lápiz correspondiente
- Visual: resaltar el contorno o reducir los lápices disponibles a los del modelo
- Verbal parcial: orientar la mirada sin nombrar el color ("Mira el modelo...")
- Modelado: colorear una zona como ejemplo antes de que el alumno continúe
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para elegir el color y colorear (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Colorear Igual que el Modelo$t$);

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta,
  '(\r?\n)(\r?\n)Generalización \(sondas\)',
  '\1\2Aproximaciones: al principio refuerce también las aproximaciones, pero registre como «Lo hace» solo la respuesta que cumple el criterio del conjunto.\1\2Generalización (sondas)')
where id in (select id from _p) and instrucciones_terapeuta not like '%Aproximaciones: al principio%';

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, 'nunca entrenados, con la clave', 'nunca entrenadas, con la clave')
where id in (select id from _p) and nombre in ('Imitar Movimientos con Objetos', 'Imitar Sílabas', 'Imitar Palabras', 'Imitar Frases y Oraciones', 'Trazar Figuras Geométricas', 'Copiar Letras', 'Copiar Sílabas', 'Copiar Palabras Impresas');

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '(ver "Igualar Imágenes" del dominio 2.1)', '(ver "Igualar Imágenes y Objetos" del dominio 2.1)')
where id = (select id from _p where nombre = 'Colorear Igual que el Modelo');

update estimulos_base set nombre = 'Agitar un sonajero o una maraca' where nombre = 'Agitar una sonajero o maraca'
  and conjunto_id in (select c.id from conjuntos_estimulos_base c where c.programa_base_id in (select id from _p));
update estimulos_base set nombre = 'Decir su propio nombre en voz fuerte' where nombre = 'Decir su propio nombre alternando fuerte y suave'
  and conjunto_id in (select c.id from conjuntos_estimulos_base c where c.programa_base_id in (select id from _p));
insert into estimulos_base (conjunto_id, nombre, orden)
select e.conjunto_id, 'Decir su propio nombre en voz suave', e.orden + 1 from estimulos_base e
where e.nombre = 'Decir su propio nombre en voz fuerte'
  and e.conjunto_id in (select c.id from conjuntos_estimulos_base c where c.programa_base_id in (select id from _p))
  and not exists (select 1 from estimulos_base x where x.conjunto_id = e.conjunto_id and x.nombre = 'Decir su propio nombre en voz suave');

create temporary table _e(programa text, conjunto text, orden int, estimulos text[]) on commit drop;
insert into _e values
  ('Imitar un movimiento de motricidad gruesa', 'Movimientos 1', 1, array['Levantar los brazos', 'Aplaudir', 'Tocarse la cabeza']),
  ('Imitar un movimiento de motricidad gruesa', 'Movimientos 2', 2, array['Saltar', 'Pisar fuerte', 'Dar una vuelta']),
  ('Imitar 2 o más Movimientos de Motricidad Gruesa', '2 movimientos', 1, array['Levantar los brazos y aplaudir', 'Tocarse la cabeza y saltar', 'Pisar fuerte y dar una vuelta']),
  ('Imitar 2 o más Movimientos de Motricidad Gruesa', '3 movimientos', 2, array['Aplaudir, saltar y tocarse la cabeza', 'Levantar los brazos, pisar fuerte y aplaudir', 'Dar una vuelta, saltar y levantar los brazos']),
  ('Imitar Palabras', 'Palabras 1', 1, array['"Agua"', '"Pelota"', '"Mamá"']);
create temporary table _sin on commit drop as
select pr.id, pr.nombre from _p pr where not exists (select 1 from conjuntos_estimulos_base c where c.programa_base_id = pr.id);
with nuevos as (
  insert into conjuntos_estimulos_base (programa_base_id, nombre, orden)
  select s.id, e.conjunto, e.orden from _e e join _sin s on s.nombre = e.programa
  returning id, programa_base_id, nombre
)
insert into estimulos_base (conjunto_id, nombre, orden)
select n.id, x.nombre, x.orden from nuevos n join _sin s on s.id = n.programa_base_id
join _e e on e.programa = s.nombre and e.conjunto = n.nombre
cross join lateral unnest(e.estimulos) with ordinality as x(nombre, orden);

-- Escalones de la secuencia
update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Escalones: el programa ya trae un conjunto por escalón: «2 movimientos» y «3 movimientos», con secuencias como estímulos. Cuando domine un escalón, pase al siguiente; para secuencias más largas, añada un escalón en el PEI del alumno.$t$
where id = (select id from _p where nombre = 'Imitar 2 o más Movimientos de Motricidad Gruesa') and instrucciones_terapeuta not like '%Escalones: el programa ya trae%';
commit;
