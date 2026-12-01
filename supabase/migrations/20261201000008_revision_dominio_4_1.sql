-- Revisión del dominio 4.1 (Deícticos y toma de perspectiva): criterio y
-- dirección, ayudas de menos a más intrusiva (y las propias de «Comprender el
-- Engaño», que eran copia de otro programa), sonda de línea base y sin la frase
-- duplicada de las sondas de generalización.
begin;
update programas_base p set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
from dominios_curriculo d
where d.id = p.dominio_id and p.clinica_id is null and p.activo and d.nivel = 4 and d.numero = 1 and p.objetivo not like '%90%%';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalarse a sí mismo o al alumno al dar la ayuda
- Visual: tarjetas con YO y TÚ que el alumno sostiene o señala
- Verbal parcial: dar el pronombre inicial de la respuesta ("Yo…")
- Modelado: un segundo adulto responde a la misma pregunta desde su propia perspectiva$t$ where id = '46abf383-02b8-4de8-9c28-b817a5ac2e33';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar sus propios ojos y la cara de la tarjeta que tiene delante
- Visual: pegatina en la mano derecha de cada uno; o cambiar de sitio con el alumno para que vea lo que ve usted y volver después a su sitio
- Modelado: un segundo adulto responde desde su propia perspectiva$t$ where id = '07ce0afb-8dd4-4ad7-8533-34c56e7ab22c';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento o si no supera el Test de Vinculación Mutua)

- Gestual: señalar las señales públicas del estado (el sudor, la respiración, el plato vacío)
- Visual: usar un espejo para que el alumno observe su propia expresión
- Verbal parcial: dar el inicio de la respuesta ("Estoy…")
- Verbal: decir la respuesta completa en primera persona ("Estoy cansado") para que la repita
- Modelado: el terapeuta nombra en primera persona su propio estado en una situación similar$t$ where id = '9981338c-ced1-4a92-8f2f-f591e843622e';

update programas_base set ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: representar la expresión facial
- Visual: mostrar las caras de las emociones como opciones
- Verbal parcial: recordar el deseo del personaje ("A Ana no le gustan…")
- Modelado: el terapeuta responde primero sobre otra situación, explicando por qué el personaje se siente así$t$ where id = '61925496-1b84-405d-9949-15496ead9372';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar a cada persona o lugar al nombrarlo
- Visual: representar la escena con los objetos (bloques, sillas) mientras se describe
- Verbal parcial: repetir la parte de la escena relevante para la pregunta
- Modelado: el terapeuta resuelve primero otra escena en voz alta$t$ where id = '87140aed-793d-4f57-9f6b-e8b635a80429';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: tapar los ojos del muñeco durante el cambio
- Visual: dibujar una viñeta de lo que el personaje vio
- Verbal parcial: recordar qué vio y qué no vio el personaje ("Sara no estaba cuando…")
- Modelado: el terapeuta resuelve primero otra historia en voz alta$t$ where id = '36bde563-904a-4366-bf28-274200fbfccf';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar alternativamente a cada persona al describir el intercambio
- Visual: intercambiar físicamente los objetos o las sillas al decir "si yo fuera tú"
- Verbal parcial: reformular la inversión ("Si cambiamos…")
- Modelado: el terapeuta resuelve primero otra escena en voz alta$t$ where id = 'bf4dbbb4-0e46-49f5-9001-de8b1d63000e';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar a cada persona y lugar al describir los intercambios
- Visual: realizar los dos intercambios físicamente, uno detrás de otro
- Verbal parcial: resolver en voz alta la primera inversión antes de la segunda
- Modelado: el terapeuta resuelve primero otra escena en voz alta$t$ where id = 'e91d732a-b5f5-486d-a740-617f25fa9b2c';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento)

- Gestual: señalar a la persona que va a buscar el objeto
- Visual: poner delante los dos lugares (los objetos de verdad o sus fotos) y tapar los ojos del que busca mientras el otro lo coloca
- Verbal parcial: «¿Dónde buscaría primero…?» (yo o tú, según quién busque)
- Modelado: el terapeuta esconde primero otro objeto en voz alta («No quiero que lo encuentres; tú lo buscarías en el baúl, así que lo pongo en la nevera»)$t$ where id = '761d520a-81b1-4543-9cf6-01407c96e0f4';

update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta,
  ' Las sondas con los mismos estímulos en otro contexto o con otra persona se registran como "Sonda de generalización" en el grupo ya dominado.', '')
where id in ('46abf383-02b8-4de8-9c28-b817a5ac2e33', '07ce0afb-8dd4-4ad7-8533-34c56e7ab22c');

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Sonda de línea base (opcional): antes de entrenar un grupo, pase el test de transformación como sonda («Elegir otra combinación o una sonda» → fase Transformación de funciones → «Sonda de línea base»). Si el alumno ya acierta sin haber aprendido la relación, no la estaría derivando de ella: cambie los estímulos o la función del grupo. No cuenta para el dominio.$t$
where id in ('87140aed-793d-4f57-9f6b-e8b635a80429', 'bf4dbbb4-0e46-49f5-9001-de8b1d63000e', 'e91d732a-b5f5-486d-a740-617f25fa9b2c') and instrucciones_terapeuta not like '%Sonda de línea base (opcional)%';
commit;
