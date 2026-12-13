-- Se retira «Responder Sí o No»: el sí/no se trabaja dentro de varios operantes (mando de
-- aceptar o rechazar, tacto, intraverbal) y queda contextualizado en cada uno. Las copias que
-- ya están en los PEI no se tocan.

-- Comprender Peticiones Indirectas conserva Oyente Generalizado como requisito
delete from requisitos_programa
where requisito_id = '5522ae0d-2996-49ec-879d-cc6abede93fc';

-- El ítem «Responde sí o no» («¿Quieres ___?») es un mando de aceptar o rechazar
insert into evaluacion_item_programas (item_id, programa_base_id)
select i.item_id, p.id
from evaluacion_item_programas i, programas_base p
where i.programa_base_id = '5522ae0d-2996-49ec-879d-cc6abede93fc'
  and p.activo and p.clinica_id is null and p.nombre = 'Hacer Pedidos Utilizando Palabras'
on conflict do nothing;
delete from evaluacion_item_programas where programa_base_id = '5522ae0d-2996-49ec-879d-cc6abede93fc';

update programas_base set activo = false where id = '5522ae0d-2996-49ec-879d-cc6abede93fc';

-- Completar Frases y Refranes pasa a ocupar su orden en Intraverbales
update programas_base p set orden = p.orden - 1
from programas_base s
where s.id = '5522ae0d-2996-49ec-879d-cc6abede93fc'
  and p.dominio_id = s.dominio_id and p.activo and p.orden > s.orden;
