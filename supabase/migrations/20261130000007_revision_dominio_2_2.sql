-- Revisión del dominio 2.2 (Vinculación Mutua): criterio y dirección en los
-- objetivos, ayudas de menos a más intrusiva y la misma consigna con tarjetas
-- que en la tableta («Toca el que va con este»).
begin;
create temporary table _p on commit drop as
select p.id, p.nombre from programas_base p join dominios_curriculo d on d.id = p.dominio_id
where p.clinica_id is null and d.nivel = 2 and d.numero = 2 and p.activo;

update programas_base set direccion_objetivo = 'aumentar',
  objetivo = regexp_replace(objetivo, '\.?\s*$', '. Criterio: 90% de las oportunidades durante 3 sesiones consecutivas, con ayuda mínima o nula.')
where id in (select id from _p) and objetivo not like '%90%%';

update programas_base set
  ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en el test solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la figura correcta
- Visual: reducir el número de figuras o resaltar la correcta
- Modelado: el terapeuta empareja primero otra pareja como ejemplo
- Física parcial: guiar la mano hacia la figura correcta$t$,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, '"Dame lo que va con esto", entrenando', '"Toca el que va con este" (la misma clave que en la tableta), entrenando')
where id = (select id from _p where nombre = 'Vincular Mutuamente Estímulos Arbitrarios');

update programas_base set
  ayudas_posibles = $t$(Aplicables en la fase de entrenamiento, o en los tests solo después de un primer bloque sin ayudas que no alcance el criterio; la relación se registrará entonces como dominada, no derivada)

- Gestual: señalar la opción correcta en la pantalla (solo como oyente)
- Visual: «Con fichas iguales», o poner la imagen del objeto junto a una tarjeta con la palabra inventada y retirarla antes de la pregunta
- Verbal parcial: repetir la relación ("Un daxi es una pelota") antes de la pregunta
- Modelado: el terapeuta responde primero con otra pareja como ejemplo$t$
where id = (select id from _p where nombre = 'Vincular Mutuamente Relaciones de Coordinación');
commit;
