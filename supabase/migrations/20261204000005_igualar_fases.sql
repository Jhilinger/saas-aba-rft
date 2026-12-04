-- «Igualar Imágenes» con cinco fases (decidido con el usuario el 2026-12-04, opción a):
-- misma imagen (A–A) y, con A–B, el mismo objeto en otra foto y una sola dimensión
-- (color, forma, tamaño). Las fases A–B usan los sets «Clave NN · enseñar|probar · <fase>».
update programas_base set
  secuencia_rft = secuencia_rft || jsonb_build_array(
    jsonb_build_object('grupo', 'Clave * · enseñar · *', 'fase', 'entrenamiento', 'origen', 'A', 'destino', 'B', 'nombre', 'la clave con otra foto o en una sola dimensión'),
    jsonb_build_object('grupo', 'Clave * · probar · *', 'fase', 'generalizacion', 'origen', 'A', 'destino', 'B', 'nombre', 'con estímulos nuevos, que no se han enseñado')
  ),
  consignas = jsonb_set(consignas, '{pasos}', (consignas->'pasos') || jsonb_build_object(
    'entrenamiento:A→B', '¿Qué es lo mismo que esto?', 'generalizacion:A→B', '¿Qué es lo mismo que esto?')),
  objetivo = 'Abstrae la clave de igualdad en cinco fases: iguala la misma imagen, el mismo objeto en otra foto y, con figuras, el mismo color, la misma forma y el mismo tamaño; en cada fase generaliza a estímulos que nunca se han enseñado, superando a la primera dos tests de generalización seguidos, en el 90% de las oportunidades, sin ayudas.',
  instrucciones_terapeuta = 'Programa de igualar (Luciano et al., 2009, 6.1.1). La app elige los estímulos y lleva el recorrido por cinco fases, cada una requisito de la siguiente:
1. Misma imagen: «¿Qué es lo mismo que esto?» con la misma foto.
2. Mismo objeto, otra foto: la correcta es el mismo objeto en otra foto.
3–5. Una sola dimensión, con figuras: «¿Cuál es del mismo color que esto?», «¿Cuál tiene la misma forma que esto?», «¿Cuál es del mismo tamaño que esto?». La opción que se parece a la muestra en otra propiedad es incorrecta: el alumno tiene que atender a la que se pregunta.
En cada fase:
- Se enseña un set de tres, con refuerzo y ayudas, hasta 2 bloques seguidos al 90 %.
- Después, test de generalización con estímulos que nunca se han enseñado, sin ayudas ni refuerzo.
- Con dos tests seguidos superados a la primera (90 % en un solo bloque), la fase está superada y se abre la siguiente.
- Si un test no se supera, esos estímulos se enseñan hasta el criterio y se vuelve a probar con otros nuevos.
Fuera de la tableta, generalice con objetos y juguetes reales (encajables, emparejar calcetines, clasificar por color, forma o tamaño): los programas «Igualar…» de este dominio.'
where nombre = 'Igualar Imágenes' and activo and clinica_id is null;
