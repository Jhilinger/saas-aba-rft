-- «Aprender a Nombrar» (2.4.0, decidido con el usuario el 2026-12-12): un solo programa de
-- naming genérico que usa las imágenes de todo el banco (la suma de las categorías de naming,
-- también las que se retiran: preferidos, personas conocidas y colores). Mismo formato que las
-- categorías (Feder, Luciano y Ruiz, 2015; Luciano et al., 2007): test de oyente generalizado,
-- hablante y test de naming; cada set de tres sale de una sola categoría, de las más comunes.
-- Los naming por contenido pasan a «Conocimiento del Medio» y piden este. El banco lo arma la
-- app (ID_APRENDER_A_NOMBRAR en app/dashboard/naming-generado.ts).
insert into programas_base (
  id, nombre, tipo, area, ayudas_posibles, creado_por, activo, objetivo, instrucciones_terapeuta,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_relacion, orden, materiales,
  visibilidad, formato_recogida, nivel_rft, dominio_id, tipo_respuesta, secuencia_rft
)
select
  '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', 'Aprender a Nombrar', p.tipo, 'Naming',
  '- En la enseñanza, tras un error se repite la presentación («Mira, esto es…») sin decir «No».
- Si falla varias veces, ensayo sin error con la correcta destacada.
- En los tests, sin ayudas ni refuerzo.',
  p.creado_por, true,
  'Aprende nombres a la primera: tras oír una sola vez el nombre de un objeto que no conoce, lo elige cuando se le pide (oyente generalizado) y lo dice (naming), con 5 de 6 aciertos en cada test con objetos nuevos. Usa las imágenes de todo el banco, de las categorías más comunes a las menos.',
  'La app elige los objetos y lleva el recorrido: siga las fases con «Empezar».
1. Test de oyente generalizado: se presentan tres objetos que el alumno no conoce («Mira, esto es…») y se le piden más tarde («Toca…»), sin refuerzo. Si no lo supera, se enseñan esos objetos y se prueba con otros nuevos.
2. Hablante: con los objetos del test superado, «¿Qué es esto?».
3. Test de naming: objetos nuevos, presentados una vez y nombrados más tarde.
Cada set sale de una sola categoría (alimentos, prendas, animales…). Si el alumno ya conoce un objeto, cámbielo antes de empezar el test. Puede añadir objetos o personas del alumno con su foto: entran en el banco. Superado el naming, puede ampliar a otros objetos. Los programas de naming por contenido (conocimiento del medio) usan el mismo formato.',
  p.ensayos_por_bloque, p.bloques_para_dominio, p.porcentaje_dominio, p.tipo_relacion, 0,
  '- Tableta: imágenes de todas las categorías del banco y fotos de objetos o personas del alumno.
- Fuera de la tableta: objetos reales y personas del entorno, con el mismo formato (presentar una vez, pedir más tarde).',
  p.visibilidad, p.formato_recogida, p.nivel_rft, '134dc014-05dd-48fc-986f-82d9889c48f8', p.tipo_respuesta, p.secuencia_rft
from programas_base p
where p.nombre = 'Naming: Alimentos' and p.activo
and not exists (select 1 from programas_base where id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01');

-- Requisito: igualar objetos (habilidades previas)
insert into requisitos_programa (programa_base_id, requisito_id)
select '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01', '156e23bc-4189-4ff9-b05f-cdafa52411d1'
where not exists (select 1 from requisitos_programa where programa_base_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01' and requisito_id = '156e23bc-4189-4ff9-b05f-cdafa52411d1');
