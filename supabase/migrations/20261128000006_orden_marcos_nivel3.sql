-- Orden de los marcos del nivel 3 según Luciano et al. (2009, apartado 7: en el lenguaje natural la
-- coordinación aparece primero, después la oposición, la comparación y la distinción; 6.4: la comparación
-- contiene la oposición). Decisión del usuario del 2026-11-28: 3.1 Distinción → 3.3; 3.2 Oposición → 3.1;
-- 3.3 Comparación → 3.2. Se renumeran áreas, menciones en los textos (no las «Figura 3.x»), resultados de
-- las entrevistas y requisitos; la entrevista, en el código. Todo solo si la distinción sigue en 3.1.
begin;

update entrevistas_iniciales set dominio_recomendado = case dominio_recomendado when '3.1' then '3.3' when '3.2' then '3.1' when '3.3' then '3.2' else dominio_recomendado end
where dominio_recomendado in ('3.1', '3.2', '3.3') and exists (select 1 from dominios_curriculo where nivel = 3 and numero = 1 and nombre like '%Distinción%');
update entrevistas_iniciales set lagunas = (select array_agg(case x when '3.1' then '3.3' when '3.2' then '3.1' when '3.3' then '3.2' else x end order by o) from unnest(lagunas) with ordinality u(x, o))
where lagunas && array['3.1', '3.2', '3.3'] and exists (select 1 from dominios_curriculo where nivel = 3 and numero = 1 and nombre like '%Distinción%');

-- Menciones en los textos (absolutas: se pueden repetir sin cambiar nada)

update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Oposición" (dominio 3.1) y "Relaciones Deícticas Simples" (dominio 4.1).

Por qué se hace así: en la ironía lo que se dice está en OPOSICIÓN con lo que se ve; entenderla es relacionar lo dicho con el contexto como contrarios y tener en cuenta la perspectiva de quien habla. Persicke, Tarbox, Ranick y St. Clair (2013) la enseñaron a tres niños con TEA de 6 y 7 años con una regla, vídeos con preguntas guía y práctica en vivo con muchos ejemplos; los tres generalizaron a comentarios, personas y lugares nuevos, lo mantuvieron a los 3 meses y dos empezaron a hacer ironía sin entrenarla. En el desarrollo típico se empieza a entender hacia los 5-6 años. Cada comentario aparece en un contexto irónico y en otro sincero (como los comentarios sinceros de control del estudio): así el alumno no aprende a tomar todo como broma.

Regla al empezar cada sesión (que el alumno la repita): "Cuando alguien dice lo contrario de lo que pasa, lo dice al revés: es una broma."

Fase 1 - Entrenamiento: describa la situación (o muéstrela: un vídeo corto, una foto o la situación real) y diga el comentario. "¿Lo dice en serio?" Ayuda con las preguntas guía del estudio: "¿Qué ha dicho? ¿Qué está pasando? ¿Es lo mismo o lo contrario? Entonces, ¿lo dice en serio?" Al principio exagere la entonación y la cara (ojos en blanco, sonrisa) y retírelas en tres sesiones.

Fase 2 - Test de Vinculación Mutua, sin entrenamiento: "¿Qué quiere decir de verdad?"

Fase 3 - Transformación de funciones, sin ayudas: "¿Qué le contestas?" Ante la ironía, reírse y seguirle la broma; ante el comentario sincero, darle la razón. Llevarle la contraria a una ironía («No, está lloviendo») es el error típico.

En la tableta los comentarios suenan sin entonación irónica, lo que es más difícil: empiece con el terapeuta, que puede exagerar el tono, y use la tableta cuando el alumno ya responda al contexto.

Generalización (en vivo, como en el estudio): comentarios irónicos y sinceros dentro de la conversación natural, en casa y fuera y con distintas personas (también un familiar), sin avisar; la mitad, nuevos. Criterio del estudio: 80 % con comentarios nuevos en 3 sesiones seguidas.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B (¿lo dice en serio?)
- Test de vínculo mutuo: A → B (¿qué quiere decir de verdad?)
- Transformación de funciones: A → C (¿qué le contestas?)

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = 'bfda2135-9c02-45a9-bd75-63a47a8d2764';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Comparación" (niveles de ordenar) y "Vincular Mutuamente Relaciones de Comparación" (dominio 3.2).

Opciones de respuesta: en la tableta, las opciones son los tres miembros de la red («Pim», «Tok», «Lu»); el alumno elige uno. Al estar siempre los tres, el miembro que no corresponde actúa como distractor y no hace falta añadir ninguno de otra clase.

Fase 1 - Entrenamiento (A–B y B–C por separado):

1. Enuncie una sola relación y pregunte en el sentido enunciado ("Pim es más alto que Tok. ¿Quién es más alto?"; "Tok es más alto que Lu. ¿Quién es más alto?").
2. No presente nunca A y C en la misma frase durante el entrenamiento.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones y realice después un bloque de mantenimiento con ambas mezcladas.

Fase 2 - Test de Vinculación Mutua (sentido inverso de cada par), sin entrenamiento directo:

1. Enuncie la relación y pregunte por el polo contrario ("Pim es más alto que Tok. ¿Quién es más bajo?").
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.

Fase 3 - Test de Vinculación Combinatoria (A ↔ C), sin entrenamiento directo:

1. Diga las dos premisas seguidas y pregunte por los extremos, que nunca se presentaron juntos: "Pim es más alto que Tok. Tok es más alto que Lu. ¿Quién es más alto, Pim o Lu?" y "… ¿Quién es más bajo, Pim o Lu?".
2. Si quiere, pregunte también "¿Quién es el más alto de los tres?" y regístrelo con "+ Ensayo de control" (no cuenta para el porcentaje ni el dominio).
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno responde correctamente, se considera evidencia de vinculación combinatoria de comparación. Elegir B (el intermedio) indica que no integra las dos premisas.

