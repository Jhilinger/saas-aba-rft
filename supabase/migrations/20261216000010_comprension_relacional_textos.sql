-- «Comprensión Relacional (Intraverbal Derivado)»: materiales y ayudas propios (al crearlo se
-- copiaron los de ¿Quién?). También en las copias de los PEI, que aún no tienen datos.
begin;
update programas_base set
  materiales = 'Grupos de tres clases, cada una con tres miembros: A, el nombre (de la característica, la función, la persona, el lugar, el momento o la acción); B, la imagen; C, la respuesta (lo que hace, dónde se hace, cuándo, cómo). La tableta los muestra; con material, fotos o tarjetas.',
  ayudas_posibles = 'Solo en la enseñanza (con la imagen delante) o si no supera el test sin la imagen:
- Verbal total: decir la respuesta completa para que la repita.
- Verbal parcial: el sonido o la sílaba inicial.
- Visual: volver a enseñar la imagen un momento y retirarla antes de que responda.
- Gestual: representar con mímica la acción o el lugar.
- Modelado: responder usted primero a una pregunta parecida.',
  contenido_actualizado_at = now()
where id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25';
update programas_alumno pa set materiales = b.materiales, ayudas_posibles = b.ayudas_posibles
from programas_base b where b.id = pa.programa_base_id and b.id = 'b2e7c4d9-5a1f-4c83-8e60-9d4a7f1b3c25'
  and not exists (select 1 from bloques_ensayo_rft x where x.programa_alumno_id = pa.id);
commit;
