-- Revisión del dominio 3.7 (Causales y condicionales): criterio y dirección,
-- ayudas de menos a más intrusiva, materiales y ayudas de «Abstraer», sonda de
-- línea base, «Antecedente ausente» junto a las reglas complejas y sin la
-- frase duplicada de las sondas de generalización.
begin;
create temporary table _p on commit drop as
select p.id, p.orden from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 3 and d.numero = 7 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set
  materiales = $t$- Tableta (la app genera los ensayos con viñetas de causa y efecto del banco)
- Fuera de la tableta: juguetes de causa y efecto (de botón y música, una torre de bloques para empujar, una vela para soplar, un globo para inflar) y tarjetas de antes y después$t$,
  ayudas_posibles = $t$- Gestual: señalar la opción correcta
- Visual: resaltar la opción correcta (también desde «Aprendizaje sin error», de mayor a menor)
- Modelado: el terapeuta provoca la causa de verdad con un juguete y lo dice («¿Ves? La empujo y se cae»), y vuelve al ensayo$t$
where id = 'cfff1375-643f-4040-a754-565ab5d073f1';

update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar en la pantalla la acción de la condición
- Visual: dibujar la condición y el consecuente unidos por una flecha y retirarlo antes de la pregunta
- Verbal parcial: repetir la regla enunciada antes de la pregunta
- Modelado: el terapeuta responde primero con otra regla como ejemplo$t$ where id = 'fec7320f-a472-4091-8833-29359edea527';
update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: contar con los dedos los eslabones de la cadena
- Visual: mostrar brevemente tres viñetas encadenadas con flechas y retirarlas antes de la pregunta
- Verbal parcial: repetir las dos relaciones enunciadas antes de la pregunta
- Modelado: el terapeuta resuelve primero otra cadena como ejemplo$t$ where id = 'b7c75964-3a99-428a-aa5c-af528d0456fa';
update programas_base set ayudas_posibles = $t$(Aplicables solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la imagen correcta en la pantalla
- Visual: dejar a la vista un cartel con las reglas (tarjeta → imagen) y retirarlo poco a poco
- Verbal parcial: repetir la regla de esa tarjeta ("Si sale la azul…")
- Modelado: el terapeuta sigue primero la regla con otra tarjeta$t$,
  instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones Condicionales" (dominio 3.7).

Seguir una regla nueva es responder a una red de relaciones que nunca se ha entrenado: la regla transforma la función de cada condición (O'Hora, Barnes-Holmes, Roche y Smeets, 2004; Tarbox et al., 2011, con niños con TEA y reglas «si… entonces»).

Fase 1 - Seguimiento de reglas nuevas (A → B):

1. Antes del bloque, diga las tres reglas del grupo una sola vez, sin práctica (las ve en «Revisión de grupos»: cada tarjeta con lo que manda): "Si sale la tarjeta azul, toca el perro; si sale la roja, toca la vaca; si sale la amarilla, toca el pato".
2. En la tableta salen las tarjetas en orden aleatorio ("Ha salido la tarjeta azul. ¿Qué tienes que tocar?"), sin repetir la regla. El alumno toca la imagen.
3. El primer bloque con un grupo nuevo, sin ayudas y sin reforzar diferencialmente, es la prueba principal: si alcanza el criterio, su conducta está bajo control de la regla y no de un entrenamiento directo (anótelo en las notas del bloque). Si no, continúe con refuerzo y ayudas hasta el criterio y pruebe después con el grupo siguiente de reglas nuevas.
4. Cambio de regla: los grupos pares usan los mismos estímulos con las reglas cambiadas. Dígalo antes del bloque ("Ahora cambia: si sale la azul, toca la vaca…"). Seguir la regla anterior indica insensibilidad al cambio de la regla.

Reglas más complejas (grupos 9 y 10), cuando el alumno sigue sin error las reglas simples y los cambios de regla:
- Grupo 9, con «si no»: "Si sale la azul, toca el gato; si sale la verde, toca el caballo; si no sale ni la azul ni la verde, toca la oveja." La tarjeta morada no se nombra nunca: el alumno tiene que derivar su respuesta del «si no» (el «no» lógico que también aparece en la falsa creencia, McHugh et al., 2004).
- Grupo 10, con dos condiciones: "Si la tarjeta es roja y tiene una estrella, toca el autobús; si es roja y tiene un círculo, toca la bicicleta; si es azul y tiene una estrella, toca el tren." Ni el color solo ni la figura sola deciden la respuesta: hay que atender a las dos.
Diga las tres reglas del grupo una sola vez antes del bloque, como en los demás grupos.

Antecedente ausente (grupo 11; Tarbox et al., 2011): diga la regla "Si sale la tarjeta azul, toca el perro; si sale la roja, toca la vaca. Si sale otra, no toques nada." Ante la tarjeta verde, la respuesta correcta es «No toco nada», que es una opción más en la pantalla. Así se comprueba que la conducta está bajo control de la condición y no de la tarjeta: en Tarbox et al. la mitad de los ensayos no cumplían la condición.

Fase 2 - Test de Vinculación Mutua (comprensión de la regla, B → A), sin entrenamiento directo: "¿Cuándo tienes que tocar el perro?" (el alumno toca la tarjeta). No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Generalización (sondas): reglas con otras condiciones y otras acciones, y reglas del aula y de casa.

La diferencia entre seguir una regla por quién la da y seguirla por las consecuencias que describe se trabaja en el dominio 4.4.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno toca la imagen; como hablante, dice qué tiene que hacer y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B ("Ha salido la tarjeta azul. ¿Qué tienes que tocar?"; la respuesta es B)
- Test de vínculo mutuo: B → A ("¿Cuándo tienes que tocar el perro?"; la respuesta es A)

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos de reglas nuevas como considere oportuno.

Registro: en este programa los datos se toman solo en la tableta. Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): reglas con acciones de verdad ("Si te enseño la tarjeta azul, aplaude; si te enseño la roja, salta"), con cambios de regla, y reglas del aula y de casa ("Si terminas la ficha, puedes coger un cuento").

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.

Decir por qué (Tarbox et al., 2011, experimento 2): como hablante, después de cada respuesta pregunte "¿Por qué?" y espere la justificación con la regla: "Porque ha salido la azul y la regla dice que con la azul toco el perro"; "Es verde, así que no toco nada". Anótelo con «+ Ensayo de control» (no cuenta para el dominio). Si el alumno responde bien pero no sabe decir por qué, puede estar siguiendo la tarjeta sin la regla: modele la justificación y pídasela de nuevo.$t$ where id = '14601bff-b36e-4863-b4d9-8422fbe63f43';

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta,
  ' Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.', '')
where id in ('fec7320f-a472-4091-8833-29359edea527', 'b7c75964-3a99-428a-aa5c-af528d0456fa');

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in (select id from _p where orden in (2, 3)) and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