Ensayos no lineales (Berens y Hayes, 2007; Ming, Moran y Stewart, 2014): en la mitad de las clases, en el combinatorio y en la transformación una de las frases se dice en la dirección contraria a como se entrenó ("Pim es más alto que Tok. Lu es más bajo que Tok."). El alumno no puede seguir la cadena de izquierda a derecha: tiene que derivar el sentido inverso de esa frase dentro de la red. Si falla solo en estas clases, deriva en la dirección entrenada pero aún no integra la red: vuelva al test mutuo de esa relación.

Fase 4 - Test de Transformación de Funciones a través de la red, sin entrenamiento directo (Luciano et al., 2009; Barnes-Holmes et al., 2004):

1. Diga las dos premisas y plantee una situación que pide el máximo de una dimensión: "Pim es más alto que Tok. Tok es más alto que Lu. Hay que coger un bote de la estantería más alta. ¿A quién sería mejor pedírselo?" (respuesta: Pim). Con la situación contraria, la respuesta es el otro extremo: "… Hay que pasar por debajo de una rama muy baja. ¿Quién pasaría mejor?" (respuesta: Lu).
2. El grupo de fichas sigue la tarea de las monedas de Barnes-Holmes et al. (2004): "La ficha Nefo se cambia por un caramelo. La ficha Kalo vale más que la ficha Mupe. La ficha Mupe vale más que la ficha Nefo. Quieres conseguir el mayor número de caramelos posible. ¿Qué ficha sería mejor elegir?" (respuesta: Kalo).
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Elegir el miembro intermedio indica que no integra la red; elegir siempre el primero de la frase, que responde por el orden de las palabras.
5. Fuera de la tableta: con fichas iguales de verdad, canjee varias veces solo una de ellas por un caramelo y pregunte después con cuál compraría más; y con dinero real, incluya una sonda en la que el tamaño contradiga el valor (la moneda de 10 céntimos es más pequeña que la de 5, pero vale más).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("Pim es más alto que Tok. ¿Quién es más alto?") y C → B ("Tok es más alto que Lu. ¿Quién es más alto?")
- Test de vínculo mutuo: A → B y B → C (preguntas por el polo contrario)
- Test de vínculo combinatorio: C → A ("¿Quién es más alto, Pim o Lu?") y A → C ("¿Quién es más bajo, Pim o Lu?")
- Transformación de funciones: C → A (situación del polo de la frase: "Hay que coger un bote de la estantería más alta. ¿A quién sería mejor pedírselo?"; la respuesta es A) y A → C (situación contraria; la respuesta es C)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.

Si falla un test (Luciano et al., 2009): vuelva un momento a lo no arbitrario con la misma dimensión, con dos objetos reales que se vean distintos («Este es más alto que este»; ver "Abstraer Claves Relacionales de Comparación"), y retome las frases en cuanto responda bien. Las fichas iguales son el paso intermedio entre los objetos y las frases.

Redes de 4 y 5 miembros (grupos 10 y 11; Luciano et al., 2009): como prueba de que la comparación ya es una respuesta generalizada, se entrenan solo los pares contiguos («Tavi es más alto que Kemo», «Kemo es más alto que Lusa»…) y se pregunta por los extremos y por miembros que nunca se han comparado entre sí. En la transformación solo pueden elegir entre dos miembros de la red, que nunca se han comparado directamente.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = 'f9392dd6-ffd1-483a-9469-15bb9cbd83b9';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Comparación" (dominio 3.2) y conoce los dos polos de cada dimensión como opuestos (ver "Vincular Mutuamente Relaciones de Oposición" del dominio 3.1).

Opciones de respuesta: en la tableta, las opciones son los dos nombres de la relación y un tercero de otra relación del grupo (ej. «Pim», «Tok», «Bori»); el alumno elige uno. Así no basta con elegir el nombre que se ha oído: hay que responder a la clave comparativa. La mitad de las clases enuncian un polo de la dimensión («más alto») y la otra mitad el contrario («más bajo»), y en la mitad la frase va en orden invertido («Comparado con Tok, Pim es más alto»).

Fase 1 - Entrenamiento directo (pregunta en el sentido enunciado):

1. Enuncie la relación (ej. "Pim es más alto que Tok") y pregunte en el mismo sentido ("¿Quién es más alto?").
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (pregunta en el sentido inverso), sin entrenamiento directo:

1. Enuncie la relación y pregunte en el sentido inverso ("¿Quién es más bajo?").
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno responde correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua comparativa: "más alto que" implica "más bajo que".
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Fase 3 - Test de Transformación de Funciones a través de la relación mutua, sin entrenamiento directo (Luciano et al., 2009):

1. Enuncie la relación, dé a uno de los dos una función con un umbral («justo») y pregunte por el otro: "Pim es más alto que Tok. Pim llega justo a la estantería de arriba. ¿Quién no llega?" (respuesta: Tok). Con la situación contraria se pregunta por el primero: "Pim es más alto que Tok. Tok cabe justo por debajo de la rama. ¿Quién no cabe?" (respuesta: Pim).
2. El umbral hace que la respuesta se deduzca con seguridad de la función y de la relación, no de lo que es habitual.
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Elegir al que tiene la función indica que no transforma la función a través de la relación; elegir siempre al mismo (el primero de la frase, por ejemplo), que responde por el orden de las palabras.

