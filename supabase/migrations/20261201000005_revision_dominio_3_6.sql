-- Revisión del dominio 3.6 (Jerarquía): criterio y dirección, ayudas de menos
-- a más intrusiva, materiales y ayudas de «Abstraer», referencias al nivel 2
-- reordenado, función común de los NUR unificada y sonda de línea base.
begin;
create temporary table _p on commit drop as
select p.id, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 3 and d.numero = 6 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con figuras geométricas dibujadas)
- Fuera de la tableta: objetos reales de distintos colores, formas y tamaños (bloques lógicos, botones, tapones) y dos o tres bandejas para clasificarlos$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otra muestra como ejemplo, diciendo la propiedad («este, porque es rojo como el tuyo»)$t$
where id = '1e1b60a2-ffe0-40e4-9a3a-045447a76347';

update programas_base set
  ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la opción correcta en la pantalla (solo como oyente)
- Visual: dibujar la categoría como un círculo con el miembro dentro y retirarlo antes de la pregunta
- Verbal parcial: repetir la pertenencia ("Toby es un perro") antes de la pregunta
- Modelado: el terapeuta responde primero con otra clase como ejemplo, diciendo por qué ("porque los perros ladran"; "no todos: solo Toby es blanco")$t$,
  materiales = replace(materiales, '«Responder a Preguntas sobre Características / Funciones» (2.4)', '«Responder a Preguntas sobre Características / Funciones de los Objetos» (2.7)'),
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'conoce las características y funciones de los objetos que se usan (dominio 2.3 y 2.4)', 'conoce las características y funciones de los objetos que se usan («Vincular Mutuamente Características / Funciones de los Objetos con sus Nombres», 2.3, y «Responder a Preguntas sobre Características / Funciones de los Objetos», 2.7)')
where id = 'cf000aaa-a6be-4633-8326-598b10628214';

update programas_base set
  ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar en el dibujo el nivel por el que se pregunta
- Visual: dibujar la red (círculos dentro de círculos, con la función de cada uno) y retirarla antes de la pregunta
- Verbal parcial: repetir la parte de la red por la que se pregunta
- Modelado: el terapeuta resuelve primero otra red en voz alta ("el TOL es un VUR y los VUR son NUR, así que…")$t$,
  instrucciones_terapeuta = replace(replace(instrucciones_terapeuta,
    '"Los NUR viven en las montañas. ¿Vive en las montañas el TOL?" (Sí)', '"Los NUR nunca hablan de noche. ¿Habla de noche el TOL?" (No: lo de los NUR pasa al TOL)'),
    'con todas las funciones de la red, "¿Qué tienen en común el TOL y el MEL?" (la de los NUR)', 'con todas las funciones de la red, "¿Qué tienen en común el TOL y el MEL?" (la de los NUR: nunca hablan de noche)')
where id = 'd8c82fed-e062-4b67-adb4-19419f3d7fc3';

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in (select id from _p where orden in (2, 3)) and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
