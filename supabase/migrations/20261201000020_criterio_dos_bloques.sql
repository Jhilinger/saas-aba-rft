-- Criterio de los programas RFT: 2 bloques consecutivos al 90 % (antes 3; se hacía
-- pesado para los niños). En la plantilla, en los PEI y en los textos.
begin;
update programas_base set bloques_para_dominio = 2,
  objetivo = replace(objetivo, 'durante 3 sesiones consecutivas', 'en 2 bloques consecutivos'),
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'en los 3 últimos bloques', 'en los 2 últimos bloques')
where tipo = 'rft';
update programas_alumno set bloques_para_dominio = 2,
  objetivo = replace(objetivo, 'durante 3 sesiones consecutivas', 'en 2 bloques consecutivos'),
  instrucciones_terapeuta = replace(instrucciones_terapeuta, 'en los 3 últimos bloques', 'en los 2 últimos bloques')
where tipo = 'rft';
commit;