Generalización (sondas): relaciones con personas u objetos reales que el alumno no pueda comparar a simple vista (ej. "Mi coche es más rápido que el de mi hermano. ¿Cuál es más lento?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("¿Quién es más alto?"; la respuesta es A)
- Test de vínculo mutuo: A → B ("¿Quién es más bajo?"; la respuesta es B)
- Transformación de funciones: A → B (la función, en A: "Pim llega justo a la estantería de arriba. ¿Quién no llega?"; la respuesta es B) y B → A (la función, en B: "Tok cabe justo por debajo de la rama. ¿Quién no cabe?"; la respuesta es A)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.

Si falla un test (Luciano et al., 2009): vuelva un momento a lo no arbitrario con la misma dimensión, con dos objetos reales que se vean distintos («Este es más alto que este»; ver "Abstraer Claves Relacionales de Comparación"), y retome las frases en cuanto responda bien. Las fichas iguales son el paso intermedio entre los objetos y las frases.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = '49656bc1-e105-4b5d-83c8-80164754d563';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Distinción" (dominio 3.3) y relaciona estímulos arbitrarios en redes combinatorias de coordinación (ver los programas del dominio 2.4).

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

Generalización (sondas): una vez superado "Derivar Relaciones de Oposición en Redes Combinatorias" (dominio 3.1), mezcle en un mismo bloque redes de distinción y de oposición; el alumno debe responder "No se sabe" en las de distinción e "Igual" en las de oposición.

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

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = '9d55d604-fd35-4e20-b03b-00747db12eef';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.1).

Opciones de respuesta: en la tableta, las opciones son los dos estímulos de la relación y uno de otra clase del grupo (ej. «El botón Mif», «El botón Tok», «El botón Dax»); el alumno elige uno.

Fase 1 - Entrenamiento (A → B): enuncie la relación y pregunte por ella: "El botón Tok hace lo contrario que el botón Mif. ¿Qué botón hace lo contrario que el botón Mif?". Refuerce hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo: "… ¿Qué botón hace lo contrario que el botón Tok?". No refuerce diferencialmente durante estos ensayos, pero registre la respuesta. Si responde correctamente, la oposición es simétrica para el alumno: si Tok es lo contrario de Mif, Mif es lo contrario de Tok.

Fase 3 - Test de Transformación de Funciones a través de la relación mutua, sin entrenamiento directo (Luciano et al., 2009):

1. Dé a uno de los dos una función y plantee el deseo contrario: "El botón Mif enciende la luz. El botón Tok hace lo contrario que el botón Mif. Quiero apagar la luz. ¿Qué botón uso?" (respuesta: Tok, función invertida). Con la función en B se pregunta por A: "El botón Tok apaga la luz… Quiero encender la luz. ¿Qué botón uso?" (respuesta: Mif).
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Elegir el que tiene la función indica que no transforma la función a través de la relación.

Generalización (sondas): relaciones nuevas con otras funciones (ej. "El agua Kafi está caliente; el agua Somi es lo contrario. ¿Cómo está el agua Somi?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("¿Qué botón hace lo contrario que Mif?")
- Test de vínculo mutuo: B → A ("¿Qué botón hace lo contrario que Tok?")
- Transformación de funciones: A → B (la función, en A: "Mif enciende la luz… Quiero apagar la luz. ¿Qué botón uso?") y B → A (la función, en B: "Tok apaga la luz… Quiero encender la luz. ¿Qué botón uso?")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): con un dispositivo real que se encienda y se apague, "Este botón enciende la luz; este otro hace lo contrario. Quiero que se apague: pulsa el que toca"; y en el día a día, con otros nombres y objetos reales.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = 'eac06fd0-5f18-4ba9-944c-b6156eafd631';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Derivar Relaciones de Comparación en Redes Combinatorias" (dominio 3.2) y nombra monedas y billetes (ver "Vincular Mutuamente Monedas y Billetes con sus Nombres" del dominio 2.3).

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
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno responde a las claves comparativas con pares de estímulos (ver "Abstraer Claves Relacionales de Comparación" del dominio 3.2).

Fase 1 - Entrenamiento:

1. Presente los elementos de la serie desordenados y dé la instrucción correspondiente a la dimensión (ej. "Ordénalos del más pequeño al más grande", "del más corto al más largo", "del más bajo al más alto").
2. Registre como correcta solo la serie completa en el orden pedido.
3. Comience con 3 elementos muy diferentes entre sí y reduzca progresivamente la diferencia; amplíe después a 4 y 5 elementos.
4. Alterne el sentido de la serie ("del más grande al más pequeño") para que la respuesta no quede ligada a un único orden.
5. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Generalización (sondas): presente series de una dimensión no entrenada (ej. botellas con distinta cantidad de agua, objetos de distinto peso).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '3516e688-de19-4033-af26-b9ffd00dda9c';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.1), incluida la sonda de generalización, y nombra cada polo por separado (ver "Vincular Mutuamente Características con sus Nombres" del dominio 2.3).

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
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.3), "Abstraer Claves Relacionales de Oposición" y "Vincular Mutuamente Opuestos" (dominio 3.1), y relaciona estímulos arbitrarios en redes combinatorias (ver los programas en Redes Combinatorias del dominio 2.5).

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
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Analogía" (dominio 4.2) y conoce las relaciones utilizadas: acciones y funciones (dominio 2.3), partes y lugares (ver "Vincular Mutuamente Relaciones Jerárquicas" del dominio 3.6) y opuestos (ver "Vincular Mutuamente Relaciones de Oposición" del dominio 3.1).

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
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = 'e0044c51-c54d-4226-8085-13d1760b4e69';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.3), "Abstraer Claves Relacionales de Oposición" (dominio 3.1) y "Abstraer Claves Relacionales de Comparación" (dominio 3.2).

