-- Revisión del dominio 2.3 (Vinculación Mutua, Naming) y dictado en la tableta:
-- criterio y dirección en los objetivos; ayudas de menos a más intrusiva; la
-- misma consigna con material que en la tableta («Toca ___»); ampliar la clave;
-- pictogramas en vez de instrucciones escritas; en los cinco programas de
-- grafías, el entrenamiento es escribir al dictado (en la tableta, sobre la pauta).
begin;
create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 2 and d.numero = 3 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', ', en el 90% de las oportunidades, durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set instrucciones_terapeuta =
  replace(replace(replace(replace(replace(replace(replace(
    regexp_replace(instrucciones_terapeuta, '"Dame ([^"]*)" o "Toca', '"Toca', 'g'),
    '"¿Dónde está ___?" o "Toca a ___"', '"Toca a ___"'),
    '"Toca ___" o "¿Dónde está ___?"', '"Toca ___"'),
    '(ej. "Dame cinco euros")', '(ej. "Toca cinco euros")'),
    '("Dame el…", "Toca el…")', '("Toca el…")'),
    'se prueba como hablante ("¿Qué es esto?")', 'se prueba como hablante ("¿Qué es?")'),
    'tarjetas con la instrucción escrita o pictogramas de las acciones', 'pictogramas de las acciones'),
    'tarjetas con la instrucción escrita o pares de pictogramas ordenados', 'pares de pictogramas ordenados')
where id in (select id from _p);

update programas_base set instrucciones_terapeuta = instrucciones_terapeuta || $t$

Ampliar la clave (Luciano et al., 2009): una vez superado el test de vínculo mutuo, en las sondas de generalización la tableta pide lo mismo con otras palabras («Señala ___» en lugar de «Toca ___», «Dime qué es» en lugar de «¿Qué es?»), para que la respuesta no quede ligada a una sola frase. Con material, haga lo mismo.$t$
where id in (select id from _p) and nombre not like '%con sus Grafías' and instrucciones_terapeuta not like '%Ampliar la clave%';

