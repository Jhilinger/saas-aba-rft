-- Lenguaje Inicial, ajustes (decidido con el usuario el 2026-12-16):
-- 1) Los dominios 2.2 y 2.3 se llaman como su programa; el 2.4 sigue siendo «Naming».
-- 2) «Naming: Números» y «Naming: Figuras Geométricas» dejan de ser programas: quedan como
--    categorías del banco de «Aprender a Nombrar» (ya lo eran: categoriasNaming toma todo programa
--    con pasos de naming). Se retiran y pasan al dominio 2.4, junto al resto de «Naming: X»
--    retirados. Su orden queda por debajo de ORDEN_MEDIO: salen después de los objetos cotidianos.
--    «Números: Nombre, Grafía y Cantidad» pasa a pedir «Aprender a Nombrar».
begin;

update dominios_curriculo set nombre = 'Imitación Vocal Generalizada' where nivel = 2 and numero = 2;
update dominios_curriculo set nombre = 'Oyente Generalizado' where nivel = 2 and numero = 3;
update dominios_curriculo set nombre = 'Naming' where nivel = 2 and numero = 4; -- el usuario prefiere «Naming» para el dominio

update programas_base set
  activo = false,
  dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 4),
  orden = case id when 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02' then 16 else 17 end
where id in ('b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 'df465a7d-7873-43c2-abbc-5578f114003a');

update requisitos_programa set requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
where requisito_id = 'b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02'
  and not exists (
    select 1 from requisitos_programa r2
    where r2.programa_base_id = requisitos_programa.programa_base_id
      and r2.requisito_id = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'
  );
delete from requisitos_programa
where requisito_id in ('b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 'df465a7d-7873-43c2-abbc-5578f114003a')
   or programa_base_id in ('b3e5a1c4-2d7f-4a86-9e1b-5c0d8f3a7e02', 'df465a7d-7873-43c2-abbc-5578f114003a');

commit;

-- Cierra el hueco que deja «Naming: Números» en 4.2: los activos pasan a 4.2.1–4.2.9
update programas_base set orden = orden - 1
where activo and dominio_id = (select id from dominios_curriculo where nivel = 4 and numero = 2) and orden >= 2;