Por qué se hace así: en RFT la analogía es una relación de coordinación entre relaciones. Antes de pedirla con estímulos arbitrarios se abstrae con relaciones físicas (no arbitrarias), donde la relación se ve (Stewart, Barnes-Holmes, Roche y Smeets, 2001). Para que el alumno responda a la relación y no al parecido, el modelo y las opciones no comparten ningún objeto, y las opciones de cada ensayo usan los mismos objetos entre sí: lo único que cambia es cómo se relacionan. Los pares «diferente-diferente» suelen costar más que los «igual-igual» (Ruiz y Luciano, 2011): vigile esa clave. Los tríos llevan la misma lógica a redes de tres miembros, el paso previo a las redes arbitrarias.

Procedimiento en la tableta:
1. Trabaje los niveles en orden; la tableta dice «¿Qué pareja es como esta?» (o «¿Qué grupo es como este?» en los tríos) y da las consecuencias.
2. Puede activar el aprendizaje sin error (menos opciones o opciones atenuadas al principio).
3. En «Aciertos por clave» compare las claves de cada nivel: si una queda claramente por debajo (p. ej. «Diferente» o el patrón A-B-A), el alumno puede estar respondiendo por una sola clave; dé más bloques antes de darlo por dominado.
4. Dominado un nivel, haga una sonda de generalización con objetos nuevos (5 ensayos, no cuenta para el dominio).

Generalización: pida que explique en qué se parecen el modelo y la opción elegida («Las dos son iguales», «Las dos van de pequeño a grande»), y pase a "Completar Analogías Verbales".

Corrección del error (entrenamiento): tras un error, la tableta deja solo la respuesta correcta para que el alumno la toque y repite el ensayo sin ayuda. El ensayo cuenta como error; la repetición se guarda aparte y no cuenta para el porcentaje (Barry, Neufeld y Stewart, 2024). No se aplica en los tests, como hablante ni cuando se eligen ayudas de menor a mayor.$t$ where id = '7cd75954-92aa-4da9-955f-99e3f1572f67';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.3) y conoce la función, el color, la forma y el sabor de los objetos que se usan (ver "Vincular Mutuamente Funciones de los Objetos con sus Nombres" y "Vincular Mutuamente Características con sus Nombres").

La dimensión siempre se dice (para qué sirve, color, forma, sabor): según Luciano et al. (2009), «diferente» sin especificar en qué no permite derivar cómo es el otro objeto.

Fase 1 - Entrenamiento (B → A): diga la relación y pregunte por ella: "El tasi sirve para algo diferente que el balón. ¿El tasi sirve para lo mismo que el balón o para algo diferente?" (respuesta: "Diferente"). Alterne clases «lo mismo» y «diferente». Refuerce hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (A → B), sin entrenamiento directo: "… ¿El balón sirve para lo mismo que el tasi o para algo diferente?". No refuerce diferencialmente durante estos ensayos, pero registre la respuesta. Si responde correctamente, la relación es simétrica para el alumno.

Fase 3 - Test de Transformación de Funciones (A → B), sin entrenamiento directo:

1. Diga la propiedad de A y la relación, y pregunte por B: "El balón sirve para jugar. El tasi sirve para algo diferente que el balón. Quiero jugar y no tengo balón. ¿Me sirve el tasi?" (respuesta: "No"); "El tomate es rojo. El kiri tiene un color diferente que el tomate. ¿Es rojo el kiri?" (respuesta: "No"). Con «lo mismo», la respuesta es "Sí".
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Responder siempre "Sí" indica que transfiere la propiedad sin atender a la clave; responder siempre "No", que trata «lo mismo» como «diferente».

Generalización (sondas): objetos y dimensiones nuevos, y la relación dicha de otra forma ("El tasi no es como el balón", "El tasi es distinto del balón").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, la tableta solo muestra la frase: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada objeto, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino):
- Entrenamiento: B → A ("¿El tasi sirve para lo mismo que el balón o para algo diferente?"; respuesta "Lo mismo" o "Diferente")
- Test de vínculo mutuo: A → B ("¿El balón sirve para lo mismo que el tasi o para algo diferente?")
- Transformación de funciones: A → B ("Quiero jugar y no tengo balón. ¿Me sirve el tasi?"; respuesta "Sí" o "No")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): dos cajas iguales, una con el balón y otra con un objeto oculto del que solo se dice que sirve para algo diferente: "Quiero jugar, pero esta caja (la del balón) está cerrada. ¿Abro la otra?"; y en el día a día, con objetos reales.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = '42c87ab1-0b34-47b9-a4c7-2ac059fa40fa';
update programas_base set instrucciones_terapeuta = $t$Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Oposición" (dominio 3.1).

Por qué se hace así: si todas las redes fueran «contrario + contrario», la respuesta del test combinatorio sería siempre «lo mismo» y el alumno podría acertar con esa regla sin derivar nada. Luciano et al. (2009) proponen mezclar «opuesto» e «igual» en las redes: cada grupo tiene una red de cada tipo, la mitad con respuesta «lo mismo» y la otra mitad «lo contrario». En entrenamiento y test mutuo las opciones son los dos nombres de la frase y uno de otra red, de modo que nunca hay dos respuestas válidas ni basta con elegir el nombre que suena. Contrapesos: el orden de cada frase, el orden de las dos frases en el combinatorio y el polo de la función del primer estímulo.

Fase 1 - Entrenamiento (A–B y B–C, con consecuencias): diga una sola relación y pregunte por ella ("El botón Tok hace lo contrario que el botón Mif. ¿Qué botón hace lo contrario que el botón Mif?"). No relacione nunca A y C durante el entrenamiento.

Fase 2 - Tests de Vinculación Mutua (B → A) y Combinatoria (A ↔ C), sin consecuencias: en el combinatorio diga las dos frases y pregunte "¿El botón Dax hace lo mismo o lo contrario que el botón Mif?".

Fase 3 - Transformación de funciones, sin consecuencias: diga la función de A y las dos frases, y pregunte por la de C ("El botón Mif enciende la música. […] ¿Qué hace el botón Dax: enciende la música o apaga la música?").

