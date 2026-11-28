-- Nuevo dominio 2.2 «Vinculación Mutua» (Luciano et al., 2009, apartado 6.1.2: control relacional con
-- estímulos arbitrarios; el naming es un caso de coordinación pero no es necesario para la
-- bidireccionalidad, Luciano, Gómez-Becerra y Rodríguez-Valverde, 2007). Dos programas: emparejar figuras
-- sin nombre (A → B entrenado, B → A derivado; grupos puente con desvanecimiento y bloque mixto) y la
-- coordinación dicha con palabras («Un daxi es una pelota», como en Luciano: primero «es»), con
-- transformación de funciones Sí/No. El antiguo 2.2 pasa a 2.3 «Vinculación Mutua (Naming)», el 2.3 a 2.4
-- y el 2.4 a 2.5: se renumeran el área de los programas, las menciones en los textos, el resultado de
-- las entrevistas y la entrevista (en el código).
begin;

-- 1. Renumerar (en dos pasos por la clave única nivel+número) y crear el dominio; solo si aún no existe
update dominios_curriculo set numero = numero + 10 where nivel = 2 and numero >= 2 and not exists (select 1 from dominios_curriculo where nivel = 2 and nombre = 'Vinculación Mutua');
update dominios_curriculo set numero = numero - 9 where nivel = 2 and numero >= 12 and not exists (select 1 from dominios_curriculo where nivel = 2 and nombre = 'Vinculación Mutua');
update dominios_curriculo set nombre = 'Vinculación Mutua (Naming)' where nivel = 2 and numero = 3 and not exists (select 1 from dominios_curriculo where nivel = 2 and nombre = 'Vinculación Mutua');

-- 2. Resultado de las entrevistas ya hechas (códigos de texto)
update entrevistas_iniciales set dominio_recomendado = case dominio_recomendado when '2.2' then '2.3' when '2.3' then '2.4' when '2.4' then '2.5' else dominio_recomendado end
where dominio_recomendado in ('2.2', '2.3', '2.4') and not exists (select 1 from dominios_curriculo where nivel = 2 and nombre = 'Vinculación Mutua');
update entrevistas_iniciales set lagunas = (select array_agg(case x when '2.2' then '2.3' when '2.3' then '2.4' when '2.4' then '2.5' else x end order by o) from unnest(lagunas) with ordinality u(x, o))
where lagunas && array['2.2', '2.3', '2.4'] and not exists (select 1 from dominios_curriculo where nivel = 2 and nombre = 'Vinculación Mutua');

-- El dominio nuevo, después de mover los códigos
insert into dominios_curriculo (nivel, numero, nombre) select 2, 2, 'Vinculación Mutua'
where not exists (select 1 from dominios_curriculo where nivel = 2 and numero = 2);

-- 3. Menciones a los dominios en los textos (no las «Figura 2.2»)
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno sigue instrucciones directas (ver "Seguir una Instrucción que Implica una Acción" del dominio 2.3) y responde a preguntas sí/no (ver "Responder Sí o No" del dominio 1.4).

Por qué se hace así: no hay estudios RFT específicos sobre peticiones indirectas. Desde la teoría, una petición indirecta es una transformación de funciones por el contexto: la forma de pregunta («¿Me pasas la sal?») no controla la respuesta («sí»); la controla la función de la frase en esa situación (el contexto funcional). Por eso se presenta siempre en una situación real y la respuesta literal se registra como error típico.

Fase 1 - Entrenamiento directo (enunciado → función):

1. En situaciones naturales o representadas, diga el enunciado indirecto (ej. "¿Me pasas la sal?") y registre si el alumno responde a su función (pasa la sal).
2. Registre como incorrecta la respuesta solo literal ("Sí" sin pasar la sal; "Sí, tengo" sin decir la hora).
3. Intercale preguntas que sí son literales (ej. "¿Sabes montar en bici?"), en las que la respuesta correcta es "sí" o "no", para que el alumno no responda a todo con una acción.
4. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (función → enunciado), sin entrenamiento directo:

1. Plantee la necesidad y pida la petición (ej. "Quieres que alguien te pase la sal. ¿Cómo se lo pides de forma educada?").
2. Registre como correcta cualquier petición indirecta adecuada ("¿Me pasas la sal?", "¿Puedes darme la sal?").
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Generalización (sondas): peticiones indirectas de otras personas en contextos naturales (comida familiar, aula).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B (enunciado → función)
- Test de vínculo mutuo: B → A (función → petición formulada por el alumno)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'af52079a-c6f1-451a-b634-cef67e0affce';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales Causales" (dominio 3.7), conoce el vocabulario de las causas y los efectos de cada clase (ej. nombra "lluvia" y "paraguas"; ver programas del dominio 2.3) y responde a preguntas "¿Qué…?" sencillas.

Opciones de respuesta: en la tableta, las opciones son la causa, el efecto y un tercer elemento de otra clase del grupo con el mismo papel que la respuesta (ej. ante "¿Por qué abrimos el paraguas?": «Llueve», «Abrimos el paraguas», «Tenemos sueño»); el alumno elige uno. Elegir el efecto ante "¿Por qué…?" indica que repite lo oído; elegir otra causa, que no relaciona esa causa con ese efecto.

Fase 1 - Entrenamiento directo (causa → efecto):

1. Presente la causa y pregunte por su consecuencia (ej. "Si llueve, ¿qué hacemos?"; en la mitad de las clases, "Cuando llueve, ¿qué hacemos?").
2. Refuerce las respuestas correctas ("Abrimos el paraguas") hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua causal (efecto → causa), sin entrenamiento directo:

1. Presente el efecto y pregunte por la causa (ej. "¿Por qué abrimos el paraguas?"), sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno indica la causa sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua causal.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Nota: son situaciones cotidianas, por lo que el alumno puede haber aprendido ya la dirección del test fuera de las sesiones. Considere la relación DERIVADA solo si esa dirección no se ha enseñado antes; si lo sabe por su historia, anótelo en las notas del bloque.

Fase 3 - Generalización:

1. Pruebe la respuesta con causas y efectos no entrenados en este programa, incluyendo situaciones reales del momento (ej. "¿Por qué te pones el abrigo?" al salir a la calle), ya con respuesta oral libre ("Porque hace frío").
2. Varíe la forma de la pregunta ("¿Por qué…?", "¿Para qué…?" cuando proceda) y la persona que pregunta para promover generalización.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("Si llueve, ¿qué hacemos?"; la respuesta es el efecto)
- Test de vínculo mutuo: B → A ("¿Por qué abrimos el paraguas?"; la respuesta es la causa)
Las sondas de generalización (situaciones reales nuevas) se registran en B → A, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'e627eab2-c9e7-4d99-938a-870ec202cf53';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Comprender Metáforas Simples" (dominio 4.2) y lee oraciones (ver "Leer Oraciones y Textos" del dominio 2.4).

Por qué se hace así: las expresiones hechas son metáforas que ya no se reconocen como tales («metáforas muertas»: Skinner, 1957; Ruiz y Luciano, 2012). Se aprenden casi como vocabulario, pero entenderlas como metáforas ayuda a recordarlas y a deducir las nuevas; por eso van después de «Comprender Metáforas Simples» y con el mismo formato. No hay estudios RFT específicos sobre frases hechas; que las más transparentes (en las que la imagen ayuda) y las más familiares se entiendan antes viene de la investigación sobre el desarrollo del lenguaje figurado, y por eso los grupos van de más transparentes a más opacas.

Fase 1 - Entrenamiento: diga la frase y «¿Qué quiere decir?» con las tres opciones de la clase. Elegir la trampa literal indica respuesta literal (anótelo en las notas del bloque). Ayuda (análisis de rasgos, Persicke et al., 2012): «¿Qué pasaría si fuera de verdad? (si estás en las nubes de verdad, no ves lo que pasa aquí abajo) ¿Qué le pasa al niño? ¿En qué se parecen?».

Fase 2 - Test de Vinculación Mutua, sin entrenamiento: diga el significado y pida la frase, con las del grupo como opciones.

Fase 3 - Transformación de funciones, sin ayudas: una situación nueva en la que hay que aplicarla.

Generalización: frases y refranes en cuentos, conversaciones y situaciones reales; pida al alumno que diga cuándo usaría cada uno.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (frase → significado)
- Test de vínculo mutuo: B → A (significado → frase)
- Transformación de funciones: A → B (situación nueva)$t$ where id = 'b124fbc9-592e-4f69-b38d-05a07b5f048f';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno nombra los objetos A y responde correctamente a preguntas sobre sus funciones y características en presencia del objeto (ver programas de Funciones de los Objetos y Características de los dominios 2.3 y 2.4). Los estímulos B deben ser nuevos para el alumno y no tener ninguna función previa.

Fase 1 - Entrenamiento directo (A → B):

