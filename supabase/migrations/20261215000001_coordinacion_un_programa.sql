-- 3.1 Coordinación: un solo programa por operante (decidido con el usuario el 2026-12-15).
-- «Derivar Relaciones de Coordinación» ya incluye todo (clave, vínculo mutuo, redes y
-- transformación de funciones de los cinco tipos, también discriminativas y emocionales).
-- Se retiran los otros cinco programas del dominio. Las copias de los PEI no se tocan.
begin;
create temp table _retirar(id uuid) on commit drop;
insert into _retirar values
  ('21f44a07-9a66-41ef-a3f4-222d588143e4'), -- Vincular Mutuamente Relaciones de Coordinación
  ('200f3f26-bd29-454f-8c0c-f06cbff2662f'), -- Transferir Funciones Discriminativas a Estímulos Arbitrarios
  ('db1d2e78-6a74-4dd4-a987-9d50e81f5997'), -- … en Redes Combinatorias
  ('69c432b9-ffdc-4acb-8ddb-070e25ce483c'), -- Transferir Funciones Emocionales a Estímulos Arbitrarios
  ('22efff39-6562-43ae-b560-e70d0838e1e8'); -- … en Redes Combinatorias
delete from requisitos_programa where programa_base_id in (select id from _retirar) or requisito_id in (select id from _retirar);
delete from evaluacion_item_programas where programa_base_id in (select id from _retirar);
update programas_base set activo = false, orden = null where id in (select id from _retirar);
commit;