Si no deriva: los vasos (paso no arbitrario, Luciano et al., 2009; Ming, Moran y Stewart, 2014). Versión de temperatura: ponga sobre la mesa un vaso con agua fría, uno con agua caliente (que no queme) y uno templado. Dé al alumno otro vaso, frío o caliente, para que lo toque: "Ponlo con el que es igual", y después "Ponlo con el que es lo contrario". Luego con palabras: "Este está frío. Este es lo contrario. ¿Y este, que es lo contrario de este?", y compruébelo tocándolos. Versión de lleno y vacío: con tres vasos de verdad, uno lleno, uno vacío y otro lleno. "Este está lleno. Este es lo contrario: vacío. Y este es lo contrario de este: lleno. ¿Este y este son iguales o contrarios?" Después, lleno-lleno-vacío para «igual + contrario» y lleno-lleno-lleno para «igual + igual». Retire los vasos en cuanto pueda y vuelva a las frases.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: además de los vasos, puede practicar «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda.

Registro en la app (fase · posición origen → destino):
- Entrenamiento: A → B y B → C
- Test de vínculo mutuo: B → A
- Test de vínculo combinatorio: A → C y C → A ("¿lo mismo o lo contrario?")
- Transformación de funciones: A → C (función de C)

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.

Refuerzo (Luciano et al., 2009): elogie de forma natural y variada ("¡Eso es!", "¡Qué bien lo has pensado!") y, cuando el alumno ya acierte casi siempre, elogie solo algunos aciertos (en la tableta, «Voz y refuerzo» → «solo en algunos aciertos»). El objetivo es que relacionar bien llegue a ser reforzante por sí mismo, sin consecuencias añadidas.$t$ where id = 'ba050b10-bac3-4911-8735-dbba0a98e50c';
update programas_base set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Distinción" (dominio 3.3) y conoce la función de los objetos que se usan (ver "Vincular Mutuamente Funciones de los Objetos con sus Nombres").

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones (Lo mismo / Diferente; Sí / No). Como hablante, la tableta solo muestra la frase: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009: oyente y hablante).

Fase 1 - Entrenamiento (la relación, B → A):

1. Diga la relación y pregunte por ella: "El tasi sirve para algo diferente que el balón. ¿El tasi sirve para lo mismo que el balón o para algo diferente?".
2. Alterne clases «lo mismo» y «diferente» y el orden de las opciones en la pregunta.
3. Refuerce hasta alcanzar el criterio de dominio.

Fase 2 - Test de Transformación de Funciones (A → B), sin entrenamiento directo:

1. Diga la función de A, la relación y plantee la necesidad sin A: "El balón sirve para jugar. El tasi sirve para algo diferente que el balón. Quiero jugar y no tengo balón. ¿Me sirve el tasi?" (respuesta: "No"; si la relación es «lo mismo», "Sí").
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Si el alumno responde correctamente, la función de A se ha transformado a través de la relación: se transfiere a B por coordinación y no se transfiere por distinción. Responder siempre "Sí" indica que transfiere la función sin atender a la clave.
4. Prueba de conducta con material (opcional): dos cajas iguales, una con el balón y otra con el tasi oculto. "Quiero jugar, pero esta caja (la del balón) está cerrada. ¿Abro la otra?".

Generalización (sondas): objetos y funciones nuevos, y la relación dicha de otra forma ("El tasi no es como el balón", "El tasi es distinto del balón").

Realice el primer bloque del test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("¿El tasi sirve para lo mismo que el balón o para algo diferente?"; respuesta "Lo mismo" o "Diferente")
- Transformación de funciones: A → B ("Quiero jugar y no tengo balón. ¿Me sirve el tasi?"; respuesta "Sí" o "No")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = '389503ed-e37e-4eab-947c-ecbaebd746db';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno responde a las claves comparativas con pares de estímulos (ver "Abstraer Claves Relacionales de Comparación" del dominio 3.2).

Fase 1 - Entrenamiento:

1. Presente los elementos de la serie desordenados y dé la instrucción correspondiente a la dimensión (ej. "Ordénalos del más pequeño al más grande", "del más corto al más largo", "del más bajo al más alto").
2. Registre como correcta solo la serie completa en el orden pedido.
3. Comience con 3 elementos muy diferentes entre sí y reduzca progresivamente la diferencia; amplíe después a 4 y 5 elementos.
4. Alterne el sentido de la serie ("del más grande al más pequeño") para que la respuesta no quede ligada a un único orden.
5. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Generalización (sondas): presente series de una dimensión no entrenada (ej. botellas con distinta cantidad de agua, objetos de distinto peso).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → A
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.$t$ where id = '20e33fce-473f-45af-8250-cd0d56fc61a3';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Distinción" (dominio 3.3), "Abstraer Claves Relacionales de Oposición" y "Vincular Mutuamente Opuestos" (dominio 3.1), y relaciona estímulos arbitrarios en redes combinatorias (ver los programas en Redes Combinatorias del dominio 2.5).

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
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Comparación" (dominio 3.2) y conoce los dos polos de cada dimensión como opuestos (ver "Vincular Mutuamente Relaciones de Oposición" del dominio 3.1).

Opciones de respuesta: en la tableta, las opciones son los dos nombres de la relación y un tercero de otra relación del grupo (ej. «Pim», «Tok», «Bori»); el alumno elige uno. Así no basta con elegir el nombre que se ha oído: hay que responder a la clave comparativa. La mitad de las clases enuncian un polo de la dimensión («más alto») y la otra mitad el contrario («más bajo»), y en la mitad la frase va en orden invertido («Comparado con Tok, Pim es más alto»).

Fase 1 - Entrenamiento directo (pregunta en el sentido enunciado):