1. Presente el objeto A como muestra y los estímulos B como comparaciones, y dé la instrucción "Toca el igual" (o "Pon con el igual" si el alumno coloca la tarjeta) (ej. muestra: coche; comparaciones: #, ¬, RET).
2. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo:

1. Presente el estímulo B como muestra y los objetos A como comparaciones (ej. muestra: #; comparaciones: coche, pelota, sol), con la instrucción "Toca el igual".
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno selecciona correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa antes de pasar a la Fase 3.

Fase 3 - Test de Transformación de Funciones (solo con estímulos B), sin entrenamiento directo:

1. Retire todos los objetos A del campo visual.
2. Presente los estímulos B del grupo junto al estímulo distractor no entrenado y pregunte por funciones o características de los objetos A con los que fueron vinculados. Escriba en cada ensayo la pregunta realizada.
   Ejemplos de preguntas:
   - Grupo 1: "Señala el que sirve para viajar" (coche → Figura 1.1), "¿Cuál sirve para jugar?" (pelota → Figura 1.2), "¿Cuál sale de día?" (sol → RET)
   - Grupo 2: "¿Cuál se come?" (manzana → APFEL), "¿Cuál ladra?" (perro → HUND), "¿Cuál nos ponemos en los pies?" (zapato → SCHUH)
   - Grupo 3: "¿Cuál sirve para dormir?" (cama → Figura 3.1), "¿Cuál corta?" (tijeras → Figura 3.2), "¿Cuál vive en el agua?" (pez → Figura 3.3)
3. Varíe el tipo de pregunta (funciones, características, lugar, acciones) y no repita siempre la misma pregunta para cada estímulo.
4. Realice el primer bloque sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, se considera evidencia de transformación de funciones (DERIVADA): el estímulo arbitrario ha adquirido funciones del objeto sin haberlas entrenado.
5. Si no lo alcanza, revise que el alumno domine las funciones de A en presencia del objeto. Puede entonces enseñar la transformación con ayudas; en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar la categoría de los objetos A y el tipo de estímulo B.
2. El repertorio se considera generalizado cuando el alumno supera el Test de Vinculación Mutua y el Test de Transformación de Funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B de ese grupo.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
- Transformación de funciones: posición conocida A → posición desconocida B
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'b5b9b7ac-d631-433d-9f31-020dff3136c7';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones Apetitivas a Estímulos Arbitrarios" del dominio 2.5. Evaluación de preferencias actualizada; el alumno elige de forma consistente los estímulos preferidos frente a los no preferidos cuando se le presentan los objetos reales. Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Presente los estímulos C del grupo junto al distractor no entrenado y pida al alumno que elija: "¿Cuál quieres?" o "Elige uno" en las clases de estímulos preferidos, y "¿Cuál no quieres?" en la clase del estímulo no preferido. Escriba en cada ensayo la pregunta realizada.
3. No entregue el reforzador como consecuencia de la elección durante el test: hacerlo reforzaría directamente la respuesta al estímulo C.
4. Se considera correcta la elección del estímulo C vinculado al estímulo A por el que se pregunta. En la app, el distractor de cada grupo es la clase «Distractor»: solo aparece como opción en el test de transformación y nunca se entrena ni se relaciona con A.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Seguimiento: repita el test de transformación unos días después del primero, como sonda de mantenimiento. En las redes de tres miembros, la función transferida a C suele ser menos estable que si se relacionara directamente con A (efecto de la distancia nodal); si se pierde, haga un bloque de mantenimiento de A–B y B–C antes de volver a probar.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '1ad108c9-e1e9-4875-b6ed-67080bed9051';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones de Objetos Conocidos a Estímulos Arbitrarios" del dominio 2.5. El alumno nombra los objetos A y responde a preguntas sobre sus funciones y características en presencia del objeto. Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Presente los estímulos C del grupo junto al distractor no entrenado y pregunte por funciones o características de los objetos A. Escriba en cada ensayo la pregunta realizada.
   Ejemplos de preguntas:
   - Grupo 1: "Señala el que sirve para viajar" (coche → BIRO), "¿Cuál sirve para jugar?" (pelota → TASU), "¿Cuál sale de día?" (sol → NEMU)
   - Grupo 2: "¿Cuál maúlla?" (gato → Figura 2.1), "¿Cuál sirve para beber?" (vaso → Figura 2.2), "¿Con cuál comemos la sopa?" (cuchara → Figura 2.3)
3. Varíe el tipo de pregunta (funciones, características, lugar, acciones) y no repita siempre la misma pregunta para cada estímulo.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Seguimiento: repita el test de transformación unos días después del primero, como sonda de mantenimiento. En las redes de tres miembros, la función transferida a C suele ser menos estable que si se relacionara directamente con A (efecto de la distancia nodal); si se pierde, haga un bloque de mantenimiento de A–B y B–C antes de volver a probar.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'db142ea8-dae8-4f30-8456-4fd050fbc8db';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones de Evitación a Estímulos Arbitrarios" del dominio 2.5. Ante las imágenes A, el alumno ya responde "no se toca", "quema" o "peligro" en los estímulos peligrosos, y "se puede jugar" en el estímulo seguro. Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Presente los estímulos C del grupo junto al distractor no entrenado y pregunte por la función de evitación o seguridad de los estímulos A (ej. "¿Cuál no se toca?", "¿Cuál quema?", "¿Cuál es peligroso?", "¿Con cuál podemos jugar?"). Escriba en cada ensayo la pregunta realizada.
3. Mida exclusivamente respuestas verbales o de selección. No exponga nunca al alumno a estímulos realmente aversivos ni provoque malestar para comprobar la evitación.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Seguimiento: repita el test de transformación unos días después del primero, como sonda de mantenimiento. En las redes de tres miembros, la función transferida a C suele ser menos estable que si se relacionara directamente con A (efecto de la distancia nodal); si se pierde, haga un bloque de mantenimiento de A–B y B–C antes de volver a probar.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '79bbeb56-6784-40d2-be29-f8e50107ba56';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Comprender Expresiones Hechas" (dominio 4.2), completa refranes (ver "Completar Frases y Refranes" del dominio 1.4) y lee oraciones (ver "Leer Oraciones y Textos" del dominio 2.4).

Por qué se hace así: un refrán es una analogía que lleva una regla: relaciona una situación concreta («al mal tiempo») con todas las que comparten la misma relación y dice qué hacer en ellas (Stewart, Barnes-Holmes, Hayes y Lipkens, 2001; Ruiz y Luciano, 2012). Por eso la transformación consiste en reconocer qué refrán encaja con una situación nueva. No hay estudios RFT específicos sobre refranes.

Fase 1 - Entrenamiento: diga la frase y «¿Qué quiere decir?» con las tres opciones de la clase. Elegir la trampa literal indica respuesta literal (anótelo en las notas del bloque). Ayuda: «¿Qué dice el refrán si fuera de verdad? ¿Qué quiere decir para cualquier situación? ¿Qué pasa en esta situación? ¿Se parece?».

Fase 2 - Test de Vinculación Mutua, sin entrenamiento: diga el significado y pida la frase, con las del grupo como opciones.

Fase 3 - Transformación de funciones, sin ayudas: una situación nueva en la que hay que aplicarla.

Generalización: frases y refranes en cuentos, conversaciones y situaciones reales; pida al alumno que diga cuándo usaría cada uno.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (frase → significado)
- Test de vínculo mutuo: B → A (significado → frase)
- Transformación de funciones: A → B (situación nueva)$t$ where id = 'c1e79d52-9985-4439-b3d1-e217dfe53f74';
update programas_base set materiales = $t$Grupos de 3 (o más) clases con 2 miembros:

A: Imágenes de expresiones faciales de emociones (ver "Vincular Mutuamente Emociones con sus Nombres" del dominio 2.3)
B: Estímulos arbitrarios desconocidos para el alumno (símbolos, grupos de letras sin significado), impresos en tarjetas del mismo tamaño, color y tipografía

Por cada grupo, un estímulo arbitrario adicional no entrenado, del mismo tipo que los del grupo, como distractor en el test de transformación$t$ where id = '69c432b9-ffdc-4acb-8ddb-070e25ce483c';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones Emocionales a Estímulos Arbitrarios" del dominio 2.5. El alumno identifica y nombra las emociones A y relaciona situaciones sencillas con su emoción (ej. "Si te dan un regalo, estás contento"). Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Presente los estímulos C del grupo junto al distractor no entrenado y alterne dos tipos de pregunta, escribiendo en cada ensayo la pregunta realizada:
   - Directas: "¿Cuál está contento?", "¿Cuál está triste?", "¿Cuál está enfadado?"
   - De situación: "Señala cómo se siente un niño al que se le rompe el juguete", "Señala cómo se siente un niño en su cumpleaños"
3. Las preguntas de situación exigen combinar la relación situación–emoción con la red emoción–B–C; anote en las notas del bloque si falla más en un tipo de pregunta que en otro. En la app, los grupos 2, 4 y 7 usan preguntas de situación y los demás, preguntas directas.
4. Prueba de preferencia (con material): presente el estímulo vinculado a la cara contenta junto al vinculado a la cara triste o enfadada y pregunte "¿Con cuál quieres jugar?" o "¿Cuál te gusta más?". Regístrela con "+ Ensayo de control". Es la medida más cercana a una función emocional (evaluativa): nombrar la emoción del estímulo no garantiza que el estímulo haya adquirido esa función.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Seguimiento: repita el test de transformación unos días después del primero, como sonda de mantenimiento. En las redes de tres miembros, la función transferida a C suele ser menos estable que si se relacionara directamente con A (efecto de la distancia nodal); si se pierde, haga un bloque de mantenimiento de A–B y B–C antes de volver a probar.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$, materiales = $t$Grupos de 3 (o más) clases con 3 miembros:

A: Imágenes de expresiones faciales de emociones (ver "Vincular Mutuamente Emociones con sus Nombres" del dominio 2.3)
B: Estímulos arbitrarios desconocidos (tipo 1)
C: Estímulos arbitrarios desconocidos (tipo 2)

Por cada grupo, un estímulo arbitrario adicional no entrenado, del mismo tipo que los C, como distractor en el test de transformación

Los estímulos B y C de cada grupo son de tipos distintos entre sí (símbolos, grupos de letras sin significado, palabras en un idioma que el alumno no conozca, caracteres de otros alfabetos), impresos en tarjetas del mismo tamaño, color y tipografía.$t$ where id = '22efff39-6562-43ae-b560-e70d0838e1e8';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones Discriminativas a Estímulos Arbitrarios" del dominio 2.5. El alumno responde de forma consistente a las señales A, sin ayuda verbal. Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Este test es de ejecución, no de pregunta: mientras el alumno camina, juega o está de pie, muestre en silencio la tarjeta C y registre si emite la respuesta propia de la señal A vinculada (se detiene, se acerca, se sienta).
3. En el campo de la pregunta, anote la situación en que se presentó el estímulo (ej. "caminando hacia la puerta").
4. Intercale presentaciones del estímulo de control no entrenado: ante él, el alumno no debe emitir ninguna de las respuestas.
5. No dé ninguna instrucción verbal durante el test y no refuerce diferencialmente la respuesta.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Seguimiento: repita el test de transformación unos días después del primero, como sonda de mantenimiento. En las redes de tres miembros, la función transferida a C suele ser menos estable que si se relacionara directamente con A (efecto de la distancia nodal); si se pierde, haga un bloque de mantenimiento de A–B y B–C antes de volver a probar.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'db1d2e78-6a74-4dd4-a987-9d50e81f5997';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones Temporales" (dominio 3.5) y ejecuta instrucciones de dos acciones (ver "Seguir Instrucciones para Dos Acciones" del dominio 2.3).

Fase 1 - Entrenamiento (orden de las palabras = orden de ejecución):

1. Dé la instrucción con las acciones en el orden en que deben ejecutarse (ej. "Toca la mesa y después salta"; "Primero toca la mesa, luego salta").
2. Registre como correcta solo la secuencia completa ejecutada en el orden indicado.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Transformación de Funciones (orden de las palabras inverso al de ejecución), sin entrenamiento directo:

1. Dé la instrucción nombrando primero la acción que debe ejecutarse después: "Salta después de tocar la mesa" o "Antes de saltar, toca la mesa".
2. Registre como correcta solo la secuencia ejecutada en el orden que indica la relación temporal (primero tocar la mesa, después saltar).
3. Si el alumno ejecuta las acciones en el orden en que se nombraron, anótelo en las notas del bloque: está respondiendo al orden de las palabras y no a la relación temporal.
4. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Generalización (sondas): instrucciones del aula y de casa (ej. "Antes de salir, guarda el estuche"; "Lávate las manos después de recoger los juguetes").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B (instrucción en orden directo; se registra la secuencia completa)
- Transformación de funciones: posición conocida A → posición desconocida B (instrucción en orden inverso: "B después de A" / "Antes de B, A")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'b048cfe9-cd02-434d-88ee-1a1961006f23';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre de cada sílaba con la sílaba impresa (ver "Vincular Mutuamente Sílabas con sus Nombres" del dominio 2.3) y la copia a partir de un modelo (ver "Copiar Sílabas" del dominio 1.3).

Fase 1 - Entrenamiento directo (nombre → grafía):

1. Dicte la sílaba y dé la instrucción "Escribe ___", sin presentar ningún modelo escrito.
2. Refuerce las respuestas correctas (ambas letras, en el orden correcto) hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (grafía → nombre), sin entrenamiento directo:

1. Presente la grafía escrita sin distractores y pregunte "¿Qué sílaba es?", sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno nombra correctamente la sílaba sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Generalización (sondas): dicte sílabas no entrenadas formadas por letras que el alumno ya escribe al dictado, cambie el soporte (pizarra, papel pautado, cuaderno) y pida que dicte otra persona. Regístrelo como se indica en "Grupos de estímulos".

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '6fe9d7b2-d273-43a1-ad26-2d4e2156ad95';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno escribe al dictado las palabras que forman las oraciones (ver "Vincular Mutuamente Palabras con sus Grafías" del dominio 2.3).

Fase 1 - Entrenamiento directo (oración dicha → grafía):

1. Dicte la oración completa una vez y dé la instrucción "Escribe ___", sin presentar ningún modelo escrito. Si es necesario, repita la oración palabra por palabra al ritmo de escritura del alumno.
2. Refuerce las respuestas correctas (todas las palabras, en el orden correcto, separadas entre sí y sin omisiones ni añadidos) hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (grafía → oración dicha), sin entrenamiento directo:

1. Presente la oración escrita sin distractores y pregunte "¿Qué pone?", sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno lee correctamente la oración sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Fase 3 - Generalización y textos:

1. Dicte oraciones nuevas formadas por palabras que el alumno ya escribe, recombinadas.
2. Cuando la escritura de oraciones sea estable, introduzca textos breves (2-3 oraciones), dictados oración a oración.
3. Reduzca progresivamente la repetición palabra por palabra hasta dictar la oración completa una sola vez.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '4f2eed26-0a6d-4343-ab33-2b4aafbaa7ff';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula cada palabra dicha con la palabra impresa (ver "Vincular Mutuamente Palabras Impresas con sus Nombres" del dominio 2.3) y la copia a partir de un modelo (ver "Copiar Palabras Impresas" del dominio 1.3).

Fase 1 - Entrenamiento directo (nombre → grafía):

1. Dicte la palabra y dé la instrucción "Escribe ___", sin presentar ningún modelo escrito.
2. Refuerce las respuestas correctas (todas las letras, en el orden correcto, sin omisiones ni añadidos) hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (grafía → nombre), sin entrenamiento directo:

1. Presente la grafía escrita sin distractores y pregunte "¿Qué pone?", sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno lee correctamente la palabra sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Generalización (sondas): dicte palabras no entrenadas formadas por sílabas que el alumno ya escribe al dictado, cambie el soporte (pizarra, papel pautado, cuaderno) y pida que dicte otra persona. Regístrelo como se indica en "Grupos de estímulos".

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '98b9c9bd-1f4a-4e9c-a8a8-251464192b94';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre de cada número con el número impreso (ver "Vincular Mutuamente Números con sus Nombres" del dominio 2.3) y lo copia a partir de un modelo (ver "Copiar Números" del dominio 1.3).

Fase 1 - Entrenamiento directo (nombre → grafía):

1. Dicte el nombre de un número y dé la instrucción "Escribe ___", sin presentar ningún modelo escrito.
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (grafía → nombre), sin entrenamiento directo:

1. Presente la grafía escrita sin distractores y pregunte "¿Qué número es?", sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno nombra correctamente el número sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Generalización (sondas): dicte números no entrenados, cambie el soporte (pizarra, papel pautado, cuaderno) y pida que dicte otra persona. Regístrelo como se indica en "Grupos de estímulos".

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'eaffff15-a269-4399-9dcd-eaea22f4289c';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre de cada letra con la letra impresa (ver "Vincular Mutuamente Letras con sus Nombres" del dominio 2.3) y la copia a partir de un modelo (ver "Copiar Letras" del dominio 1.3).

Fase 1 - Entrenamiento directo (nombre → grafía):

1. Dicte el nombre de la letra y dé la instrucción "Escribe ___", sin presentar ningún modelo escrito.
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (grafía → nombre), sin entrenamiento directo:

1. Presente la grafía escrita sin distractores y pregunte "¿Qué letra es?", sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno nombra correctamente la letra sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Generalización (sondas): dicte letras no entrenadas, cambie el soporte (pizarra, papel pautado, cuaderno) y pida que dicte otra persona. Regístrelo como se indica en "Grupos de estímulos".

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '4e2d0ccc-2025-4579-aef1-2582aafa7069';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno cuenta objetos con correspondencia uno a uno (ver "Contar Objetos" del dominio 1.4) y vincula el nombre de cada número con su grafía (ver "Vincular Mutuamente Números con sus Nombres" del dominio 2.3 y "Vincular Mutuamente Números con sus Grafías" del dominio 2.3).

Fase 1 - Entrenamiento de las relaciones base (A → C y A → B):

1. A → C: diga el número y pida al alumno que entregue esa cantidad de objetos de un montón ("Dame tres"). Registre como correcta solo la entrega de la cantidad exacta.
2. A → B: diga el número y presente su grafía junto a distractores ("Toca el tres").
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Mutua: cardinalidad (C → A), sin entrenamiento directo:

1. Presente un conjunto de objetos y pregunte "¿Cuántos hay?".
2. Registre como correcta la respuesta que da el número total (ej. "Tres"), cuente o no el alumno en voz alta antes. Si solo repite la secuencia de conteo sin decir el total, regístrela como incorrecta y anótelo en las notas del bloque.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.

Fase 3 - Test de Vinculación Combinatoria (B ↔ C), sin entrenamiento directo:

1. B → C: presente la grafía y pida "Toca donde hay este número de cosas", junto a conjuntos distractores.
2. C → B: presente el conjunto y pida "Toca su número", junto a grafías distractoras.
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Si el alumno responde correctamente sin haber sido entrenado en esas relaciones, se considera evidencia de vinculación combinatoria.

Generalización (sondas): varíe el tipo y tamaño de los objetos y su disposición (en fila, agrupados, dispersos), y amplíe a cantidades mayores dentro del rango que el alumno ya cuenta.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → C ("Dame tres") y A → B ("Toca el tres")
- Test de vínculo mutuo: C → A ("¿Cuántos hay?")
- Test de vínculo combinatorio: B → C y C → B
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '99198cc3-5dd1-4817-b74f-b37a4d94ef90';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre de la persona o profesión con su imagen (A ↔ B) y nombra la acción que realiza a partir de la imagen (B → C). Si no es así, entrene antes estas relaciones (ej. en el programa "Vincular Mutuamente Profesiones con sus Nombres" del dominio 2.3) o en la Fase 1.

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente la imagen junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca el bombero").
2. B → C: presente la imagen y pregunte "¿Qué hace?".
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (C ↔ A), sin entrenamiento directo y sin la imagen presente:

1. C → A: retire la imagen del campo visual y pregunte por la persona a partir de la acción (ej. "¿Quién apaga el fuego?").
2. A → C: pregunte por la acción a partir del nombre (ej. "¿Qué hace el bombero?").
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
5. Si falla sistemáticamente, entrene la relación C ↔ A de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con personas o profesiones no entrenadas en este programa cuyas relaciones base el alumno ya domine.
2. Varíe la forma de la pregunta ("¿Quién…?", "¿Quién nos…?", "¿Quién trabaja en…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: C → A (pregunta objetivo) y A → C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '7e822067-1891-4f16-ae51-3d6de5a4bab9';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre del momento con su imagen (A ↔ B) y nombra la actividad o hecho asociado a partir de la imagen (B → C). Si no es así, entrene antes estas relaciones (ej. en el programa "Vincular Mutuamente Estaciones del Año con sus Nombres" del dominio 2.3) o en la Fase 1.

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente la imagen del momento junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca verano").
2. B → C: presente la imagen y pregunte "¿Qué hacemos?" o "¿Qué pasa?".
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (C ↔ A), sin entrenamiento directo y sin la imagen presente:

1. C → A: retire la imagen del campo visual y pregunte por el momento a partir de la actividad o hecho (ej. "¿Cuándo vamos a la playa?").
2. A → C: pregunte por la actividad o hecho a partir del momento (ej. "¿Qué hacemos en verano?").
3. Acepte como correcta cualquier respuesta funcionalmente válida aunque no corresponda exactamente a la clase (ej. "En vacaciones" ante "¿Cuándo vamos a la playa?"), y registre cuál fue.
4. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
5. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
6. Si falla sistemáticamente, entrene la relación C ↔ A de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con momentos y actividades no entrenados en este programa cuyas relaciones base el alumno ya domine (ej. momentos del día: "¿Cuándo dormimos?" → "Por la noche").
2. Varíe la forma de la pregunta ("¿Cuándo…?", "¿En qué época…?", "¿En qué momento…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: C → A (pregunta objetivo) y A → C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '21c93769-b316-4198-8a73-38a0ee05848d';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno lee y comprende las palabras que forman las oraciones (ver "Vincular Mutuamente Palabras Impresas con sus Nombres" del dominio 2.3 y "Vincular Mutuamente Palabras con sus Grafías" del dominio 2.3).

Fase 1 - Entrenamiento de las relaciones base (A → B y A → C):

1. A → B: diga la oración y presente la tarjeta impresa junto a distractores con la instrucción "Toca donde pone ___" (ej. "Toca donde pone: mamá come sopa").
2. A → C: diga la oración y presente la imagen junto a distractores con la instrucción "Toca ___" (ej. "Toca: mamá come sopa").
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Tests de Vinculación Combinatoria (B ↔ C) y Mutua (B → A), sin entrenamiento directo:

1. B → C (comprensión lectora): presente la oración impresa sin leerla en voz alta y pida "Lee y toca el dibujo" junto a imágenes distractoras.
2. C → B: presente la imagen y pida "Toca donde pone lo que pasa aquí" junto a oraciones impresas distractoras.
3. B → A (lectura en voz alta; es un test de vinculación mutua, porque A → B está entrenada): presente la oración impresa y pregunte "¿Qué pone?".
4. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
5. Si el alumno responde correctamente en B ↔ C sin haber sido entrenado en esas relaciones, se considera evidencia de vinculación combinatoria (lectura con comprensión).
6. Si falla sistemáticamente, entrene la relación B → C de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización y textos:

1. Pruebe la comprensión con oraciones nuevas formadas por palabras que el alumno ya lee, recombinadas (ej. "Papá come sopa").
2. Cuando la comprensión de oraciones sea estable, introduzca textos breves (2-3 oraciones) con secuencias de imágenes, y pruebe la comprensión con preguntas sencillas sobre lo leído ("¿Quién…?", "¿Qué hace…?").
3. Varíe la tipografía, el soporte (tarjeta, libro, pizarra) y el contexto para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y A → C
- Test de vínculo mutuo: B → A
- Test de vínculo combinatorio: B → C (comprensión lectora) y C → B
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '2b232a58-6685-48c3-8d75-9d573bf13be3';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre del medio con su imagen (A ↔ B) y nombra el contexto o la acción a partir de la imagen (B → C). Si no es así, entrene antes estas relaciones (ej. en el programa "Vincular Mutuamente Vehículos con sus Nombres" del dominio 2.3) o en la Fase 1.

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente la imagen junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca el barco").
2. B → C: presente la imagen y pregunte "¿Por dónde va?".
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (C ↔ A), sin entrenamiento directo y sin la imagen presente:

1. C → A: retire la imagen del campo visual y pregunte por el medio a partir del contexto (ej. "¿Cómo viajamos por el mar?").
2. A → C: pregunte por el contexto a partir del nombre del medio (ej. "¿Por dónde va el barco?").
3. Acepte como correcta cualquier respuesta funcionalmente válida aunque no corresponda exactamente a la clase (ej. "En lancha" ante "¿Cómo viajamos por el mar?"), y registre cuál fue.
4. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
5. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
6. Si falla sistemáticamente, entrene la relación C ↔ A de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con medios y contextos no entrenados en este programa cuyas relaciones base el alumno ya domine (ej. "¿Cómo vas al cole?", "¿Cómo subimos al piso de arriba?" → "Por la escalera / en ascensor").
2. Varíe la forma de la pregunta ("¿Cómo…?", "¿En qué…?", "¿Cómo podemos ir…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: C → A (pregunta objetivo) y A → C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'c5cf2c21-d795-4856-92b3-7b5a7d333e22';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre del objeto con el objeto (A ↔ B) y vincula el objeto con su función en presencia del objeto (B ↔ C). Si no es así, entrene antes estas relaciones (ej. en el programa "Vincular Mutuamente Funciones de los Objetos con sus Nombres" del dominio 2.3).

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente el objeto junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca las tijeras").
2. B → C: presente el objeto y pregunte "¿Para qué sirve?".
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (A ↔ C), sin entrenamiento directo y sin el objeto presente:

1. A → C: retire el objeto del campo visual y pregunte por la función a partir del nombre (ej. "¿Para qué sirven las tijeras?").
2. C → A: pregunte por el objeto a partir de la función (ej. "¿Con qué cortamos?"). Acepte como correcta cualquier respuesta funcionalmente válida aunque no sea el objeto de la clase (ej. "cuchillo"), y registre cuál fue.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
5. Si falla sistemáticamente, entrene la relación A ↔ C de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con objetos y funciones no entrenados en este programa cuyas relaciones base el alumno ya domine.
2. Varíe la forma de la pregunta ("¿Para qué sirve…?", "¿Para qué usamos…?", "¿Con qué…?", "¿Qué usamos para…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: A → C y C → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'c786af69-7974-49b3-9fc1-e5b4f7e15731';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre del objeto con el objeto (A ↔ B) y nombra la característica en presencia del objeto (B → C). Si no es así, entrene antes estas relaciones (ej. en los programas de Alimentos, Colores o Características del dominio 2.3).

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente el objeto junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca el plátano").
2. B → C: presente el objeto y pregunte por su característica (ej. "¿De qué color es?").
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (A → C), sin entrenamiento directo y sin el objeto presente:

1. Retire el objeto del campo visual y pregunte por la característica a partir del nombre (ej. "¿De qué color es el plátano?").
2. Como prueba de la dirección inversa (C → A), pregunte por la característica ofreciendo opciones verbales (ej. "¿Cuál es amarillo: el plátano, la fresa o la lechuga?"), ya que una misma característica puede corresponder a varios objetos.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
5. Si falla sistemáticamente, entrene la relación A → C de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con objetos y características no entrenados en este programa cuyas relaciones base el alumno ya domine.
2. Varíe la forma de la pregunta ("¿De qué color es…?", "¿Cómo es…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: A → C (pregunta objetivo) y C → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '089a77d7-93a6-471f-935c-2f8788a48cca';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno vincula el nombre del lugar con su imagen (A ↔ B) y nombra la actividad que se realiza en él a partir de la imagen (B → C). Si no es así, entrene antes estas relaciones (ej. en el programa "Vincular Mutuamente Dependencias de una Casa con sus Nombres" del dominio 2.3) o en la Fase 1.

Fase 1 - Entrenamiento de las relaciones base (A → B y B → C):

1. A → B: presente la imagen del lugar junto a distractores y dé la instrucción "Dame ___" o "Toca ___" (ej. "Toca la cocina").
2. B → C: presente la imagen del lugar y pregunte "¿Qué hacemos aquí?".
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Test de Vinculación Combinatoria (C ↔ A), sin entrenamiento directo y sin la imagen presente:

1. C → A: retire la imagen del campo visual y pregunte por el lugar a partir de la actividad (ej. "¿Dónde cocinamos?").
2. A → C: pregunte por la actividad a partir del nombre del lugar (ej. "¿Qué hacemos en la cocina?").
3. Acepte como correcta cualquier respuesta funcionalmente válida aunque no corresponda exactamente a la clase (ej. "En la cama" ante "¿Dónde dormimos?"), y registre cuál fue.
4. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
5. Si el alumno responde correctamente sin haber sido entrenado en esa relación, se considera evidencia de vinculación combinatoria.
6. Si falla sistemáticamente, entrene la relación C ↔ A de forma directa con múltiples ejemplares y vuelva a testar con clases nuevas.

Fase 3 - Generalización:

1. Pruebe la respuesta con lugares y actividades no entrenados en este programa cuyas relaciones base el alumno ya domine (colegio, parque, supermercado, panadería).
2. Varíe la forma de la pregunta ("¿Dónde…?", "¿En qué sitio…?", "¿A dónde vamos para…?") y la persona que pregunta para promover generalización.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo combinatorio: C → A (pregunta objetivo) y A → C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '518bf35d-6ed4-484e-9a7b-ddcdf3b8ea66';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Derivar Relaciones de Comparación en Redes Combinatorias" (dominio 3.3) y nombra monedas y billetes (ver "Vincular Mutuamente Monedas y Billetes con sus Nombres" del dominio 2.3).

Fase 1 - Entrenamiento (A–B y B–C, nunca A–C):

1. Presente un par de fichas, enuncie la relación señalándolas ("Esta ficha vale más que esta") y pregunte "¿Cuál vale más?".
2. Entrene los pares A–B y B–C hasta alcanzar el criterio de dominio y realice después un bloque de mantenimiento con ambos mezclados.

Fase 2 - Función directa solo en B:

1. Canjee varias veces la ficha B por un caramelo o pegatina ("Con esta ficha compras un caramelo").
2. No canjee nunca las fichas A y C.

Fase 3 - Test de Vinculación Mutua (pares A–B y B–C, sentido inverso: "¿Cuál vale menos?"), sin entrenamiento directo.

Fase 4 - Test de Vinculación Combinatoria (A ↔ C): presente A y C, que nunca se compararon, y pregunte "¿Cuál vale más?" y "¿Cuál vale menos?".

Fase 5 - Test de Transformación de Funciones:

1. Presente las fichas y pregunte "¿Con cuál puedes comprar más caramelos?" (respuesta: C) y "¿Con cuál compras menos?" (respuesta: A).
2. No realice ningún canje durante el test: la elección no debe tener consecuencias diferenciales.
3. Si el alumno elige correctamente, la función de valor de B se ha transformado en A y C a través de la red comparativa, sin canje directo de esas fichas.

Generalización (sondas) con dinero real:

1. Pregunte por monedas y billetes que el alumno ya nombra (ej. "¿Qué vale más, un euro o diez euros?").
2. Incluya una sonda en la que el tamaño contradiga el valor: la moneda de 10 céntimos es más pequeña que la de 5 céntimos, pero vale más. Elegir la de 10 céntimos indica que el alumno responde a la relación arbitraria de valor y no a la propiedad física.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B y B → C ("¿Cuál vale más?")
- Test de vínculo mutuo: B → A y C → B ("¿Cuál vale menos?")
- Test de vínculo combinatorio: A → C ("¿Cuál vale más?") y C → A ("¿Cuál vale menos?")
- Transformación de funciones: posición conocida B → posición desconocida C ("¿Con cuál compras más?") y posición conocida B → posición desconocida A ("¿Con cuál compras menos?")
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'a121f5bd-0051-4559-9152-ae6029044694';
update programas_base set instrucciones_terapeuta = $t$1. Siéntese frente al alumno, a la altura de sus ojos.
2. Capte la atención del alumno antes de presentar el material.
3. Coloque los objetos en fila sobre la mesa, bien separados entre sí, y dé la instrucción ("Cuenta").
4. Espere 3-5 segundos a que el alumno comience a contar, tocando o desplazando cada objeto mientras emite el número correspondiente.
5. Refuerce inmediatamente si el conteo mantiene la correspondencia uno a uno (ningún objeto queda sin contar ni se cuenta dos veces) y la secuencia numérica es correcta.
6. Si el alumno no responde o responde de forma incorrecta, aplique procedimiento de corrección de errores (modele el conteo tocando cada objeto + ayuda) y presente otro ensayo.
7. Comience con conjuntos pequeños (1 a 3 objetos) en fila y aumente gradualmente la cantidad (hasta 5, hasta 10) a medida que el alumno tenga éxito de forma consistente, sin superar el rango ya dominado en "Continuar conteo".
8. Cuando la respuesta sea estable, presente los objetos en disposiciones menos ordenadas (agrupados, dispersos, en círculo) para que el conteo no dependa de la fila.
9. Alterne la cantidad y el tipo de objetos entre ensayos para evitar respuestas memorizadas.
10. Varíe los materiales y el contexto (contar platos al poner la mesa, escalones, juguetes al recoger) para promover generalización.

Siguiente paso: responder a "¿Cuántos hay?" con el número total (cardinalidad) se trabaja en "Vincular Números, Grafías y Cantidades" del dominio 2.4.

Conjuntos de estímulos: los estímulos de este programa son un ejemplo. Cree en el PEI del alumno tantos conjuntos como considere oportuno, incluido un conjunto de generalización con estímulos nuevos, y registre su primer bloque en línea base (sin ayudas ni refuerzo diferencial): si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el conjunto ya dominado.$t$ where id = 'fd6cf16e-040d-4e43-8113-e95ac0ce3718';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Distinción" (dominio 3.1) y relaciona estímulos arbitrarios en redes combinatorias de coordinación (ver los programas del dominio 2.4).

Fase 1 - Entrenamiento (A–B y B–C por separado):

1. Enuncie cada relación por separado (ej. "ZUP es diferente de MOR"; "MOR es diferente de TAL") y pregunte en el sentido enunciado ("¿ZUP es igual o diferente que MOR?").
2. No mencione nunca A y C en la misma relación durante el entrenamiento.
3. Refuerce hasta alcanzar el criterio de dominio en ambas relaciones y realice después un bloque de mantenimiento con ambas mezcladas.

Fase 2 - Test de Vinculación Mutua (sentido inverso de cada par), sin entrenamiento directo: "¿MOR es igual o diferente que ZUP?", "¿TAL es igual o diferente que MOR?".

Fase 3 - Test de Vinculación Combinatoria (A ↔ C), sin entrenamiento directo:

1. Pregunte por los extremos con las tres opciones: "¿ZUP es igual que TAL, diferente o no se sabe?".
2. Respuestas correctas según la red: A ≠ B y B ≠ C → "No se sabe"; A = B y B ≠ C → "Diferente"; A = B y B = C → "Igual".
3. Si el alumno responde "Igual" en una red de dos relaciones de distinción, está aplicando la lógica de la oposición (el contrario del contrario es igual); si responde "Diferente", está sobregeneralizando la distinción. La respuesta del alumno queda registrada en cada ensayo, lo que permite analizar estos errores.
4. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Fase 4 - Test de Transformación de Funciones a través de la red (A → C), sin entrenamiento directo:

1. Diga que los tres solo pueden diferenciarse en una dimensión, las dos premisas y la propiedad de A, y pregunte por C: "ZUP, MOR y TAL son pinturas que solo pueden diferenciarse en el color. ZUP es igual que MOR. MOR es diferente de TAL. La pintura ZUP es roja. ¿Es roja la pintura TAL?" (respuesta: "No").
2. Respuestas según la red: igual e igual → "Sí"; igual y diferente → "No"; diferente y diferente → "No se sabe" (lo diferente de lo diferente puede ser igual o diferente).
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta. Responder "No" en una red de dos «diferente» indica que aplica la lógica de la oposición; responder "Sí", que trata la distinción como coordinación.

Generalización (sondas): una vez superado "Derivar Relaciones de Oposición en Redes Combinatorias" (dominio 3.2), mezcle en un mismo bloque redes de distinción y de oposición; el alumno debe responder "No se sabe" en las de distinción e "Igual" en las de oposición.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B y B → C (pregunta en el sentido enunciado)
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A (respuesta "igual", "diferente" o "no se sabe" según la red)
- Transformación de funciones: A → C ("La pintura ZUP es roja. ¿Es roja la pintura TAL?"; respuesta "Sí", "No" o "No se sabe")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = '9d55d604-fd35-4e20-b03b-00747db12eef';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ejecuta de forma aislada cada acción de la secuencia (ver "Seguir una Instrucción que Implica una Acción" del dominio 2.3).

Fase 1 - Entrenamiento directo (instrucción → secuencia):

1. Capte la atención del alumno y dé una sola instrucción que combine dos acciones, sin acompañarla de modelo (ej. "Aplaude y salta").
2. Registre como correcta la respuesta solo si ejecuta ambas acciones en el orden indicado.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio, alternando las combinaciones y su orden entre ensayos (ej. "Salta y aplaude") para que la respuesta quede bajo control de la instrucción y no de una cadena memorizada.

Fase 2 - Test de Vinculación Mutua (secuencia → instrucción), sin entrenamiento directo:

1. Realice las dos acciones delante del alumno y pregunte "¿Qué he hecho?", sin haber entrenado antes esta dirección.
2. Registre como correcta la respuesta que nombra ambas acciones en el orden en que ocurrieron.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno nombra correctamente la secuencia sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
5. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Si el alumno no dispone aún de lenguaje vocal suficiente, en la Fase 2 puede responder seleccionando entre tarjetas con la instrucción escrita o pares de pictogramas ordenados.

Generalización (sondas): una vez superado el Test de Vinculación Mutua, presente en ambas direcciones ejemplares nuevos no entrenados de los mismos estímulos (otra fotografía, otro objeto real, otra persona, otro contexto). Si el alumno responde correctamente a la primera, la relación está bajo control de la categoría y no de un ejemplar concreto. Regístrelo como se indica en "Grupos de estímulos".

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B (se dice el nombre o la instrucción; la respuesta es el estímulo o la acción)
- Test de vínculo mutuo: B → A (se presenta el estímulo o la acción; la respuesta es el nombre)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '8976c6de-cab4-4895-b5ea-48a84d9c3854';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno nombra emociones en imágenes (ver "Vincular Mutuamente Emociones con sus Nombres" del dominio 2.3) y nombra sus propias emociones (ver "Nombrar Emociones y Sensaciones Propias" del dominio 4.1).

Por qué se hace así: entender las emociones de otros es una forma de toma de perspectiva (relaciones deícticas: lo que siente él, no yo). Primero se comprende la emoción por la situación, después por lo que quiere la persona y por último por lo que cree, aunque no sea verdad (secuencia clásica del desarrollo; Wellman y Harris). En los grupos 2 y 3 la trampa es responder desde lo que quiere o sabe el alumno.

Fase 1 - Entrenamiento (situación → emoción): lea o cuente la situación sin mostrar la cara del personaje y pregunte "¿Cómo se siente…?". El alumno elige entre las opciones (en la tableta, las toca; con material, usted toca la que diga). Si falla en el grupo 2, ayude: "¿A Ana le gustan las fresas? Entonces, ¿cómo se siente?". En el grupo 3: "¿Pedro sabe que hay piedras? ¿Qué cree que hay?". Adapte el grupo 2 a las preferencias del alumno: lo mejor es que el personaje quiera lo contrario que él.

Fase 2 - Test de Vinculación Mutua (emoción → situación), sin consecuencias: "¿A quién le pasa algo que le hace sentirse triste?". El alumno elige la situación.

Generalización (sondas): situaciones reales de compañeros y personajes de cuentos ("¿Cómo crees que se siente Pablo, que no ha podido jugar?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (situación → emoción)
- Test de vínculo mutuo: B → A (emoción → situación)$t$ where id = '61925496-1b84-405d-9949-15496ead9372';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno usa los pronombres yo / tú (ver "Usar Pronombres y Posesivos (YO–TÚ)" del dominio 4.1) y nombra emociones y sensaciones en otras personas a partir de imágenes (ver "Vincular Mutuamente Emociones con sus Nombres" y "Vincular Mutuamente Sensaciones Corporales con sus Nombres" del dominio 2.3).

Fase 1 - Entrenamiento en contexto natural (situación → estado):

1. Aproveche o prepare situaciones en las que el estado sea muy probable y vaya acompañado de señales públicas (ej. después de correr: respiración agitada, sudor).
2. Pregunte "¿Cómo estás?" o "¿Qué te pasa?" y refuerce la respuesta en primera persona ("Estoy cansado").
3. Apóyese en las señales públicas para dar la ayuda ("Mira cómo respiras: estás cansado"); es la forma en que la comunidad verbal enseña a nombrar eventos privados.
4. Refuerce solo las respuestas coherentes con las señales observables; no refuerce estados que el contexto no respalda.

Fase 2 - Test de Vinculación Mutua (estado → situación), sin entrenamiento directo:

1. Pregunte por la situación a partir del estado (ej. "¿Cuándo estás cansado?", "¿Qué te pone contento?").
2. Registre como correcta cualquier situación funcionalmente válida, aunque no sea la entrenada.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Fase 3 - Generalización (sondas): cambio de perspectiva YO → TÚ/ÉL:

1. Cuando el terapeuta u otra persona pase por la misma situación, pregunte "¿Y yo cómo estoy?" o "¿Cómo está él?".
2. Registre como correcta la respuesta con el pronombre y la forma verbal adecuados ("Estás cansado", "Está cansado").

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B (situación → "Estoy cansado")
- Test de vínculo mutuo: B → A ("¿Cuándo estás cansado?"; la respuesta es la situación)
Las sondas de cambio de perspectiva (YO → TÚ/ÉL) se registran en A → B, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación; anote en las notas del bloque la persona por la que se pregunta.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '9981338c-ced1-4a92-8f2f-f591e843622e';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno nombra acciones, objetos y colores (ver "Vincular Mutuamente Acciones con sus Nombres" y "Vincular Mutuamente Colores con sus Nombres" del dominio 2.3) y responde a preguntas "¿Quién?" (ver "Responder a Preguntas ¿Quién?" del dominio 2.4).

Fase 1 - Entrenamiento con múltiples ejemplares:

1. Describir acciones: mientras el alumno y usted realizan acciones distintas, pregunte "¿Qué estás haciendo tú?" (respuesta: "Yo salto") y "¿Qué estoy haciendo yo?" (respuesta: "Tú aplaudes").
2. Identificar a la persona por la acción: "¿Quién está saltando?" (respuesta: "Yo" o "Tú", según quién lo haga).
3. Identificar a la persona por una posesión o atributo: "¿Quién tiene una camiseta azul?", "¿Quién tiene el coche?" (respuesta: "Yo" o "Tú").
4. Pertenencia: "¿De quién es este juguete?" (respuesta: "Mío" o "Tuyo").
5. Tercera persona: con otra persona presente, "¿Qué está haciendo ella?" (respuesta: "Ella salta").
6. Alterne al azar las preguntas sobre el alumno y sobre usted, y cambie entre ensayos quién hace cada acción o tiene cada objeto, para que la respuesta quede bajo control de la perspectiva y no de una asociación fija.
7. Registre como correcta solo la respuesta con el pronombre adecuado: repetir el pronombre de la pregunta ("Tú saltas" ante "¿Qué estás haciendo tú?") es incorrecto.
8. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Generalización (sondas): otras personas (familia, compañeros) y situaciones naturales (ej. "¿De quién es esta mochila?", "¿Quién ha terminado primero?").

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → A
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '46abf383-02b8-4de8-9c28-b817a5ac2e33';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.2), incluida la sonda de generalización, y nombra cada polo por separado (ver "Vincular Mutuamente Características con sus Nombres" del dominio 2.3).

Opciones de respuesta: en la tableta, las opciones son la palabra preguntada, su contraria y la palabra de respuesta de otro par del grupo (ej. ante "¿Qué es lo contrario de despierto?": «Despierto», «Dormido», «Blando»); el alumno elige una. Elegir la palabra preguntada indica que repite lo oído; elegir la de otro par, que responde a una palabra diferente pero no opuesta (distinción y no oposición).

Fase 1 - Entrenamiento directo (A → B):

1. Pregunte "¿Qué es lo contrario de ___?" (ej. "¿Qué es lo contrario de despierto?").
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo:

1. Pregunte por el contrario del polo B (ej. "¿Qué es lo contrario de dormido?"), sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno responde correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua de oposición.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Nota: son pares reales, por lo que el alumno puede haber aprendido ya la dirección del test fuera de las sesiones. Considere la relación DERIVADA solo si esa dirección no se ha enseñado antes; si lo sabe por su historia, anótelo en las notas del bloque.

Generalización (sondas): pares nuevos en contexto natural (ej. "La puerta está abierta; ¿cómo estaría al contrario?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("¿Qué es lo contrario de despierto?"; la respuesta es B)
- Test de vínculo mutuo: B → A ("¿Qué es lo contrario de dormido?"; la respuesta es A)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = '0a6235f6-3589-424b-bf07-d74466167152';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.1), "Abstraer Claves Relacionales de Oposición" y "Vincular Mutuamente Opuestos" (dominio 3.2), y relaciona estímulos arbitrarios en redes combinatorias (ver los programas en Redes Combinatorias del dominio 2.5).

Fase 1 - Entrenamiento (A → B y B → C con la clave CONTRARIO):

1. Presente la clave CONTRARIO, el estímulo A como muestra y los estímulos B como comparaciones; refuerce la selección del B entrenado.
2. Proceda igual con B → C.
3. Antes de los tests, realice un bloque de mantenimiento con ambos entrenamientos mezclados.
4. No presente nunca A y C juntos en un mismo ensayo.

Fase 2 - Test de Vinculación Mutua (B → A y C → B con la clave CONTRARIO), sin entrenamiento directo:

1. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
2. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A con la clave IGUAL), sin entrenamiento directo:

1. Presente la clave IGUAL, A como muestra y los estímulos C como comparaciones, y pida "¿Cuál es igual?". La respuesta correcta es la C de la misma clase: lo contrario de lo contrario es igual.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno elige C ante la clave CONTRARIO, o no lo elige ante la clave IGUAL, está respondiendo en coordinación y no en oposición; anótelo en las notas del bloque.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada).

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B y B → C (clave CONTRARIO)
- Test de vínculo mutuo: B → A y C → B (clave CONTRARIO)
- Test de vínculo combinatorio: A → C y C → A (clave IGUAL)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = '17025efc-e99a-4511-94d8-6917b569c2ac';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Clasificación" (dominio 3.6) y conoce las características y funciones de los objetos que se usan (dominio 2.3 y 2.4).

Lo común y lo propio (Villarroel y Luciano): la clave «es un» se aprende filtrando a la vez lo que comparten los miembros de una categoría y lo que distingue a cada uno. Si solo se trabaja lo común, el alumno transformará de arriba abajo pero no de abajo arriba. Antes del registro, y durante el entrenamiento, practique con ejemplos reales: "Toby es un perro; ladra y es blanco. Rocky es un perro; ladra y es marrón. ¿Son iguales Toby y Rocky?" ("No: uno es blanco y el otro marrón"); "¿Son perros los dos? ¿Por qué?" ("Sí, porque ladran"); "Dime todos los perros que conoces y todo lo que hacen". Varíe la forma de preguntar ("¿Qué es…?", "Dime todo lo que sabes de…", "¿Por qué es…?"), porque cambia lo que se deriva.

Fase 1 - Entrenamiento (B → A): diga la pertenencia y pregunte por la categoría: "Toby es un perro. ¿Qué es Toby?" (respuesta: Perro). Refuerce hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (A → B), sin entrenamiento directo: "Toby es un perro. ¿Cuál de estos es un perro?" (respuesta: Toby). No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Fase 3 - Test de Transformación de Funciones, sin entrenamiento directo (respuesta «Sí» o «No»):

1. De arriba abajo (A → B): lo común de la categoría pasa al miembro, y lo de otra categoría no: "Los perros ladran. Toby es un perro. ¿Ladra Toby?" (Sí); "Los gatos maúllan y los perros ladran. Misi es un gato. ¿Ladra Misi?" (No). Con miembros inventados: "Las frutas se guardan en el frutero. El BRIL es una fruta. ¿Se guarda el BRIL en el frutero?".
2. De abajo arriba (B → A): lo propio del miembro solo pasa a algunos de la categoría: "Toby es un perro. Toby es blanco. ¿Todos los perros son blancos?" (No); "… ¿Alguno de los perros es blanco?" (Sí).
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta. Responder «Sí» a «todos» indica que aplica a toda la categoría lo que solo es de un miembro; responder «Sí» a la función de otra categoría, que mezcla lo de un grupo con lo de otro.

«Es un» no es «es parte de»: no mezcle las dos claves en las mismas clases (Villarroel y Luciano). En la RFT clásica las dos son relaciones jerárquicas (Hayes et al., 2001), pero funcionan distinto: lo común de la categoría pasa al miembro (Toby es un perro, así que ladra); lo del todo no pasa a la parte (la bici es grande, el radio no). Si quiere comprobar que el alumno no las confunde, haga de vez en cuando un ensayo de control: "La rueda es parte de la bici. ¿Es la rueda una bici?" (No). Regístrelo con "+ Ensayo de control" (no cuenta para el porcentaje ni el dominio).

Generalización (sondas): categorías y miembros nuevos (ej. "La ballena es un mamífero; los mamíferos respiran aire. ¿Respira aire la ballena?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, la tableta solo muestra la frase: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino):
- Entrenamiento: B → A ("Toby es un perro. ¿Qué es Toby?"; la respuesta es A)
- Test de vínculo mutuo: A → B ("¿Cuál de estos es un perro?"; la respuesta es B)
- Transformación de funciones: A → B (de arriba abajo; «Sí» o «No») y B → A (de abajo arriba, «todos» / «alguno»; «Sí» o «No»)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): con contenedores reales, "El BRIL es una fruta. Las frutas se guardan en el frutero. Guarda el BRIL" (con un objeto que haga de BRIL); y en el día a día, preguntas sobre categorías y miembros reales nuevos.$t$, materiales = $t$Grupos de 3 (o más) clases con 2 miembros:

A: Categoría (Perro, Fruta…)
B: Miembro de la categoría: un individuo con nombre de una categoría real (Toby, el perro) o un objeto inventado de una categoría real (el BRIL, una fruta)

Solo la clave «es un / una»: los atributos y las funciones de los objetos se trabajan en «Responder a Preguntas sobre Características / Funciones» (2.4) y la relación parte-todo («es parte de») queda fuera: «es parte de» y «es un» tienen funciones distintas, y mezclarlas en las mismas clases difumina lo que significa la clave (Villarroel y Luciano). Los grupos 1 a 3 usan categorías y miembros reales y los demás, miembros inventados (Luciano et al., 2009: empezar por lo no arbitrario). En cada clase se trabaja lo común de la categoría (ladran, se guardan en el frutero) y lo propio del miembro (es blanco, tiene manchas azules). En la tableta, las opciones son los dos miembros y uno de otra clase del grupo; en la transformación, «Sí» y «No».$t$ where id = 'cf000aaa-a6be-4633-8326-598b10628214';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno nombra los miembros utilizados (ver los programas de vinculación mutua del dominio 2.3, en especial "Funciones de los Objetos" y "Características").

Fase 1 - Entrenamiento directo (miembro → categoría):

1. Presente el miembro y pregunte por su categoría ofreciendo dos opciones (ej. "¿El perro es un animal o un vehículo?"; "¿El lápiz sirve para escribir o para dormir?"; "¿La rueda es parte del coche o de la casa?").
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (categoría → miembros), sin entrenamiento directo:

1. Presente varias imágenes mezcladas y pida "Dame todos los animales" (o "todas las cosas para escribir", "todas las cosas amarillas", "todas las partes del coche"); o pregunte "Dime un animal".
2. Registre como correcta la selección de todos los miembros de la categoría sin incluir ningún distractor, o el nombre de un miembro válido.
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Generalización (sondas) - clasificación cruzada:

1. Pregunte por varias categorías de un mismo objeto (ej. "¿El plátano es una fruta? ¿Es amarillo? ¿Sirve para comer?").
2. Pida que agrupe el mismo conjunto de imágenes primero por categoría semántica y después por función o atributo.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("¿El perro es un animal o un vehículo?"; la respuesta es la categoría)
- Test de vínculo mutuo: A → B ("Dame todos los animales" / "Dime un animal"; la respuesta es el miembro)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'b063cbd0-d8ed-4a93-b17e-7c8a5cccd6f7';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Analogía" (dominio 4.2) y conoce las relaciones utilizadas: acciones y funciones (dominio 2.3), partes y lugares (ver "Vincular Mutuamente Relaciones Jerárquicas" del dominio 3.6) y opuestos (ver "Vincular Mutuamente Relaciones de Oposición" del dominio 3.2).

Por qué se hace así: una analogía de cuatro términos se puede «acertar» mirando solo el último término (Carpentier, Smeets, Barnes-Holmes y Stewart, 2004): ante «pez es a…», «nadar» sale por asociación sin relacionar nada. Por eso cada grupo repite los mismos términos con tres relaciones distintas y las tres respuestas aparecen siempre como opciones: elegir bien exige relacionar la relación del par base con la del par análogo, que es lo que define la analogía en RFT (Ruiz y Luciano, 2011).

Fase 1 - Entrenamiento directo (completar el par análogo):

1. Diga la analogía incompleta de la clase ("Pájaro es a volar como pez es a…") y las tres opciones del grupo.
2. Alterne las tres clases del grupo dentro del bloque: el mismo término final pide respuestas distintas según el par base.
3. Si el alumno elige otra respuesta del grupo, responde al término final sin atender al par base (anótelo en las notas del bloque). Ayuda: repetir el par base resaltando la relación ("El pájaro VUELA. ¿Y el pez?").
4. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (orden invertido), sin entrenamiento directo:

1. Invierta los pares ("Pez es a nadar como pájaro es a…") con las tres respuestas del par base como opciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Generalización (sondas): grupos nuevos con otros términos y preguntas por la relación compartida ("¿Qué tienen en común pájaro–volar y pez–nadar?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (completar el par análogo)
- Test de vínculo mutuo: B → A (completar el par base con el orden invertido)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.$t$ where id = 'e0044c51-c54d-4226-8085-13d1760b4e69';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Completar Analogías Verbales" (dominio 4.2) y deriva relaciones combinatorias de coordinación con estímulos arbitrarios (dominios 2.4 o 2.5).

Por qué se hace así: en RFT la analogía es una relación de coordinación entre relaciones (Stewart y Barnes-Holmes; Ruiz y Luciano, 2011). Para comprobar que el alumno relaciona relaciones, y no figuras parecidas, las dos redes no comparten ningún rasgo físico y el test usa pares derivados que no se han visto nunca. En Ruiz y Luciano (2011) lo que mejor predijo el éxito fue la fase previa de relacionar pares ya entrenados (correlacionó con el test de analogías verbales del DAT, no con la inteligencia general), y el entrenamiento sin error de las redes ayudó. Los ensayos «diferente-diferente» suelen costar más que los «igual-igual»: el lenguaje cotidiano casi siempre compara por semejanza. Con niños pequeños es esperable más dificultad (Carpentier et al., 2002, 2003): los de 5 años fallaban donde los de 9 acertaban.

Procedimiento en la tableta:
1. Trabaje los niveles en orden. En los de entrenamiento (1 a 4) la tableta da consecuencias; puede activar el aprendizaje sin error para las redes.
2. Los niveles 5 y 6 son tests: sin consecuencias diferenciales. El primer bloque sin ayudas indica si la relación es DERIVADA. Si no alcanza el criterio, vuelva a un bloque de los niveles 1 a 4 y repita el test más tarde; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada).
3. En «Aciertos por clave» compare «Igual» y «Diferente»: si «Diferente» queda claramente por debajo, el alumno puede estar eligiendo siempre el par de la misma clase; dé más bloques del nivel 3 antes de repetir el test.
4. Si el alumno falla el nivel 5, la analogía no es interpretable: no pase al 6 hasta que derive las relaciones de las dos redes.

Generalización: pida al alumno que explique por qué ha elegido un par («¿En qué se parecen?») y lleve la misma lógica a analogías verbales nuevas.

Corrección del error (entrenamiento): tras un error, la tableta deja solo la respuesta correcta para que el alumno la toque y repite el ensayo sin ayuda. El ensayo cuenta como error; la repetición se guarda aparte y no cuenta para el porcentaje (Barry, Neufeld y Stewart, 2024). No se aplica en los tests, como hablante ni cuando se eligen ayudas de menor a mayor.$t$ where id = 'fed97ac7-f86a-4dd8-b750-83b8a62666af';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Completar Analogías Verbales" (dominio 4.2) y conoce las propiedades de los vehículos utilizados (ver "Vincular Mutuamente Características con sus Nombres" del dominio 2.3).

Por qué se hace así: en RFT la metáfora es una analogía entre dos redes que comparten una propiedad, física o funcional, que destaca mucho más en el vehículo que en el tema; esa diferencia marca la dirección («los gatos son dictadores» no equivale a «los dictadores son gatos») y qué funciones se transfieren (Stewart y Barnes-Holmes, 2001; Ruiz y Luciano, 2012). Por eso se usan vehículos con una sola propiedad destacada (león, tortuga, hielo) y se pide, además del significado, la transformación de funciones: aplicar la propiedad a una situación nueva. Las propiedades físicas comunes facilitan la metáfora, sobre todo a quien tiene menos razonamiento analógico (Ruiz y Luciano, 2015; Sierra et al., 2016; Criollo et al., 2018): los grupos empiezan por ellas. En los grupos 4 a 6 el mismo vehículo significa cosas distintas según el tema; las dos clases comparten opciones para que no baste con mirar el vehículo.

Fase 1 - Entrenamiento (metáfora → significado): diga la metáfora y «¿Qué quiere decir?» con las tres opciones de la clase. Elegir la trampa literal indica respuesta literal (anótelo en las notas del bloque). Ayuda: preguntar por la propiedad del vehículo («¿Cómo es el hielo?») y volver a la metáfora. Si no basta, el análisis de rasgos de Persicke et al. (2012): «¿Cómo es un león? Valiente, fuerte, tiene melena. ¿Cómo es Luis? ¿Qué tienen en común?».

Fase 2 - Test de Vinculación Mutua (significado → metáfora), sin entrenamiento: diga el significado y «¿Cómo se dice con una metáfora?», con las metáforas del grupo como opciones.

Fase 3 - Transformación de funciones, sin entrenamiento: una situación nueva en la que hay que aplicar la propiedad («Ana tiene las manos de hielo. ¿Qué le vendrá bien?»). Elegir la opción literal («Un helado») indica que el alumno no ha transferido la propiedad.

Generalización: metáforas nuevas en cuentos y conversaciones, y pedir al alumno que invente una («¿Cómo dirías con una metáfora que alguien corre mucho?»).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (metáfora → significado)
- Test de vínculo mutuo: B → A (significado → metáfora)
- Transformación de funciones: A → B (aplicar la propiedad)$t$ where id = '0e586176-56d4-4f35-8b02-c00cc0158bcb';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno sigue instrucciones directas (ver "Seguir una Instrucción que Implica una Acción" del dominio 2.3) y responde a preguntas sí/no (ver "Responder Sí o No" del dominio 1.4).

Por qué se hace así: no hay estudios RFT específicos sobre peticiones indirectas. Desde la teoría, una petición indirecta es una transformación de funciones por el contexto: la forma de pregunta («¿Me pasas la sal?») no controla la respuesta («sí»); la controla la función de la frase en esa situación (el contexto funcional). Por eso se presenta siempre en una situación real y la respuesta literal se registra como error típico.

Fase 1 - Entrenamiento directo (enunciado → función):

1. En situaciones naturales o representadas, diga el enunciado indirecto (ej. "¿Me pasas la sal?") y registre si el alumno responde a su función (pasa la sal).
2. Registre como incorrecta la respuesta solo literal ("Sí" sin pasar la sal; "Sí, tengo" sin decir la hora).
3. Intercale preguntas que sí son literales (ej. "¿Sabes montar en bici?"), en las que la respuesta correcta es "sí" o "no", para que el alumno no responda a todo con una acción.
4. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (función → enunciado), sin entrenamiento directo:

1. Plantee la necesidad y pida la petición (ej. "Quieres que alguien te pase la sal. ¿Cómo se lo pides de forma educada?").
2. Registre como correcta cualquier petición indirecta adecuada ("¿Me pasas la sal?", "¿Puedes darme la sal?").
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Generalización (sondas): peticiones indirectas de otras personas en contextos naturales (comida familiar, aula).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B (enunciado → función)
- Test de vínculo mutuo: B → A (función → petición formulada por el alumno)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'cc47f86a-2041-4506-b347-b67a8dba4efd';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno nombra los objetos A y responde correctamente a preguntas sobre sus funciones y características en presencia del objeto (ver programas de Funciones de los Objetos y Características de los dominios 2.3 y 2.4). Los estímulos B deben ser nuevos para el alumno y no tener ninguna función previa.

Fase 1 - Entrenamiento directo (A → B):

1. Presente el objeto A como muestra y los estímulos B como comparaciones, y dé la instrucción "Toca el igual" (o "Pon con el igual" si el alumno coloca la tarjeta) (ej. muestra: coche; comparaciones: #, ¬, RET).
2. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo:

1. Presente el estímulo B como muestra y los objetos A como comparaciones (ej. muestra: #; comparaciones: coche, pelota, sol), con la instrucción "Toca el igual".
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno selecciona correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa antes de pasar a la Fase 3.

Fase 3 - Test de Transformación de Funciones (solo con estímulos B), sin entrenamiento directo:

1. Retire todos los objetos A del campo visual.
2. Presente los estímulos B del grupo junto al estímulo distractor no entrenado y pregunte por funciones o características de los objetos A con los que fueron vinculados. Escriba en cada ensayo la pregunta realizada.
   Ejemplos de preguntas:
   - Grupo 1: "Señala el que sirve para viajar" (coche → Figura 1.1), "¿Cuál sirve para jugar?" (pelota → Figura 1.2), "¿Cuál sale de día?" (sol → RET)
   - Grupo 2: "¿Cuál se come?" (manzana → APFEL), "¿Cuál ladra?" (perro → HUND), "¿Cuál nos ponemos en los pies?" (zapato → SCHUH)
   - Grupo 3: "¿Cuál sirve para dormir?" (cama → Figura 3.1), "¿Cuál corta?" (tijeras → Figura 3.2), "¿Cuál vive en el agua?" (pez → Figura 3.3)
3. Varíe el tipo de pregunta (funciones, características, lugar, acciones) y no repita siempre la misma pregunta para cada estímulo.
4. Realice el primer bloque sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, se considera evidencia de transformación de funciones (DERIVADA): el estímulo arbitrario ha adquirido funciones del objeto sin haberlas entrenado.
5. Si no lo alcanza, revise que el alumno domine las funciones de A en presencia del objeto. Puede entonces enseñar la transformación con ayudas; en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar la categoría de los objetos A y el tipo de estímulo B.
2. El repertorio se considera generalizado cuando el alumno supera el Test de Vinculación Mutua y el Test de Transformación de Funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B de ese grupo.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A
- Transformación de funciones: posición conocida A → posición desconocida B
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '74a49e70-04f5-43c9-bb52-eb6ccf716a9d';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.1), "Abstraer Claves Relacionales de Oposición" y "Vincular Mutuamente Opuestos" (dominio 3.2), y relaciona estímulos arbitrarios en redes combinatorias (ver los programas en Redes Combinatorias del dominio 2.5).

Fase 1 - Entrenamiento (A → B y B → C con la clave CONTRARIO):

1. Presente la clave CONTRARIO, el estímulo A como muestra y los estímulos B como comparaciones; refuerce la selección del B entrenado.
2. Proceda igual con B → C.
3. Antes de los tests, realice un bloque de mantenimiento con ambos entrenamientos mezclados.
4. No presente nunca A y C juntos en un mismo ensayo.

Fase 2 - Test de Vinculación Mutua (B → A y C → B con la clave CONTRARIO), sin entrenamiento directo:

1. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
2. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A con la clave IGUAL), sin entrenamiento directo:

1. Presente la clave IGUAL, A como muestra y los estímulos C como comparaciones, y pida "¿Cuál es igual?". La respuesta correcta es la C de la misma clase: lo contrario de lo contrario es igual.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno elige C ante la clave CONTRARIO, o no lo elige ante la clave IGUAL, está respondiendo en coordinación y no en oposición; anótelo en las notas del bloque.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada).

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B y B → C (clave CONTRARIO)
- Test de vínculo mutuo: B → A y C → B (clave CONTRARIO)
- Test de vínculo combinatorio: A → C y C → A (clave IGUAL)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'fb163488-8824-45ef-a654-1226ac991263';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.2), incluida la sonda de generalización, y nombra cada polo por separado (ver "Vincular Mutuamente Características con sus Nombres" del dominio 2.3).

Opciones de respuesta: en la tableta, las opciones son la palabra preguntada, su contraria y la palabra de respuesta de otro par del grupo (ej. ante "¿Qué es lo contrario de despierto?": «Despierto», «Dormido», «Blando»); el alumno elige una. Elegir la palabra preguntada indica que repite lo oído; elegir la de otro par, que responde a una palabra diferente pero no opuesta (distinción y no oposición).

Fase 1 - Entrenamiento directo (A → B):

1. Pregunte "¿Qué es lo contrario de ___?" (ej. "¿Qué es lo contrario de despierto?").
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo:

1. Pregunte por el contrario del polo B (ej. "¿Qué es lo contrario de dormido?"), sin haber entrenado antes esta dirección.
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno responde correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua de oposición.
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Nota: son pares reales, por lo que el alumno puede haber aprendido ya la dirección del test fuera de las sesiones. Considere la relación DERIVADA solo si esa dirección no se ha enseñado antes; si lo sabe por su historia, anótelo en las notas del bloque.

Generalización (sondas): pares nuevos en contexto natural (ej. "La puerta está abierta; ¿cómo estaría al contrario?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("¿Qué es lo contrario de despierto?"; la respuesta es B)
- Test de vínculo mutuo: B → A ("¿Qué es lo contrario de dormido?"; la respuesta es A)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'cafdef2d-f6ac-4b7a-909e-86f67470126c';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado el programa "Transferir Funciones Apetitivas a Estímulos Arbitrarios" del dominio 2.4. Evaluación de preferencias actualizada; el alumno elige de forma consistente los estímulos preferidos frente a los no preferidos cuando se le presentan los objetos reales. Los estímulos B y C deben ser nuevos para el alumno y no tener ninguna función previa (no reutilice estímulos de los programas de vinculación mutua).

Fase 1 - Entrenamiento en serie lineal (A → B y B → C):

1. Entrene A → B: presente el estímulo A como muestra y los estímulos B como comparaciones, con la instrucción "Toca el igual", hasta alcanzar el criterio de dominio.
2. Entrene B → C: presente el estímulo B como muestra y los estímulos C como comparaciones, hasta alcanzar el criterio de dominio.
3. Antes de los tests, realice un bloque de mantenimiento con ensayos A → B y B → C mezclados.
4. No presente nunca A y C juntos en un mismo ensayo: C solo debe quedar conectado con A a través de B.
5. Alterne la posición de los estímulos entre ensayos para evitar respuestas por posición.

Fase 2 - Test de Vinculación Mutua (B → A y C → B), sin entrenamiento directo:

1. Presente B como muestra con A como comparaciones, y C como muestra con B como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si falla sistemáticamente, entrene también esa dirección de forma directa antes de continuar.

Fase 3 - Test de Vinculación Combinatoria (A → C y C → A), sin entrenamiento directo:

1. Presente A como muestra con C como comparaciones, y C como muestra con A como comparaciones.
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno selecciona correctamente, se considera evidencia de vinculación combinatoria.
4. Si falla sistemáticamente, revise primero que se mantengan las relaciones de las Fases 1 y 2 antes de entrenar directamente.

Fase 4 - Test de Transformación de Funciones (solo con estímulos C), sin entrenamiento directo:

1. Retire todos los estímulos A y B del campo visual.
2. Presente los estímulos C del grupo junto al distractor no entrenado y pida al alumno que elija: "¿Cuál quieres?" o "Elige uno" en las clases de estímulos preferidos, y "¿Cuál no quieres?" en la clase del estímulo no preferido. Escriba en cada ensayo la pregunta realizada.
3. No entregue el reforzador como consecuencia de la elección durante el test: hacerlo reforzaría directamente la respuesta al estímulo C.
4. Se considera correcta la elección del estímulo C vinculado al estímulo A por el que se pregunta.

Realice el primer bloque de cada test sin ayudas y sin reforzar diferencialmente. Si el alumno alcanza el criterio, la relación se considera DERIVADA; en la Fase 4, es evidencia de transformación de funciones a través de una red combinatoria (C nunca se relacionó directamente con A). Si no lo alcanza, puede enseñarse con ayudas, y en ese caso la relación quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Progresión entre grupos y criterio de generalización:

1. Trabaje los grupos en orden. Cada grupo nuevo debe cambiar los estímulos A (otros ejemplares) y el tipo de estímulos B y C.
2. El repertorio se considera generalizado cuando el alumno supera los tests de vinculación mutua, vinculación combinatoria y transformación de funciones de un grupo nuevo a la primera (DERIVADOS), con solo el entrenamiento A → B y B → C de ese grupo.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C y C → A
- Transformación de funciones: posición conocida A → posición desconocida C
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'b6f9ebb7-889a-4bd1-b9ae-86c16d2a73f8';
update programas_alumno set instrucciones_terapeuta = $t$Requisito previo: el alumno nombra emociones en imágenes (ver "Vincular Mutuamente Emociones con sus Nombres" del dominio 2.3) y nombra sus propias emociones (ver "Nombrar Emociones y Sensaciones Propias" del dominio 4.1).

Por qué se hace así: entender las emociones de otros es una forma de toma de perspectiva (relaciones deícticas: lo que siente él, no yo). Primero se comprende la emoción por la situación, después por lo que quiere la persona y por último por lo que cree, aunque no sea verdad (secuencia clásica del desarrollo; Wellman y Harris). En los grupos 2 y 3 la trampa es responder desde lo que quiere o sabe el alumno.

Fase 1 - Entrenamiento (situación → emoción): lea o cuente la situación sin mostrar la cara del personaje y pregunte "¿Cómo se siente…?". El alumno elige entre las opciones (en la tableta, las toca; con material, usted toca la que diga). Si falla en el grupo 2, ayude: "¿A Ana le gustan las fresas? Entonces, ¿cómo se siente?". En el grupo 3: "¿Pedro sabe que hay piedras? ¿Qué cree que hay?". Adapte el grupo 2 a las preferencias del alumno: lo mejor es que el personaje quiera lo contrario que él.

Fase 2 - Test de Vinculación Mutua (emoción → situación), sin consecuencias: "¿A quién le pasa algo que le hace sentirse triste?". El alumno elige la situación.

Generalización (sondas): situaciones reales de compañeros y personajes de cuentos ("¿Cómo crees que se siente Pablo, que no ha podido jugar?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (situación → emoción)
- Test de vínculo mutuo: B → A (emoción → situación)$t$ where id = 'a4f7314d-bb4f-4df0-a652-ffba998643e7';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno nombra acciones, objetos y colores (ver "Vincular Mutuamente Acciones con sus Nombres" y "Vincular Mutuamente Colores con sus Nombres" del dominio 2.3) y responde a preguntas "¿Quién?" (ver "Responder a Preguntas ¿Quién?" del dominio 2.4).

Fase 1 - Entrenamiento con múltiples ejemplares:

1. Describir acciones: mientras el alumno y usted realizan acciones distintas, pregunte "¿Qué estás haciendo tú?" (respuesta: "Yo salto") y "¿Qué estoy haciendo yo?" (respuesta: "Tú aplaudes").
2. Identificar a la persona por la acción: "¿Quién está saltando?" (respuesta: "Yo" o "Tú", según quién lo haga).
3. Identificar a la persona por una posesión o atributo: "¿Quién tiene una camiseta azul?", "¿Quién tiene el coche?" (respuesta: "Yo" o "Tú").
4. Pertenencia: "¿De quién es este juguete?" (respuesta: "Mío" o "Tuyo").
5. Tercera persona: con otra persona presente, "¿Qué está haciendo ella?" (respuesta: "Ella salta").
6. Alterne al azar las preguntas sobre el alumno y sobre usted, y cambie entre ensayos quién hace cada acción o tiene cada objeto, para que la respuesta quede bajo control de la perspectiva y no de una asociación fija.
7. Registre como correcta solo la respuesta con el pronombre adecuado: repetir el pronombre de la pregunta ("Tú saltas" ante "¿Qué estás haciendo tú?") es incorrecto.
8. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Generalización (sondas): otras personas (familia, compañeros) y situaciones naturales (ej. "¿De quién es esta mochila?", "¿Quién ha terminado primero?").

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → A
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = 'cc14d052-34c1-4e8d-afd3-ad5a202a9d1c';


-- 4. Vincular Mutuamente Estímulos Arbitrarios
insert into programas_base (nombre, tipo, area, dominio_id, orden, visibilidad, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, formato_recogida, nivel_rft, tipo_respuesta, opciones_respuesta,
  respuesta_por_fase, secuencia_rft, consignas, opciones_clase, activo, creado_por)
select 'Vincular Mutuamente Estímulos Arbitrarios', 'rft', '2.2 · Vinculación Mutua', (select id from dominios_curriculo where nivel = 2 and numero = 2), 1, pb.visibilidad,
  $t$Tras aprender a emparejar figuras sin nombre ni función (A → B), el alumno empareja también al revés (B → A) sin entrenarlo, y lo hace con figuras nuevas de cada grupo: aprende que una relación de coordinación va en los dos sentidos, sin necesidad de nombres (Luciano et al., 2009; Luciano, Gómez-Becerra y Rodríguez-Valverde, 2007).$t$, $t$Grupos de 3 clases con 2 miembros. Todas las figuras las dibuja la tableta (abstractas, símbolos, criaturas y objetos inventados): no tienen nombre ni función para el alumno.

A: Figura muestra
B: Figura que «va con» A, sin parecido físico con ella (salvo en los grupos puente)

Grupos puente, que se trabajan siempre: en el grupo 1, B tiene el mismo color que A y otra forma (la comparación correcta se parece a la muestra; Luciano et al., 2009, proponen empezar así y cambiarla poco a poco); en el grupo 2, una clase es idéntica y las otras dos arbitrarias (bloque que mezcla relaciones arbitrarias y no arbitrarias). Del grupo 3 en adelante, cada grupo cambia el tipo de figura y, a partir del 6, la forma de decir la clave.$t$, $t$Requisito previo: el alumno ha superado "Igualar Imágenes" (dominio 2.1): empareja figuras idénticas bajo la clave.

Por qué se hace así: según Luciano et al. (2009), después de la igualación de identidad hay que establecer el control de la clave con estímulos arbitrarios, entrenando una dirección y probando la otra con varios sets distintos (entrenamiento en múltiples ejemplares). El naming es una forma de coordinación, pero no es necesario para que aparezca la bidireccionalidad: se ha conseguido sin él (Luciano, Gómez-Becerra y Rodríguez-Valverde, 2007). Por eso las figuras no tienen nombre.

Fase 1 - Entrenamiento (A → B): la tableta muestra la figura A y, debajo, las tres B del grupo, con la clave "Toca el que va con este". Refuerce las respuestas correctas y use la corrección del error hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo: la tableta muestra la figura B y las tres A del grupo. No refuerce diferencialmente (no diga si es correcto o no), pero registre la respuesta. Si el alumno elige la A que le corresponde sin haberlo entrenado, la relación es simétrica para él.

Grupos:
1. Puente: B es del mismo color que A, con otra forma.
2. Mixto: una pareja idéntica y dos arbitrarias.
3 a 5. Arbitrarios: abstracta → símbolo, criatura → abstracta, objeto inventado → criatura.
6 a 8. Clave ampliada: "¿Cuál es lo mismo que este?" (6), "¿Cuál va con este?" (7) y las tres claves alternadas (8). Luciano et al. (2009) recomiendan ampliar la clave solo cuando ya se ha dominado con una.

Trabaje los grupos en orden. La prueba de que la habilidad se ha generalizado es que, en un grupo nuevo, el primer bloque del test B → A salga bien sin ayudas (relación DERIVADA). Si el alumno no deriva, entrene también B → A en ese grupo (quedará DOMINADA, no derivada), vuelva al grupo 1 si hace falta y siga con el siguiente grupo: la bidireccionalidad aparece con la historia de varios ejemplos, no con uno solo.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Forma de respuesta: solo como oyente (elegir la figura). Las figuras no tienen nombre, así que no hay respuesta de hablante: elija siempre "Oyente".

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B
- Test de vínculo mutuo: B → A

Fuera de la tableta (sin registro): lo mismo con tarjetas o fichas sin nombre y objetos que no conoce: "Dame lo que va con esto", entrenando una dirección y comprobando la otra.$t$, $t$(Aplicables en la fase de entrenamiento, o en el test solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la figura correcta
- Visual: reducir el número de figuras o resaltar la correcta
- Física parcial: guiar la mano hacia la figura correcta
- Modelado: el terapeuta empareja primero otra pareja como ejemplo$t$,
  10, 3, 90, 'coordinacion', 'ensayo_discreto', 'mutuo', 'seleccion', null, '{}'::jsonb,
  $j$[{"fase": "entrenamiento", "origen": "A", "destino": "B"}, {"fase": "test_mutuo", "origen": "B", "destino": "A"}]$j$::jsonb,
  $j${"pasos": {"entrenamiento:A→B": "Toca el que va con este", "test_mutuo:B→A": "Toca el que va con este"}, "alternativas": {"A→B": "¿Cuál va con este?", "B→A": "¿Cuál va con este?"}}$j$::jsonb,
  false, true, pb.creado_por
from programas_base pb where pb.clinica_id is null and pb.nombre = 'Igualar Imágenes'
and not exists (select 1 from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios');

with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 1', 'Grupo 1', 1, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 1') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A1', 'A', $t$Figura 1A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-1a", "v": 0, "c": 0}$j$::jsonb), ('B1', 'B', $t$Figura 1B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-1b", "v": 2, "c": 0}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 2', 'Grupo 1', 2, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 2') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A2', 'A', $t$Figura 2A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-2a", "v": 1, "c": 4}$j$::jsonb), ('B2', 'B', $t$Figura 2B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-2b", "v": 0, "c": 4}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 3', 'Grupo 1', 3, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 3') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A3', 'A', $t$Figura 3A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-3a", "v": 2, "c": 7}$j$::jsonb), ('B3', 'B', $t$Figura 3B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-1-3b", "v": 1, "c": 7}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 4', 'Grupo 2', 4, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 4') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A4', 'A', $t$Figura 4A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-1a", "v": 0, "c": 1}$j$::jsonb), ('B4', 'B', $t$Figura 4B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-1a", "v": 0, "c": 1}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 5', 'Grupo 2', 5, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 5') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A5', 'A', $t$Figura 5A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-2a", "v": 1, "c": 5}$j$::jsonb), ('B5', 'B', $t$Figura 5B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-2b", "v": 2, "c": 8}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 6', 'Grupo 2', 6, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 6') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A6', 'A', $t$Figura 6A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-3a", "v": 2, "c": 3}$j$::jsonb), ('B6', 'B', $t$Figura 6B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-2-3b", "v": 0, "c": 6}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 7', 'Grupo 3', 7, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 7') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A7', 'A', $t$Figura 7A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-3-1a", "v": 0, "c": 2}$j$::jsonb), ('B7', 'B', $t$Figura 7B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-3-1b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 8', 'Grupo 3', 8, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 8') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A8', 'A', $t$Figura 8A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-3-2a", "v": 1, "c": 6}$j$::jsonb), ('B8', 'B', $t$Figura 8B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-3-2b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 9', 'Grupo 3', 9, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 9') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A9', 'A', $t$Figura 9A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-3-3a", "v": 2, "c": 9}$j$::jsonb), ('B9', 'B', $t$Figura 9B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-3-3b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 10', 'Grupo 4', 10, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 10') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A10', 'A', $t$Figura 10A$t$, null, $j${"fig": "criatura", "s": "rft-vm-4-1a"}$j$::jsonb), ('B10', 'B', $t$Figura 10B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-4-1b", "v": 0, "c": 3}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 11', 'Grupo 4', 11, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 11') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A11', 'A', $t$Figura 11A$t$, null, $j${"fig": "criatura", "s": "rft-vm-4-2a"}$j$::jsonb), ('B11', 'B', $t$Figura 11B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-4-2b", "v": 1, "c": 7}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 12', 'Grupo 4', 12, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 12') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A12', 'A', $t$Figura 12A$t$, null, $j${"fig": "criatura", "s": "rft-vm-4-3a"}$j$::jsonb), ('B12', 'B', $t$Figura 12B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-4-3b", "v": 2, "c": 0}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 13', 'Grupo 5', 13, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 13') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A13', 'A', $t$Figura 13A$t$, null, $j${"fig": "objeto", "s": "rft-vm-5-1a"}$j$::jsonb), ('B13', 'B', $t$Figura 13B$t$, null, $j${"fig": "criatura", "s": "rft-vm-5-1b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 14', 'Grupo 5', 14, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 14') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A14', 'A', $t$Figura 14A$t$, null, $j${"fig": "objeto", "s": "rft-vm-5-2a"}$j$::jsonb), ('B14', 'B', $t$Figura 14B$t$, null, $j${"fig": "criatura", "s": "rft-vm-5-2b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 15', 'Grupo 5', 15, null, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 15') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A15', 'A', $t$Figura 15A$t$, null, $j${"fig": "objeto", "s": "rft-vm-5-3a"}$j$::jsonb), ('B15', 'B', $t$Figura 15B$t$, null, $j${"fig": "criatura", "s": "rft-vm-5-3b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 16', 'Grupo 6', 16, $j${"entrenamiento:A→B": "¿Cuál es lo mismo que este?", "test_mutuo:B→A": "¿Cuál es lo mismo que este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 16') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A16', 'A', $t$Figura 16A$t$, null, $j${"fig": "simbolo", "s": "rft-vm-6-1a"}$j$::jsonb), ('B16', 'B', $t$Figura 16B$t$, null, $j${"fig": "objeto", "s": "rft-vm-6-1b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 17', 'Grupo 6', 17, $j${"entrenamiento:A→B": "¿Cuál es lo mismo que este?", "test_mutuo:B→A": "¿Cuál es lo mismo que este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 17') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A17', 'A', $t$Figura 17A$t$, null, $j${"fig": "simbolo", "s": "rft-vm-6-2a"}$j$::jsonb), ('B17', 'B', $t$Figura 17B$t$, null, $j${"fig": "objeto", "s": "rft-vm-6-2b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 18', 'Grupo 6', 18, $j${"entrenamiento:A→B": "¿Cuál es lo mismo que este?", "test_mutuo:B→A": "¿Cuál es lo mismo que este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 18') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A18', 'A', $t$Figura 18A$t$, null, $j${"fig": "simbolo", "s": "rft-vm-6-3a"}$j$::jsonb), ('B18', 'B', $t$Figura 18B$t$, null, $j${"fig": "objeto", "s": "rft-vm-6-3b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 19', 'Grupo 7', 19, $j${"entrenamiento:A→B": "¿Cuál va con este?", "test_mutuo:B→A": "¿Cuál va con este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 19') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A19', 'A', $t$Figura 19A$t$, null, $j${"fig": "criatura", "s": "rft-vm-7-1a"}$j$::jsonb), ('B19', 'B', $t$Figura 19B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-7-1b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 20', 'Grupo 7', 20, $j${"entrenamiento:A→B": "¿Cuál va con este?", "test_mutuo:B→A": "¿Cuál va con este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 20') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A20', 'A', $t$Figura 20A$t$, null, $j${"fig": "criatura", "s": "rft-vm-7-2a"}$j$::jsonb), ('B20', 'B', $t$Figura 20B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-7-2b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 21', 'Grupo 7', 21, $j${"entrenamiento:A→B": "¿Cuál va con este?", "test_mutuo:B→A": "¿Cuál va con este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 21') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A21', 'A', $t$Figura 21A$t$, null, $j${"fig": "criatura", "s": "rft-vm-7-3a"}$j$::jsonb), ('B21', 'B', $t$Figura 21B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-7-3b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 22', 'Grupo 8', 22, $j${"entrenamiento:A→B": "Toca el que va con este", "test_mutuo:B→A": "Toca el que va con este"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 22') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A22', 'A', $t$Figura 22A$t$, null, $j${"fig": "abstracta", "s": "rft-vm-8-1a", "v": 1, "c": 2}$j$::jsonb), ('B22', 'B', $t$Figura 22B$t$, null, $j${"fig": "criatura", "s": "rft-vm-8-1b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 23', 'Grupo 8', 23, $j${"entrenamiento:A→B": "¿Cuál es lo mismo que este?", "test_mutuo:B→A": "¿Cuál es lo mismo que este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 23') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A23', 'A', $t$Figura 23A$t$, null, $j${"fig": "objeto", "s": "rft-vm-8-2a"}$j$::jsonb), ('B23', 'B', $t$Figura 23B$t$, null, $j${"fig": "simbolo", "s": "rft-vm-8-2b"}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), 'Clase 24', 'Grupo 8', 24, $j${"entrenamiento:A→B": "¿Cuál va con este?", "test_mutuo:B→A": "¿Cuál va con este?"}$j$::jsonb, $j${}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') and nombre = 'Clase 24') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A24', 'A', $t$Figura 24A$t$, null, $j${"fig": "simbolo", "s": "rft-vm-8-3a"}$j$::jsonb), ('B24', 'B', $t$Figura 24B$t$, null, $j${"fig": "abstracta", "s": "rft-vm-8-3b", "v": 0, "c": 5}$j$::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);

-- 5. Vincular Mutuamente Relaciones de Coordinación
insert into programas_base (nombre, tipo, area, dominio_id, orden, visibilidad, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, formato_recogida, nivel_rft, tipo_respuesta, opciones_respuesta,
  respuesta_por_fase, secuencia_rft, opciones_clase, activo, creado_por)
select 'Vincular Mutuamente Relaciones de Coordinación', 'rft', '2.2 · Vinculación Mutua', (select id from dominios_curriculo where nivel = 2 and numero = 2), 2, pb.visibilidad,
  $t$A partir de una relación de coordinación dicha con palabras entre una palabra inventada y un objeto conocido («Un daxi es una pelota»), el alumno identifica el objeto (¿Qué es un daxi?), deriva la relación inversa (Una pelota es un… daxi) y responde ante la palabra inventada según la función del objeto («Quiero jugar. ¿Me sirve un daxi?» → Sí), como oyente y como hablante, con la clave «es» y después «es lo mismo que», «es como», «va con» y «significa» (Luciano et al., 2009).$t$, $t$Grupos de 3 clases con 2 miembros:

A: Objeto conocido por el alumno, con una función clara (la pelota, para jugar; la cama, para dormir), en imagen
B: Palabra inventada que se dice con la relación (un daxi), o una palabra de otro idioma en el grupo 8 («cane» significa perro)

Clave como en Luciano et al. (2009): primero «es» (grupos 1 a 3) y, una vez dominada, otras formas de decir lo mismo: «es lo mismo que» (4), «es como» (5), «va con» (6 y 7) y «significa» (8). En la tableta, las opciones del entrenamiento son las imágenes de los tres objetos del grupo; las del test mutuo, las tres palabras inventadas, que la tableta dice una a una; en la transformación, «Sí» y «No». La mitad de las preguntas de transformación tienen respuesta «No», para que no se acierte diciendo siempre «Sí».$t$, $t$Requisito previo: el alumno ha superado "Vincular Mutuamente Estímulos Arbitrarios" (dominio 2.2), reconoce como oyente los objetos que se usan y sabe para qué sirven ("¿Con qué jugamos?"). Si no conoce un objeto o su función, cámbielo en el PEI por otro que sí conozca.

Por qué se hace así: en el programa anterior la coordinación se aprende emparejando; aquí se dice con palabras, como en el lenguaje natural ("esto es un plátano"). El alumno no aprende el nombre de nada nuevo: deriva lo que no se le ha dicho. Es el mismo formato que siguen después distinción, oposición y los demás marcos del nivel 3 (Luciano et al., 2009).

Fase 1 - Entrenamiento (B → A): diga la relación y pregunte por el objeto: "Un daxi es una pelota. ¿Qué es un daxi?" (respuesta: la pelota). Refuerce y use la corrección del error hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (A → B), sin entrenamiento directo: "Un daxi es una pelota. Entonces, una pelota es un…" (respuesta: daxi). Como oyente, la tableta dice las tres palabras inventadas del grupo y el alumno toca la suya. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Fase 3 - Test de Transformación de Funciones (A → B), sin entrenamiento directo: "Un daxi es una pelota. Quiero jugar. ¿Me sirve un daxi?" (Sí); "Un mepo es una cama. Tengo hambre. ¿Me puedo comer un mepo?" (No). No refuerce diferencialmente. Responder siempre "Sí" indica que no atiende a la pregunta; responder "No" cuando es "Sí", que la función del objeto no pasa a la palabra.

Claves por grupo: «es» (1 a 3), «es lo mismo que» (4), «es como» (5), «va con» (6 y 7) y «significa» (8, con palabras de otro idioma: "«Cane» significa perro. ¿Qué significa cane?"). No pase a una clave nueva hasta que la anterior esté dominada.

Tener sentido (Luciano et al., 2009, 6.1.4): a partir del grupo 4, añada en cada bloque uno o dos ensayos de control que no puntúan (botón de ensayo de control), mezclando dos clases del grupo: "La sefa es lo mismo que la galleta y el zuno es lo mismo que el lápiz. ¿Va la sefa con el zuno?" (No); "¿Tiene sentido pintar con una sefa?" (No). Reaccione con naturalidad ("¡Eso no tiene sentido!"): estos juegos "tontos" enseñan a detectar lo que no encaja y suelen divertir.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, la tableta solo dice la frase: el alumno responde ("la pelota", "daxi", "sí") y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta, practique primero «Con fichas iguales» (una ficha igual por cada palabra, que se ve al decirla). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: B → A ("¿Qué es un daxi?"; la respuesta es A)
- Test de vínculo mutuo: A → B ("Una pelota es un…"; la respuesta es B)
- Transformación de funciones: A → B ("¿Me sirve un daxi?"; «Sí» o «No»)

Fuera de la tableta (sin registro): en el juego, ponga nombres inventados a muñecos, cajas o juguetes ("Este es el daxi; el daxi es una pelota") y pida cosas que solo se pueden hacer si se ha derivado la relación ("Dame algo para jugar").$t$, $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Verbal parcial: repetir la relación ("Un daxi es una pelota") antes de la pregunta
- Visual: «Con fichas iguales», o poner la imagen del objeto junto a una tarjeta con la palabra inventada y retirarla antes de la pregunta
- Gestual: señalar la opción correcta en la pantalla (solo como oyente)
- Modelado: el terapeuta responde primero con otra pareja como ejemplo$t$,
  10, 3, 90, 'coordinacion', 'ensayo_discreto', 'mutuo', 'seleccion', null,
  $j${"test_mutuo": {"tipo": "opciones", "opciones": []}, "transformacion_funciones": {"tipo": "opciones", "opciones": ["Sí", "No"]}}$j$::jsonb,
  $j$[{"fase": "entrenamiento", "origen": "B", "destino": "A"}, {"fase": "test_mutuo", "origen": "A", "destino": "B"}, {"fase": "transformacion_funciones", "origen": "A", "destino": "B"}]$j$::jsonb,
  false, true, pb.creado_por
from programas_base pb where pb.clinica_id is null and pb.nombre = 'Igualar Imágenes'
and not exists (select 1 from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación');

with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 1', 'Grupo 1', 1, $j${"entrenamiento:B→A": "Un daxi es una pelota. ¿Qué es un daxi?", "test_mutuo:A→B": "Un daxi es una pelota. Entonces, una pelota es un…", "transformacion_funciones:A→B": "Un daxi es una pelota. Quiero jugar. ¿Me sirve un daxi?"}$j$::jsonb, $j${"test_mutuo:A→B": "daxi", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["daxi", "mepo", "rupi"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 1') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A1', 'A', $t$Pelota$t$, $t$objetos/pelota$t$, null::jsonb), ('B1', 'B', $t$«daxi»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 2', 'Grupo 1', 2, $j${"entrenamiento:B→A": "Un mepo es una cama. ¿Qué es un mepo?", "test_mutuo:A→B": "Un mepo es una cama. Entonces, una cama es un…", "transformacion_funciones:A→B": "Un mepo es una cama. Tengo hambre. ¿Me puedo comer un mepo?"}$j$::jsonb, $j${"test_mutuo:A→B": "mepo", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["mepo", "rupi", "daxi"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 2') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A2', 'A', $t$Cama$t$, $t$muebles/cama$t$, null::jsonb), ('B2', 'B', $t$«mepo»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 3', 'Grupo 1', 3, $j${"entrenamiento:B→A": "Un rupi es un vaso. ¿Qué es un rupi?", "test_mutuo:A→B": "Un rupi es un vaso. Entonces, un vaso es un…", "transformacion_funciones:A→B": "Un rupi es un vaso. Tengo sed. ¿Puedo beber agua en un rupi?"}$j$::jsonb, $j${"test_mutuo:A→B": "rupi", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["rupi", "daxi", "mepo"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 3') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A3', 'A', $t$Vaso$t$, $t$utensilios-de-cocina/vaso$t$, null::jsonb), ('B3', 'B', $t$«rupi»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 4', 'Grupo 2', 4, $j${"entrenamiento:B→A": "Una fena es una manzana. ¿Qué es una fena?", "test_mutuo:A→B": "Una fena es una manzana. Entonces, una manzana es una…", "transformacion_funciones:A→B": "Una fena es una manzana. Tengo sueño. ¿Puedo dormir en una fena?"}$j$::jsonb, $j${"test_mutuo:A→B": "fena", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["fena", "lobi", "tuso"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 4') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A4', 'A', $t$Manzana$t$, $t$alimentos/manzana$t$, null::jsonb), ('B4', 'B', $t$«fena»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 5', 'Grupo 2', 5, $j${"entrenamiento:B→A": "Un lobi es un zapato. ¿Qué es un lobi?", "test_mutuo:A→B": "Un lobi es un zapato. Entonces, un zapato es un…", "transformacion_funciones:A→B": "Un lobi es un zapato. ¿Me puedo poner un lobi en el pie?"}$j$::jsonb, $j${"test_mutuo:A→B": "lobi", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["lobi", "tuso", "fena"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 5') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A5', 'A', $t$Zapato$t$, $t$prendas-de-vestir/zapatos$t$, null::jsonb), ('B5', 'B', $t$«lobi»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 6', 'Grupo 2', 6, $j${"entrenamiento:B→A": "Un tuso es un coche. ¿Qué es un tuso?", "test_mutuo:A→B": "Un tuso es un coche. Entonces, un coche es un…", "transformacion_funciones:A→B": "Un tuso es un coche. Tengo sed. ¿Puedo beber en un tuso?"}$j$::jsonb, $j${"test_mutuo:A→B": "tuso", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["tuso", "fena", "lobi"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 6') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A6', 'A', $t$Coche$t$, $t$vehiculos/coche$t$, null::jsonb), ('B6', 'B', $t$«tuso»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 7', 'Grupo 3', 7, $j${"entrenamiento:B→A": "Una gami es una silla. ¿Qué es una gami?", "test_mutuo:A→B": "Una gami es una silla. Entonces, una silla es una…", "transformacion_funciones:A→B": "Una gami es una silla. Estoy cansado. ¿Me puedo sentar en una gami?"}$j$::jsonb, $j${"test_mutuo:A→B": "gami", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["gami", "nela", "piru"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 7') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A7', 'A', $t$Silla$t$, $t$muebles/silla$t$, null::jsonb), ('B7', 'B', $t$«gami»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 8', 'Grupo 3', 8, $j${"entrenamiento:B→A": "Una nela es una cuchara. ¿Qué es una nela?", "test_mutuo:A→B": "Una nela es una cuchara. Entonces, una cuchara es una…", "transformacion_funciones:A→B": "Una nela es una cuchara. Tengo sueño. ¿Puedo dormir en una nela?"}$j$::jsonb, $j${"test_mutuo:A→B": "nela", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["nela", "piru", "gami"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 8') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A8', 'A', $t$Cuchara$t$, $t$utensilios-de-cocina/cuchara$t$, null::jsonb), ('B8', 'B', $t$«nela»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 9', 'Grupo 3', 9, $j${"entrenamiento:B→A": "Un piru es un peine. ¿Qué es un piru?", "test_mutuo:A→B": "Un piru es un peine. Entonces, un peine es un…", "transformacion_funciones:A→B": "Un piru es un peine. Quiero peinarme. ¿Me sirve un piru?"}$j$::jsonb, $j${"test_mutuo:A→B": "piru", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["piru", "gami", "nela"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 9') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A9', 'A', $t$Peine$t$, $t$objetos/peine$t$, null::jsonb), ('B9', 'B', $t$«piru»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 10', 'Grupo 4', 10, $j${"entrenamiento:B→A": "La sefa es lo mismo que la galleta. ¿Qué es lo mismo que la sefa?", "test_mutuo:A→B": "La sefa es lo mismo que la galleta. ¿Qué es lo mismo que la galleta?", "transformacion_funciones:A→B": "La sefa es lo mismo que la galleta. Tengo hambre. ¿Me puedo comer la sefa?"}$j$::jsonb, $j${"test_mutuo:A→B": "sefa", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["sefa", "vola", "zuno"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 10') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A10', 'A', $t$Galleta$t$, $t$alimentos/galleta$t$, null::jsonb), ('B10', 'B', $t$«sefa»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 11', 'Grupo 4', 11, $j${"entrenamiento:B→A": "La vola es lo mismo que la toalla. ¿Qué es lo mismo que la vola?", "test_mutuo:A→B": "La vola es lo mismo que la toalla. ¿Qué es lo mismo que la toalla?", "transformacion_funciones:A→B": "La vola es lo mismo que la toalla. Tengo hambre. ¿Me puedo comer la vola?"}$j$::jsonb, $j${"test_mutuo:A→B": "vola", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["vola", "zuno", "sefa"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 11') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A11', 'A', $t$Toalla$t$, $t$objetos/toalla$t$, null::jsonb), ('B11', 'B', $t$«vola»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 12', 'Grupo 4', 12, $j${"entrenamiento:B→A": "El zuno es lo mismo que el lápiz. ¿Qué es lo mismo que el zuno?", "test_mutuo:A→B": "El zuno es lo mismo que el lápiz. ¿Qué es lo mismo que el lápiz?", "transformacion_funciones:A→B": "El zuno es lo mismo que el lápiz. Quiero pintar. ¿Me sirve el zuno?"}$j$::jsonb, $j${"test_mutuo:A→B": "zuno", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["zuno", "sefa", "vola"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 12') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A12', 'A', $t$Lápiz$t$, $t$material-escolar/lapiz$t$, null::jsonb), ('B12', 'B', $t$«zuno»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 13', 'Grupo 5', 13, $j${"entrenamiento:B→A": "El kepo es como el pijama. ¿Qué es como el kepo?", "test_mutuo:A→B": "El kepo es como el pijama. ¿Qué es como el pijama?", "transformacion_funciones:A→B": "El kepo es como el pijama. Tengo hambre. ¿Me puedo comer el kepo?"}$j$::jsonb, $j${"test_mutuo:A→B": "kepo", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["kepo", "doli", "fipa"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 13') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A13', 'A', $t$Pijama$t$, $t$prendas-de-vestir/pijama$t$, null::jsonb), ('B13', 'B', $t$«kepo»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 14', 'Grupo 5', 14, $j${"entrenamiento:B→A": "El doli es como el plato. ¿Qué es como el doli?", "test_mutuo:A→B": "El doli es como el plato. ¿Qué es como el plato?", "transformacion_funciones:A→B": "El doli es como el plato. Quiero poner la comida. ¿Me sirve el doli?"}$j$::jsonb, $j${"test_mutuo:A→B": "doli", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["doli", "fipa", "kepo"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 14') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A14', 'A', $t$Plato$t$, $t$utensilios-de-cocina/plato$t$, null::jsonb), ('B14', 'B', $t$«doli»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 15', 'Grupo 5', 15, $j${"entrenamiento:B→A": "La fipa es como la bicicleta. ¿Qué es como la fipa?", "test_mutuo:A→B": "La fipa es como la bicicleta. ¿Qué es como la bicicleta?", "transformacion_funciones:A→B": "La fipa es como la bicicleta. Quiero ir al parque. ¿Puedo ir en la fipa?"}$j$::jsonb, $j${"test_mutuo:A→B": "fipa", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["fipa", "kepo", "doli"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 15') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A15', 'A', $t$Bicicleta$t$, $t$vehiculos/bicicleta$t$, null::jsonb), ('B15', 'B', $t$«fipa»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 16', 'Grupo 6', 16, $j${"entrenamiento:B→A": "El nifo va con el paraguas. ¿Qué va con el nifo?", "test_mutuo:A→B": "El nifo va con el paraguas. ¿Qué va con el paraguas?", "transformacion_funciones:A→B": "El nifo va con el paraguas. Está lloviendo. ¿Me sirve el nifo para no mojarme?"}$j$::jsonb, $j${"test_mutuo:A→B": "nifo", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["nifo", "mabo", "rasi"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 16') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A16', 'A', $t$Paraguas$t$, $t$objetos/paraguas$t$, null::jsonb), ('B16', 'B', $t$«nifo»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 17', 'Grupo 6', 17, $j${"entrenamiento:B→A": "El mabo va con el cepillo de dientes. ¿Qué va con el mabo?", "test_mutuo:A→B": "El mabo va con el cepillo de dientes. ¿Qué va con el cepillo de dientes?", "transformacion_funciones:A→B": "El mabo va con el cepillo de dientes. Estoy cansado. ¿Me puedo sentar en el mabo?"}$j$::jsonb, $j${"test_mutuo:A→B": "mabo", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["mabo", "rasi", "nifo"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 17') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A17', 'A', $t$Cepillo de dientes$t$, $t$objetos/cepillo-de-dientes$t$, null::jsonb), ('B17', 'B', $t$«mabo»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 18', 'Grupo 6', 18, $j${"entrenamiento:B→A": "El rasi va con el pan. ¿Qué va con el rasi?", "test_mutuo:A→B": "El rasi va con el pan. ¿Qué va con el pan?", "transformacion_funciones:A→B": "El rasi va con el pan. Tengo hambre. ¿Me puedo comer el rasi?"}$j$::jsonb, $j${"test_mutuo:A→B": "rasi", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["rasi", "nifo", "mabo"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 18') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A18', 'A', $t$Pan$t$, $t$alimentos/pan$t$, null::jsonb), ('B18', 'B', $t$«rasi»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 19', 'Grupo 7', 19, $j${"entrenamiento:B→A": "El tefi va con el sofá. ¿Qué va con el tefi?", "test_mutuo:A→B": "El tefi va con el sofá. ¿Qué va con el sofá?", "transformacion_funciones:A→B": "El tefi va con el sofá. Tengo sed. ¿Puedo beber en el tefi?"}$j$::jsonb, $j${"test_mutuo:A→B": "tefi", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["tefi", "wupa", "cuni"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 19') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A19', 'A', $t$Sofá$t$, $t$muebles/sofa$t$, null::jsonb), ('B19', 'B', $t$«tefi»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 20', 'Grupo 7', 20, $j${"entrenamiento:B→A": "La wupa va con la llave. ¿Qué va con la wupa?", "test_mutuo:A→B": "La wupa va con la llave. ¿Qué va con la llave?", "transformacion_funciones:A→B": "La wupa va con la llave. Quiero abrir la puerta. ¿Me sirve la wupa?"}$j$::jsonb, $j${"test_mutuo:A→B": "wupa", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["wupa", "cuni", "tefi"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 20') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A20', 'A', $t$Llave$t$, $t$objetos/llave$t$, null::jsonb), ('B20', 'B', $t$«wupa»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 21', 'Grupo 7', 21, $j${"entrenamiento:B→A": "El cuni va con el gorro. ¿Qué va con el cuni?", "test_mutuo:A→B": "El cuni va con el gorro. ¿Qué va con el gorro?", "transformacion_funciones:A→B": "El cuni va con el gorro. Tengo frío en la cabeza. ¿Me puedo poner el cuni?"}$j$::jsonb, $j${"test_mutuo:A→B": "cuni", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["cuni", "tefi", "wupa"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 21') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A21', 'A', $t$Gorro$t$, $t$prendas-de-vestir/gorro$t$, null::jsonb), ('B21', 'B', $t$«cuni»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 22', 'Grupo 8', 22, $j${"entrenamiento:B→A": "«Cane» significa perro. ¿Qué significa cane?", "test_mutuo:A→B": "«Cane» significa perro. ¿Qué palabra significa perro?", "transformacion_funciones:A→B": "«Cane» significa perro. ¿Ladra un cane?"}$j$::jsonb, $j${"test_mutuo:A→B": "cane", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["cane", "latte", "tavolo"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 22') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A22', 'A', $t$Perro$t$, $t$animales-de-granja/perro$t$, null::jsonb), ('B22', 'B', $t$«cane»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 23', 'Grupo 8', 23, $j${"entrenamiento:B→A": "«Latte» significa leche. ¿Qué significa latte?", "test_mutuo:A→B": "«Latte» significa leche. ¿Qué palabra significa leche?", "transformacion_funciones:A→B": "«Latte» significa leche. Tengo sed. ¿Me puedo beber el latte?"}$j$::jsonb, $j${"test_mutuo:A→B": "latte", "transformacion_funciones:A→B": "Sí"}$j$::jsonb, $j${"test_mutuo:A→B": ["latte", "tavolo", "cane"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 23') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A23', 'A', $t$Leche$t$, $t$alimentos/leche$t$, null::jsonb), ('B23', 'B', $t$«latte»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);
with nueva as (
  insert into clases_rft_base (programa_base_id, nombre, grupo, orden, consignas, respuestas_esperadas, opciones_por_fase)
  select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), 'Clase 24', 'Grupo 8', 24, $j${"entrenamiento:B→A": "«Tavolo» significa mesa. ¿Qué significa tavolo?", "test_mutuo:A→B": "«Tavolo» significa mesa. ¿Qué palabra significa mesa?", "transformacion_funciones:A→B": "«Tavolo» significa mesa. Tengo hambre. ¿Me puedo comer un tavolo?"}$j$::jsonb, $j${"test_mutuo:A→B": "tavolo", "transformacion_funciones:A→B": "No"}$j$::jsonb, $j${"test_mutuo:A→B": ["tavolo", "cane", "latte"]}$j$::jsonb
  where not exists (select 1 from clases_rft_base where programa_base_id = (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación') and nombre = 'Clase 24') returning id)
insert into estimulos_rft_base (clase_base_id, etiqueta, posicion, nombre, concepto_imagen, pantalla)
select id, x.etiqueta, x.posicion, x.nombre, x.concepto, x.pantalla from nueva, (values ('A24', 'A', $t$Mesa$t$, $t$muebles/mesa$t$, null::jsonb), ('B24', 'B', $t$«tavolo»$t$, null, null::jsonb)) x(etiqueta, posicion, nombre, concepto, pantalla);

-- 6. Requisitos
insert into requisitos_programa (programa_base_id, requisito_id) select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios'), (select id from programas_base where clinica_id is null and nombre = 'Igualar Imágenes') on conflict do nothing;
insert into requisitos_programa (programa_base_id, requisito_id) select (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación'), (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') on conflict do nothing;
insert into requisitos_programa (programa_base_id, requisito_id)
select id, (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios') from programas_base where clinica_id is null and activo and nombre in (
  'Transferir Funciones de Objetos Conocidos a Estímulos Arbitrarios', 'Transferir Funciones Apetitivas a Estímulos Arbitrarios',
  'Transferir Funciones de Evitación a Estímulos Arbitrarios', 'Transferir Funciones Discriminativas a Estímulos Arbitrarios',
  'Transferir Funciones Emocionales a Estímulos Arbitrarios') on conflict do nothing;

-- 7. Área de todos los programas del nivel 2 (y de sus copias en los PEI)
update programas_base p set area = d.codigo || ' · ' || d.nombre from dominios_curriculo d where d.id = p.dominio_id and d.nivel = 2 and p.area is distinct from d.codigo || ' · ' || d.nombre;
update programas_alumno pa set area = pb.area from programas_base pb where pb.id = pa.programa_base_id and pb.dominio_id in (select id from dominios_curriculo where nivel = 2) and pa.area is distinct from pb.area;

-- 8. Ítem de tableta para «Comprobar ahora» en la entrevista (pregunta del 2.2): entrenamiento A → B por
-- bloques y 4 ensayos de test B → A. Inactivo: la evaluación estandarizada ya no se usa
insert into evaluacion_items (codigo, tipo, nivel, dominio_id, orden, titulo, formatos, relacional, consigna, ensayos, activo, guion)
select 'EV-VM-1', 'item', 2, (select id from dominios_curriculo where nivel = 2 and numero = 2), 0, 'Vinculación mutua con figuras', array['tableta'], true,
  'Toca el que va con este', 6, false, $j$[{"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-2b"}, {"fig": "simbolo", "s": "EV-VM-ev-3b"}]}, {"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-2b"}, {"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-3b"}]}, {"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-3b"}, {"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-2b"}]}, {"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-2b"}, {"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-3b"}]}, {"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-3b"}, {"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-2b"}]}, {"fase": "entrenamiento", "consigna": "Toca el que va con este", "modelo": {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, "opciones": [{"fig": "simbolo", "s": "EV-VM-ev-1b"}, {"fig": "simbolo", "s": "EV-VM-ev-2b"}, {"fig": "simbolo", "s": "EV-VM-ev-3b"}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-2b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-1b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-3b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}, {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-1b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-3b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}, {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}]}, {"fase": "test", "consigna": "Toca el que va con este", "modelo": {"fig": "simbolo", "s": "EV-VM-ev-2b"}, "opciones": [{"fig": "abstracta", "s": "EV-VM-ev-2a", "v": 1, "c": 6}, {"fig": "abstracta", "s": "EV-VM-ev-1a", "v": 0, "c": 2}, {"fig": "abstracta", "s": "EV-VM-ev-3a", "v": 2, "c": 9}]}]$j$::jsonb
where not exists (select 1 from evaluacion_items where codigo = 'EV-VM-1');

commit;
