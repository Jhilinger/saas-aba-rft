-- Contar sale del currículo como prerrequisito indicado (decidido con el usuario el 2026-12-17):
-- Continuar conteo, Contar objetos y Formar cantidades son la topografía que necesita la red de
-- números de Coordinación (nombre, grafía y cantidad), no un operante relacional. Con ellos,
-- el dominio 4.3 Matemáticas se queda sin programas activos y deja de verse. Las copias de los
-- PEI no se tocan; las preguntas de la entrevista siguen vinculadas (servirán para comprobar
-- los prerrequisitos).
begin;
update programas_base set activo = false where id in (
  'c05f62ff-411e-4e4e-93cb-ed20cd5f2d5f', -- Continuar conteo
  'fd6cf16e-040d-4e43-8113-e95ac0ce3718', -- Contar Objetos
  '796896c8-de36-4502-9b52-c7457d385b6d'  -- Formar Cantidades
);
delete from requisitos_programa where requisito_id in (
  'c05f62ff-411e-4e4e-93cb-ed20cd5f2d5f', 'fd6cf16e-040d-4e43-8113-e95ac0ce3718', '796896c8-de36-4502-9b52-c7457d385b6d');

update programas_base set
  instrucciones_terapeuta = replace(instrucciones_terapeuta,
    'Para «¿Cuántos hay?» y «Dame tres», el alumno necesita contar uno a uno (prerrequisito, fuera del currículo).',
    'Prerrequisito de los números (fuera del currículo): contar objetos uno a uno diciendo un número por objeto, seguir el conteo que empieza otro y dar la cantidad que se pide («Dame tres») parando al llegar. Si aún no lo hace, enséñelo antes con objetos reales.'),
  contenido_actualizado_at = now()
where id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';
update programas_alumno pa set instrucciones_terapeuta = pb.instrucciones_terapeuta
from programas_base pb where pb.id = pa.programa_base_id and pb.id = '19cb1815-6ea0-4b83-b233-0cacc266e2f3';
commit;