1. Enuncie la relación (ej. "Pim es más alto que Tok") y pregunte en el mismo sentido ("¿Quién es más alto?").
2. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (pregunta en el sentido inverso), sin entrenamiento directo:

1. Enuncie la relación y pregunte en el sentido inverso ("¿Quién es más bajo?").
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
3. Si el alumno responde correctamente sin haber sido entrenado en esa dirección, se considera evidencia de vinculación mutua comparativa: "más alto que" implica "más bajo que".
4. Si falla sistemáticamente, entrene también esta dirección de forma directa.

Fase 3 - Test de Transformación de Funciones a través de la relación mutua, sin entrenamiento directo (Luciano et al., 2009):

1. Enuncie la relación, dé a uno de los dos una función con un umbral («justo») y pregunte por el otro: "Pim es más alto que Tok. Pim llega justo a la estantería de arriba. ¿Quién no llega?" (respuesta: Tok). Con la situación contraria se pregunta por el primero: "Pim es más alto que Tok. Tok cabe justo por debajo de la rama. ¿Quién no cabe?" (respuesta: Pim).
2. El umbral hace que la respuesta se deduzca con seguridad de la función y de la relación, no de lo que es habitual.
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Elegir al que tiene la función indica que no transforma la función a través de la relación; elegir siempre al mismo (el primero de la frase, por ejemplo), que responde por el orden de las palabras.

Generalización (sondas): relaciones con personas u objetos reales que el alumno no pueda comparar a simple vista (ej. "Mi coche es más rápido que el de mi hermano. ¿Cuál es más lento?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("¿Quién es más alto?"; la respuesta es A)
- Test de vínculo mutuo: A → B ("¿Quién es más bajo?"; la respuesta es B)
- Transformación de funciones: A → B (la función, en A: "Pim llega justo a la estantería de arriba. ¿Quién no llega?"; la respuesta es B) y B → A (la función, en B: "Tok cabe justo por debajo de la rama. ¿Quién no cabe?"; la respuesta es A)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = '19a666ce-1744-43c7-98c7-8a638772c36a';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.1), incluida la sonda de generalización, y nombra cada polo por separado (ver "Vincular Mutuamente Características con sus Nombres" del dominio 2.3).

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
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Oposición" (dominio 3.1).

Opciones de respuesta: en la tableta, las opciones son los dos estímulos de la relación y uno de otra clase del grupo (ej. «El botón Mif», «El botón Tok», «El botón Dax»); el alumno elige uno.

Fase 1 - Entrenamiento (A → B): enuncie la relación y pregunte por ella: "El botón Tok hace lo contrario que el botón Mif. ¿Qué botón hace lo contrario que el botón Mif?". Refuerce hasta alcanzar el criterio de dominio.

Fase 2 - Test de Vinculación Mutua (B → A), sin entrenamiento directo: "… ¿Qué botón hace lo contrario que el botón Tok?". No refuerce diferencialmente durante estos ensayos, pero registre la respuesta. Si responde correctamente, la oposición es simétrica para el alumno: si Tok es lo contrario de Mif, Mif es lo contrario de Tok.

Fase 3 - Test de Transformación de Funciones a través de la relación mutua, sin entrenamiento directo (Luciano et al., 2009):

1. Dé a uno de los dos una función y plantee el deseo contrario: "El botón Mif enciende la luz. El botón Tok hace lo contrario que el botón Mif. Quiero apagar la luz. ¿Qué botón uso?" (respuesta: Tok, función invertida). Con la función en B se pregunta por A: "El botón Tok apaga la luz… Quiero encender la luz. ¿Qué botón uso?" (respuesta: Mif).
2. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
3. Elegir el que tiene la función indica que no transforma la función a través de la relación.

Generalización (sondas): relaciones nuevas con otras funciones (ej. "El agua Kafi está caliente; el agua Somi es lo contrario. ¿Cómo está el agua Somi?").

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("¿Qué botón hace lo contrario que Mif?")
- Test de vínculo mutuo: B → A ("¿Qué botón hace lo contrario que Tok?")
- Transformación de funciones: A → B (la función, en A: "Mif enciende la luz… Quiero apagar la luz. ¿Qué botón uso?") y B → A (la función, en B: "Tok apaga la luz… Quiero encender la luz. ¿Qué botón uso?")
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): con un dispositivo real que se encienda y se apague, "Este botón enciende la luz; este otro hace lo contrario. Quiero que se apague: pulsa el que toca"; y en el día a día, con otros nombres y objetos reales.$t$ where id = '40629277-5290-4009-ba23-21a8aced5a14';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Vincular Mutuamente Relaciones de Oposición" (dominio 3.1).

Opciones de respuesta: en la tableta, las opciones son los tres estímulos de la red (ej. «El botón Mif», «El botón Tok», «El botón Dax»); el alumno elige uno. Al estar siempre los tres, el que no corresponde actúa como distractor.

Fase 1 - Entrenamiento (A–B y B–C con la clave "contrario"):

1. Enuncie una sola relación de oposición y pregunte por ella ("El botón Tok hace lo contrario que el botón Mif. ¿Qué botón hace lo contrario que el botón Mif?").
2. No relacione nunca A y C durante el entrenamiento.
3. Refuerce hasta alcanzar el criterio de dominio en ambas relaciones.

Fase 2 - Tests de Vinculación Mutua (B → A, C → B) y Combinatoria (A ↔ C: "¿Qué botón hace lo mismo que el botón Mif?", con las dos premisas en la clave), sin entrenamiento directo. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.

Fase 3 - Test de Transformación de Funciones, sin entrenamiento directo:

