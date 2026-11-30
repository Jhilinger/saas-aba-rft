-- Una sola consigna para la igualdad, con material y en la tableta: «Toca el
-- igual» (la del resto del currículo y la de la voz grabada). Sustituye a «Pon
-- con el igual» en el 2.1 y quita la alternativa entre paréntesis del 2.5.
begin;
update programas_base p set
  objetivo = replace(p.objetivo, '"Pon con el igual"', '"Toca el igual"'),
  instrucciones_terapeuta = replace(p.instrucciones_terapeuta, '"Pon con el igual"', '"Toca el igual"'),
  consignas = '{"pasos": {"entrenamiento:A→A": "Toca el igual"}, "alternativas": {"A→A": "¿Cuál es igual?"}}'::jsonb
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 2 and d.numero = 1 and p.clinica_id is null and p.activo;

update programas_base p set
  instrucciones_terapeuta = replace(p.instrucciones_terapeuta, ' (o "Pon con el igual" si el alumno coloca la tarjeta)', '')
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel = 2 and d.numero = 5 and p.clinica_id is null and p.activo;
commit;
