-- Revisión de los dominios 3.2 (Comparación) y 3.3 (Distinción): criterio y
-- dirección, ayudas de menos a más intrusiva, materiales y ayudas de los
-- programas de abstracción, «Toca el igual / el diferente» con objetos reales
-- y la sonda de línea base de la transformación en las instrucciones.
begin;
create temporary table _p on commit drop as
select p.id, d.numero, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 3 and d.numero in (2, 3) and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar el personaje correcto
- Visual: mostrar brevemente un dibujo en el que el tamaño o la posición reflejen la relación, y retirarlo antes de la pregunta
- Verbal parcial: repetir la relación enunciada antes de la pregunta
- Modelado: el terapeuta responde primero con otra pareja como ejemplo$t$ where id = '49656bc1-e105-4b5d-83c8-80164754d563';
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar el personaje correcto
- Visual: ordenar brevemente las tres imágenes en fila según la relación y retirarlas antes de la pregunta
- Verbal parcial: repetir las dos relaciones enunciadas antes de la pregunta
- Modelado: el terapeuta resuelve primero otra serie como ejemplo$t$ where id = 'f9392dd6-ffd1-483a-9469-15bb9cbd83b9';
update programas_base set ayudas_posibles = $t$(Aplicables en el entrenamiento; en el test, solo después de un primer bloque sin ayudas que no alcance el criterio)

- Gestual: señalar en la recta numérica dónde está cada número
- Visual: una recta numérica a la vista
- Verbal parcial: contar en voz alta hasta el número más grande
- Modelado: el terapeuta responde primero con otra pareja$t$ where id = 'f57a0f8f-1ebe-4b02-8de2-1cd0f48711c8';
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar las opciones de respuesta en la pantalla
- Visual: dibujar la red con signos = y ≠ entre los estímulos y retirarla antes de la pregunta
- Verbal parcial: repetir las dos relaciones enunciadas antes de la pregunta
- Modelado: el terapeuta resuelve primero otra red como ejemplo, explicando por qué "no se sabe"$t$ where id = '9d55d604-fd35-4e20-b03b-00747db12eef';
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la opción correcta en la pantalla (solo como oyente)
- Visual: dibujar los dos objetos unidos por = o ≠ y retirarlo antes de la pregunta
- Verbal parcial: repetir la relación y la dimensión antes de la pregunta
- Modelado: el terapeuta responde primero con otra pareja como ejemplo$t$ where id = '42c87ab1-0b34-47b9-a4c7-2ac059fa40fa';

update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con imágenes del banco)
- Fuera de la tableta: objetos reales que se comparan (botellas con distinta cantidad de agua, lápices de distinta longitud, torres de bloques)$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otro par como ejemplo$t$
where id in (select id from _p where numero = 2 and orden = 1);

update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con imágenes del banco)
- Fuera de la tableta: objetos reales iguales y diferentes (dos pelotas iguales y una distinta, calcetines por pares)$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otro par como ejemplo$t$,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'pida con objetos reales «Dame el igual» y «Dame el diferente»', 'pida con objetos reales «Toca el igual» y «Toca el diferente» (las mismas claves que en la tableta)')
where id in (select id from _p where numero = 3 and orden = 1);

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in (select id from _p where orden in (2, 3)) and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