1. Diga la función de A y las dos relaciones de oposición, y plantee un deseo contrario a la función de A: "El botón Mif enciende la música. Tok hace lo contrario que Mif. Dax hace lo contrario que Tok. Quiero apagar la música. ¿Qué botón uso?" (respuesta: Tok, función invertida).
2. Plantee el mismo deseo que la función de A, con A no disponible: "Quiero encender la música, pero el botón Mif no está. ¿Qué otro botón uso?" (respuesta: Dax, función restablecida).
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Si el alumno responde correctamente, la función de A se ha transformado a través de la red de oposición: invertida en B y restablecida en C. Elegir A en el primer caso indica que no transforma la función; elegir B en el segundo, que no combina las dos oposiciones.
5. Prueba de conducta con material (opcional): con un dispositivo real, "Quiero que se apague la música: pulsa el botón que toca".

Generalización (sondas): redes nuevas con otras funciones (ej. "El agua Kafi está caliente; Somi es lo contrario de Kafi. ¿Cómo está Somi?"), con respuesta oral libre.

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: A → B ("¿Qué botón hace lo contrario que Mif?") y B → C ("¿Qué botón hace lo contrario que Tok?")
- Test de vínculo mutuo: B → A y C → B
- Test de vínculo combinatorio: A → C ("¿Qué botón hace lo mismo que Mif?") y C → A ("¿Qué botón hace lo mismo que Dax?")
- Transformación de funciones: A → B ("Quiero apagar la música. ¿Qué botón uso?"; función contraria) y A → C ("Quiero encender la música, pero Mif no está. ¿Qué otro botón uso?"; misma función)
Las sondas con los mismos estímulos en otro contexto o con otra persona se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.$t$ where id = 'a0ff95db-f866-4822-bcc4-219a87cab75c';
update programas_alumno set instrucciones_terapeuta = $t$
Requisito previo: el alumno ha superado "Abstraer Claves Relacionales de Comparación" (niveles de ordenar) y "Vincular Mutuamente Relaciones de Comparación" (dominio 3.2).

Opciones de respuesta: en la tableta, las opciones son los tres miembros de la red («Pim», «Tok», «Lu»); el alumno elige uno. Al estar siempre los tres, el miembro que no corresponde actúa como distractor y no hace falta añadir ninguno de otra clase.

Fase 1 - Entrenamiento (A–B y B–C por separado):

1. Enuncie una sola relación y pregunte en el sentido enunciado ("Pim es más alto que Tok. ¿Quién es más alto?"; "Tok es más alto que Lu. ¿Quién es más alto?").
2. No presente nunca A y C en la misma frase durante el entrenamiento.
3. Refuerce las respuestas correctas hasta alcanzar el criterio de dominio en ambas relaciones y realice después un bloque de mantenimiento con ambas mezcladas.

Fase 2 - Test de Vinculación Mutua (sentido inverso de cada par), sin entrenamiento directo:

1. Enuncie la relación y pregunte por el polo contrario ("Pim es más alto que Tok. ¿Quién es más bajo?").
2. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.

Fase 3 - Test de Vinculación Combinatoria (A ↔ C), sin entrenamiento directo:

1. Diga las dos premisas seguidas y pregunte por los extremos, que nunca se presentaron juntos: "Pim es más alto que Tok. Tok es más alto que Lu. ¿Quién es más alto, Pim o Lu?" y "… ¿Quién es más bajo, Pim o Lu?".
2. Si quiere, pregunte también "¿Quién es el más alto de los tres?" y regístrelo con "+ Ensayo de control" (no cuenta para el porcentaje ni el dominio).
3. No refuerce diferencialmente durante estos ensayos (evite dar pistas de si es correcto o incorrecto), pero registre la respuesta.
4. Si el alumno responde correctamente, se considera evidencia de vinculación combinatoria de comparación. Elegir B (el intermedio) indica que no integra las dos premisas.

Ensayos no lineales (Berens y Hayes, 2007; Ming, Moran y Stewart, 2014): en la mitad de las clases, en el combinatorio y en la transformación una de las frases se dice en la dirección contraria a como se entrenó ("Pim es más alto que Tok. Lu es más bajo que Tok."). El alumno no puede seguir la cadena de izquierda a derecha: tiene que derivar el sentido inverso de esa frase dentro de la red. Si falla solo en estas clases, deriva en la dirección entrenada pero aún no integra la red: vuelva al test mutuo de esa relación.

Fase 4 - Test de Transformación de Funciones a través de la red, sin entrenamiento directo (Luciano et al., 2009; Barnes-Holmes et al., 2004):

1. Diga las dos premisas y plantee una situación que pide el máximo de una dimensión: "Pim es más alto que Tok. Tok es más alto que Lu. Hay que coger un bote de la estantería más alta. ¿A quién sería mejor pedírselo?" (respuesta: Pim). Con la situación contraria, la respuesta es el otro extremo: "… Hay que pasar por debajo de una rama muy baja. ¿Quién pasaría mejor?" (respuesta: Lu).
2. El grupo de fichas sigue la tarea de las monedas de Barnes-Holmes et al. (2004): "La ficha Nefo se cambia por un caramelo. La ficha Kalo vale más que la ficha Mupe. La ficha Mupe vale más que la ficha Nefo. Quieres conseguir el mayor número de caramelos posible. ¿Qué ficha sería mejor elegir?" (respuesta: Kalo).
3. No refuerce diferencialmente durante estos ensayos, pero registre la respuesta.
4. Elegir el miembro intermedio indica que no integra la red; elegir siempre el primero de la frase, que responde por el orden de las palabras.
5. Fuera de la tableta: con fichas iguales de verdad, canjee varias veces solo una de ellas por un caramelo y pregunte después con cuál compraría más; y con dinero real, incluya una sonda en la que el tamaño contradiga el valor (la moneda de 10 céntimos es más pequeña que la de 5, pero vale más).

