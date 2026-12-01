-- Revisión de los dominios 3.4 (Espaciales) y 3.5 (Temporales): criterio y
-- dirección, ayudas de menos a más intrusiva, materiales y ayudas de los
-- programas de abstracción y la sonda de línea base de la transformación.
begin;
create temporary table _p on commit drop as
select p.id, d.numero, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 3 and d.numero in (4, 5) and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

-- Vincular espaciales
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: indicar con las manos la posición (una encima de la otra)
- Visual: colocar brevemente las imágenes en la posición enunciada y retirarlas antes de la pregunta
- Verbal parcial: repetir la relación enunciada antes de la pregunta
- Modelado: el terapeuta responde primero con otra relación como ejemplo$t$ where id = 'cd41e8ff-6dfb-48a1-93e2-c819f5d5b4f4';
-- Redes espaciales
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: indicar con las manos los niveles (arriba, en medio, abajo)
- Visual: apilar o alinear brevemente las imágenes según las relaciones y retirarlas antes de la pregunta
- Verbal parcial: repetir las dos relaciones enunciadas antes de la pregunta
- Modelado: el terapeuta resuelve primero otra serie como ejemplo$t$ where id = 'bd3d1525-a938-46ab-8eba-4c0b86a7d083';
-- Vincular temporales
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar con la mano de izquierda a derecha para indicar el orden
- Visual: mostrar brevemente dos viñetas ordenadas y retirarlas antes de la pregunta
- Verbal parcial: repetir la relación enunciada antes de la pregunta
- Modelado: el terapeuta responde primero con otra relación como ejemplo$t$ where id = '88a4c9ae-e0ae-4782-8258-58da5dc925c8';
-- Redes temporales
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: contar con los dedos el orden de las acciones
- Visual: ordenar brevemente tres viñetas según las relaciones y retirarlas antes de la pregunta
- Verbal parcial: repetir las dos relaciones enunciadas antes de la pregunta
- Modelado: el terapeuta resuelve primero otra secuencia como ejemplo$t$ where id = '96790586-a478-41bc-82b1-c89c943bc05a';

-- Abstraer claves espaciales
update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con imágenes del banco)
- Fuera de la tableta: objetos reales y una caja, una mesa o una silla para colocarlos encima, debajo, dentro, fuera, delante, detrás, a la izquierda o a la derecha («Pon la pelota encima de la caja», «Toca el coche que está dentro»)$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otra escena como ejemplo$t$
where id = 'a57b144a-4652-4d27-9854-5e160dba9c5b';
-- Abstraer claves temporales
update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con imágenes del banco)
- Fuera de la tableta: dos o tres objetos que el terapeuta saca uno tras otro de una bolsa o caja, o acciones que hace delante del alumno (dar una palmada y después saltar), para preguntar «¿Qué salió (hice) antes?»; tarjetas de secuencias de dos o tres pasos$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Verbal parcial: repetir el orden en que salieron («Primero… y luego…») antes de la pregunta
- Modelado: el terapeuta responde primero con otro par como ejemplo$t$
where id = '444372a0-e02b-4406-b577-c468f7f60e65';

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in (select id from _p where orden in (2, 3)) and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
