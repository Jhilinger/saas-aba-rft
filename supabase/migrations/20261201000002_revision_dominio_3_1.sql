-- Revisión del dominio 3.1 (Oposición): criterio y dirección en los objetivos,
-- ayudas de menos a más intrusiva, materiales y ayudas de «Abstraer», la misma
-- consigna con objetos reales que en la tableta («Toca el contrario») y la sonda
-- de línea base de la transformación en las instrucciones.
begin;
create temporary table _p on commit drop as
select p.id, p.nombre, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 3 and d.numero = 1 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con imágenes del banco)
- Fuera de la tableta: objetos reales con dos estados contrarios (una caja que se abre y se cierra, un vaso lleno y uno vacío, una linterna encendida y apagada)$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta toca primero la respuesta con otro par como ejemplo$t$,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'pida «Dame el contrario» con objetos reales', 'pida «Toca el contrario» con objetos reales (la misma clave que en la tableta)')
where id in (select id from _p where orden = 1);

update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar en la pantalla el estímulo por el que se pregunta
- Visual: dibujar los dos estímulos unidos por una flecha rotulada "contrario" y retirarla antes de la pregunta
- Verbal parcial: repetir la relación antes de la pregunta
- Modelado: el terapeuta responde primero con otra pareja como ejemplo$t$
where id in (select id from _p where orden = 2);

update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar en la pantalla el estímulo por el que se pregunta
- Visual: dibujar la red con flechas rotuladas "contrario" y retirarla antes de la pregunta
- Verbal parcial: repetir la función de A y las relaciones de oposición
- Modelado: el terapeuta resuelve primero otra red como ejemplo$t$
where id in (select id from _p where orden = 3);

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in (select id from _p where orden in (2, 3)) and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