Realice el primer bloque de cada test sin ayudas. Si el alumno alcanza el criterio, la relación se considera DERIVADA; si se enseña con ayudas, quedará registrada como DOMINADA (no derivada), aunque el último bloque se realice sin ayudas.

Oyente y hablante: elija la forma en cada bloque al tomar datos. Como oyente, el alumno elige entre las opciones; como hablante, no se presentan opciones: el alumno responde y usted marca la respuesta. Cada forma se domina por separado (Luciano et al., 2009).

De lo no arbitrario a lo arbitrario: si al alumno le cuesta pasar de las relaciones físicas a las frases, practique primero «Con fichas iguales»: una ficha igual por cada nombre de la red, que se ve y se señala al decirlo (como las monedas idénticas de Barnes-Holmes et al., 2004). Esos bloques no cuentan para el dominio: retire las fichas en cuanto pueda (Luciano et al., 2009).

Registro en la app (fase · posición origen → destino; el destino es la respuesta correcta):
- Entrenamiento: B → A ("Pim es más alto que Tok. ¿Quién es más alto?") y C → B ("Tok es más alto que Lu. ¿Quién es más alto?")
- Test de vínculo mutuo: A → B y B → C (preguntas por el polo contrario)
- Test de vínculo combinatorio: C → A ("¿Quién es más alto, Pim o Lu?") y A → C ("¿Quién es más bajo, Pim o Lu?")
- Transformación de funciones: C → A (situación del polo de la frase: "Hay que coger un bote de la estantería más alta. ¿A quién sería mejor pedírselo?"; la respuesta es A) y A → C (situación contraria; la respuesta es C)
Las sondas de generalización se registran con las mismas posiciones, eligiendo "Sonda de generalización" como tipo de bloque una vez dominada la combinación.

Grupos de estímulos: los grupos y clases de este programa son un ejemplo. Cree en el PEI del alumno tantos grupos como considere oportuno, incluido un grupo de generalización con estímulos nuevos. En ese grupo, el primer bloque de entrenamiento realizado sin ayudas y sin reforzar diferencialmente funciona como sonda: si el alumno alcanza el criterio a la primera, hay generalización a estímulos nuevos (anótelo en las notas del bloque). Los tests de ese grupo se habilitan cuando su entrenamiento está dominado. Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.

Registro: en este programa los datos se toman solo en la tableta, que presenta la frase y las opciones (como hablante, solo la frase; usted marca la respuesta). Para el alumno que no lee, léale usted la frase.

Fuera de la tableta (sin registro): use las mismas relaciones en la conversación y el juego del día a día, con otros nombres y objetos reales, y pídale que las explique con sus palabras.

Si falla un test (Luciano et al., 2009): vuelva un momento a lo no arbitrario con la misma dimensión, con dos objetos reales que se vean distintos («Este es más alto que este»; ver "Abstraer Claves Relacionales de Comparación"), y retome las frases en cuanto responda bien. Las fichas iguales son el paso intermedio entre los objetos y las frases.

Redes de 4 y 5 miembros (grupos 10 y 11; Luciano et al., 2009): como prueba de que la comparación ya es una respuesta generalizada, se entrenan solo los pares contiguos («Tavi es más alto que Kemo», «Kemo es más alto que Lusa»…) y se pregunta por los extremos y por miembros que nunca se han comparado entre sí. En la transformación solo pueden elegir entre dos miembros de la red, que nunca se han comparado directamente.$t$ where id = 'f4c2228c-36d9-4162-a43b-036e7437c270';

-- Requisitos con el orden nuevo
delete from requisitos_programa where requisito_id = (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Distinción')
  and programa_base_id in ((select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Oposición'), (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Comparación'), (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales Espaciales'));
insert into requisitos_programa (programa_base_id, requisito_id) values
  ((select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Oposición'), (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Coordinación')),
  ((select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Comparación'), (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Oposición')),
  ((select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales Espaciales'), (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Comparación')),
  ((select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Distinción'), (select id from programas_base where clinica_id is null and nombre = 'Abstraer Claves Relacionales de Comparación')),
  ((select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Distinción'), (select id from programas_base where clinica_id is null and nombre = 'Vincular Mutuamente Relaciones de Comparación'))
on conflict do nothing;

update programas_base set instrucciones_terapeuta = rtrim(coalesce(instrucciones_terapeuta, '')) || E'\n\n' || $t$Orden de los marcos (Luciano et al., 2009): en el lenguaje natural la coordinación aparece primero, después la oposición, la comparación y la distinción; por eso la distinción se trabaja después de «Oposición» (3.1) y «Comparación» (3.2). Es el marco cuyas relaciones combinatorias son más inespecíficas (lo diferente de lo diferente puede ser igual o diferente).$t$
where clinica_id is null and nombre in ('Abstraer Claves Relacionales de Distinción', 'Vincular Mutuamente Relaciones de Distinción')
  and instrucciones_terapeuta not like '%Orden de los marcos (Luciano%';

-- Dominios (en dos pasos por la clave única nivel+número)
update dominios_curriculo set numero = case numero when 1 then 13 when 2 then 11 when 3 then 12 end
where nivel = 3 and numero in (1, 2, 3) and exists (select 1 from dominios_curriculo where nivel = 3 and numero = 1 and nombre like '%Distinción%');
update dominios_curriculo set numero = numero - 10 where nivel = 3 and numero in (11, 12, 13);

-- Áreas del nivel 3 y de sus copias en los PEI
update programas_base p set area = d.codigo || ' · ' || d.nombre from dominios_curriculo d where d.id = p.dominio_id and d.nivel = 3 and p.area is distinct from d.codigo || ' · ' || d.nombre;
update programas_alumno pa set area = pb.area from programas_base pb where pb.id = pa.programa_base_id and pb.dominio_id in (select id from dominios_curriculo where nivel = 3) and pa.area is distinct from pb.area;

commit;
