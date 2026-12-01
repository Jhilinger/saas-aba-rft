-- Piloto «Marco de Coordinación»: instrucciones con los grupos definitivos.
begin;
update programas_base set instrucciones_terapeuta = replace(instrucciones_terapeuta, '(El grupo 1 es provisional.)', $t$Cada grupo tiene tres conocidos (con su ficha: lo que es, lo que hace y lo que no) y dos figuras desconocidas por conocido. Los pasos, en este orden:
1. Comprobar lo que sabe de los conocidos: «¿Es esto una manzana?», «¿Se come esto?»… con la imagen delante. Si no lo sabe, se enseña en este mismo paso (Luciano et al., 2009, 6.1.3): sin eso, un fallo en la transformación no se puede interpretar.
2. Entrenar el primer desconocido con el conocido y probar la relación al revés.
3. Test de transformación sobre el primer desconocido: la figura delante y preguntas de la ficha («¿Se come esto?»). Solo funciones que no se ven: lo que se ve (el color, las patas) chocaría con la figura.
4. Entrenar el segundo desconocido, probar la relación al revés y combinando, y test de transformación sobre él con otras funciones de la ficha que nunca se han preguntado sobre el primero (si no, podría responder solo por el primero, sin combinar).

Estructuras: Grupo 1 en cadena (conocido – 1.º – 2.º); Grupo 2 con el conocido en el centro (los dos desconocidos van con el conocido: las dos transformaciones son directas y lo combinatorio es la relación entre los desconocidos); Grupo 3 con un desconocido en el centro; Grupo 4 con los dos hacia uno; Grupo 5 de generalización, con conocidos nuevos. Cambiar la estructura de un grupo a otro hace que el niño derive con cualquier forma de red.

Las preguntas y las respuestas las pone la app: el terapeuta lee la frase y el alumno toca la respuesta en la tableta (como hablante responde y el terapeuta marca).$t$)
where nombre = 'Marco de Coordinación (piloto)' and clinica_id is null;
update programas_alumno a set instrucciones_terapeuta = b.instrucciones_terapeuta, solo_texto = b.solo_texto
from programas_base b where b.id = a.programa_base_id and b.nombre = 'Marco de Coordinación (piloto)' and b.clinica_id is null;
commit;