update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la parte del cuerpo o dirección relacionada con la acción
- Visual: mostrar una imagen o pictograma de la acción solicitada
- Verbal parcial: dar una pista verbal breve o repetir parte de la instrucción
- Modelado: el terapeuta realiza la acción mientras repite la instrucción (retroceder desde imitación)
- Física parcial: guiar levemente el brazo o la parte del cuerpo involucrada
- Física total: guiar completamente el cuerpo del alumno para realizar la acción$t$ where id = (select id from _p where nombre = $t$Seguir una Instrucción que Implica una Acción$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la parte del cuerpo o dirección relacionada con cada acción
- Visual: mostrar imágenes o pictogramas de la secuencia de acciones
- Verbal parcial: repetir o enfatizar solo la segunda acción si la primera ya fue ejecutada
- Modelado: el terapeuta realiza ambas acciones mientras repite la instrucción
- Física parcial: guiar levemente el brazo o la parte del cuerpo involucrada en cada acción
- Física total: guiar completamente el cuerpo del alumno para realizar cada acción de la secuencia$t$ where id = (select id from _p where nombre = $t$Seguir Instrucciones para Dos Acciones$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el estímulo correcto
- Visual: resaltar el estímulo correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro estímulo de ejemplo
- Física parcial: guiar la mano hacia el estímulo correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Estímulos Preferidos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra acción de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Acciones con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el estímulo correcto
- Visual: resaltar el estímulo correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro estímulo de ejemplo
- Física parcial: guiar la mano hacia el estímulo correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Alimentos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar a la persona correcta
- Visual: resaltar a la persona correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra persona de ejemplo
- Física parcial: guiar la mano hacia la persona correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Personas Conocidas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el animal correcto
- Visual: resaltar el animal correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro animal de ejemplo
- Física parcial: guiar la mano hacia el animal correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Animales de Granja con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el animal correcto
- Visual: resaltar el animal correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro animal de ejemplo
- Física parcial: guiar la mano hacia el animal correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Animales Salvajes con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la parte del cuerpo correcta
- Visual: resaltar la parte del cuerpo correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta señala otra parte del cuerpo como ejemplo
- Física parcial: guiar la mano hacia la parte del cuerpo correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Partes del Cuerpo con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el animal correcto
- Visual: resaltar el animal correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro animal de ejemplo
- Física parcial: guiar la mano hacia el animal correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Animales Marinos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el color correcto
- Visual: resaltar el color correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro color de ejemplo
- Física parcial: guiar la mano hacia el color correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Colores con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el personaje correcto
- Visual: resaltar el personaje correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro personaje de ejemplo
- Física parcial: guiar la mano hacia el personaje correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Dibujos Animados con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro cuento de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Cuentos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el vehículo correcto
- Visual: resaltar el vehículo correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro vehículo de ejemplo
- Física parcial: guiar la mano hacia el vehículo correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Vehículos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el utensilio correcto
- Visual: resaltar el utensilio correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro utensilio de ejemplo
- Física parcial: guiar la mano hacia el utensilio correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Utensilios de Cocina con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la prenda correcta
- Visual: resaltar la prenda correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra prenda de ejemplo
- Física parcial: guiar la mano hacia la prenda correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Prendas de Vestir con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la planta correcta
- Visual: resaltar la planta correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra planta de ejemplo
- Física parcial: guiar la mano hacia la planta correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Plantas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la letra correcta
- Visual: resaltar la letra correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra letra de ejemplo
- Física parcial: guiar la mano hacia la letra correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Letras con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta escribe otra letra como ejemplo
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la letra (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Letras con sus Grafías$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el número correcto
- Visual: resaltar el número correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro número de ejemplo
- Física parcial: guiar la mano hacia el número correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Números con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o marcada en el papel para que el alumno la siga
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta escribe otro número como ejemplo
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar el número (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Números con sus Grafías$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la sílaba correcta
- Visual: resaltar la sílaba correcta
- Verbal parcial: dar el sonido inicial de la consonante
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra sílaba de ejemplo
- Física parcial: guiar la mano hacia la sílaba correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Sílabas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o dos casillas marcadas en el papel para ubicar cada letra
- Verbal parcial: dictar segmentando el sonido de cada letra de la sílaba
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta escribe otra sílaba como ejemplo
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la sílaba (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Sílabas con sus Grafías$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la palabra correcta
- Visual: resaltar la palabra correcta
- Verbal parcial: dar la primera sílaba de la palabra
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra palabra de ejemplo
- Física parcial: guiar la mano hacia la palabra correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Palabras Impresas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el punto de inicio o la dirección del trazo
- Visual: dejar una guía punteada o casillas marcadas en el papel (una por letra)
- Verbal parcial: dictar la palabra segmentada en sílabas ("ma… má")
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta escribe otra palabra como ejemplo
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la palabra (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Palabras con sus Grafías$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar en el papel dónde empezar cada palabra
- Visual: dejar líneas o casillas marcadas en el papel (una por palabra) para indicar el número de palabras y la separación entre ellas
- Verbal parcial: repetir la palabra que toca escribir, segmentada en sílabas
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta escribe otra oración como ejemplo
- Física parcial: guiar levemente la mano o el brazo del alumno
- Física total: guiar completamente la mano del alumno para trazar la oración (mano sobre mano)$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Oraciones y Textos con sus Grafías$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el material correcto
- Visual: resaltar el material correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro material de ejemplo
- Física parcial: guiar la mano hacia el material correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Materiales Escolares con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la dependencia correcta
- Visual: resaltar la dependencia correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra dependencia de ejemplo
- Física parcial: guiar la mano hacia la dependencia correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Dependencias de una Casa con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la herramienta correcta
- Visual: resaltar la herramienta correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra herramienta de ejemplo
- Física parcial: guiar la mano hacia la herramienta correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Herramientas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el electrodoméstico correcto
- Visual: resaltar el electrodoméstico correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro electrodoméstico de ejemplo
- Física parcial: guiar la mano hacia el electrodoméstico correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Electrodomésticos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el mueble correcto
- Visual: resaltar el mueble correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro mueble de ejemplo
- Física parcial: guiar la mano hacia el mueble correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Muebles con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la figura correcta
- Visual: resaltar la figura correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra figura de ejemplo
- Física parcial: guiar la mano hacia la figura correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Figuras Geométricas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el objeto correcto o la parte que muestra la característica
- Visual: resaltar el objeto correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro objeto de ejemplo
- Física parcial: guiar la mano hacia el objeto correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Características con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el objeto correcto
- Visual: resaltar el objeto correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta representa con mímica la acción asociada a la función (hacer el gesto de cortar, beber o dormir)
- Física parcial: guiar la mano hacia el objeto correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Funciones de los Objetos con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra profesión de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Profesiones con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar el instrumento correcto
- Visual: resaltar el instrumento correcto correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro instrumento de ejemplo
- Física parcial: guiar la mano hacia el instrumento correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Instrumentos Musicales con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta imita con el cuerpo el movimiento característico del deporte
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Deportes con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la moneda o billete correcto
- Visual: resaltar la moneda o billete correcto
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra moneda o billete de ejemplo
- Física parcial: guiar la mano hacia la moneda o billete correcto$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Monedas y Billetes con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro elemento de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Partes del Universo con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otro clima de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Climas con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta demuestra la respuesta con otra estación de ejemplo
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Estaciones del Año con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la expresión correcta
- Visual: resaltar la expresión correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta reproduce con su propia cara la expresión de la imagen
- Física parcial: guiar la mano hacia la expresión correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Emociones con sus Nombres$t$);
update programas_base set ayudas_posibles = $t$(Solo aplicables en la fase de entrenamiento directo o si no supera el Test de Vinculación Mutua)

- Gestual: señalar la imagen correcta
- Visual: resaltar la imagen correcta
- Verbal parcial: dar el sonido inicial
- Verbal total: modelar la respuesta completa
- Modelado: el terapeuta reproduce con su cuerpo los signos de la sensación (tiritar, abanicarse, bostezar)
- Física parcial: guiar la mano hacia la imagen correcta$t$ where id = (select id from _p where nombre = $t$Vincular Mutuamente Sensaciones Corporales con sus Nombres$t$);

-- Grafías: escribir al dictado
update programas_base set
  respuesta_por_fase = coalesce(respuesta_por_fase, '{}'::jsonb) || '{"entrenamiento": {"tipo": "escritura", "opciones": []}}'::jsonb,
  consignas = jsonb_set(jsonb_set(consignas, '{pasos,entrenamiento:A→B}', '"Escribe {muestra}"'), '{alternativas,A→B}', '"¿Cómo se escribe {muestra}?"'),
  instrucciones_terapeuta = instrucciones_terapeuta || $t$

En la tableta (escribir al dictado): elija «En tableta» y el tipo de letra (mayúscula de palo, minúscula escolar o ligada, modelo Rubio) al empezar el bloque de entrenamiento. La tableta dicta («Escribe ___») y el alumno escribe sobre la pauta con el dedo o con un lápiz para tableta, sin ver el modelo; al tocar «Terminado» aparece el modelo para comparar y la app sugiere una nota, pero decide usted. Tras un error, la tableta escribe el modelo despacio y el alumno lo repite (Trap, Milner-Davis, Joseph y Cooper, 1978). El test de vínculo mutuo («¿Qué letra es?») se hace como siempre. Antes de darlo por dominado, compruebe el dictado también en papel.$t$
where id in (select id from _p where nombre like '%con sus Grafías') and instrucciones_terapeuta not like '%escribir al dictado%';
commit;
