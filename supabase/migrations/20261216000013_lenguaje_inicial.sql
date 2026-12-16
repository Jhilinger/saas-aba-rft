-- Nueva organización del currículo (decidido con el usuario el 2026-12-16). El currículo es de RFT
-- avanzado: lo preverbal y lo no verbal se indicarán como prerrequisitos y no son programas.
-- Paso 1, el bloque 2 pasa a «Lenguaje Inicial» (subtítulo «Operantes verbales básicas»):
--   2.1 Imitación Generalizada (viene del 1.2) · 2.2 Imitación Vocal · 2.3 Oyente · 2.4 Naming.
-- Salen del currículo: Contacto visual, Seguir visualmente, Responder e Iniciar la Atención
-- Conjunta, Igualar, Tolerar y Esperar y Pedir. Se desactiva el programa base y no se tocan las
-- copias de los PEI. El dominio Mandos pasa al bloque 1 solo como contenedor de retirados.
-- La grafomotricidad sigue en el 1.5 hasta que se haga el programa de Escritura.
begin;

alter table niveles_curriculo add column if not exists subtitulo text;
update niveles_curriculo set nombre = 'Lenguaje Inicial', subtitulo = 'Operantes verbales básicas' where numero = 2;

-- Números provisionales para no chocar con unique (nivel, numero)
update dominios_curriculo set nivel = 1, numero = 90 where nivel = 2 and numero = 3; -- Mandos
update dominios_curriculo set numero = numero + 10 where nivel = 2;
update dominios_curriculo set nivel = 2, numero = 1 where nivel = 1 and numero = 2; -- Imitación Generalizada
update dominios_curriculo set numero = 2 where nivel = 2 and numero = 11;           -- Imitación Vocal
update dominios_curriculo set numero = 3 where nivel = 2 and numero = 12;           -- Oyente
update dominios_curriculo set numero = 4 where nivel = 2 and numero = 14;           -- Naming
update dominios_curriculo set numero = 2 where nivel = 1 and numero = 90;           -- Mandos (retirados)

update programas_base set activo = false where id in (
  'b24f875c-8859-4cff-ae9d-6f472d9cb7c4', -- Contacto visual
  'f7345240-ddc0-44f5-8344-c0c0f009b97c', -- Seguir visualmente
  'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61', -- Responder a la Atención Conjunta
  'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72', -- Iniciar la Atención Conjunta
  'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38', -- Igualar
  'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20', -- Tolerar y Esperar
  'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83'  -- Pedir
);

-- Requisitos de programas activos que apuntaban a los retirados (Aprender a Nombrar ← Igualar,
-- Adaptar el Lenguaje al Interlocutor ← Pedir): pasan a prerrequisitos fuera del currículo
delete from requisitos_programa where requisito_id in (
  'b24f875c-8859-4cff-ae9d-6f472d9cb7c4', 'f7345240-ddc0-44f5-8344-c0c0f009b97c',
  'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61', 'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72',
  'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38', 'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20',
  'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83'
);

commit;
