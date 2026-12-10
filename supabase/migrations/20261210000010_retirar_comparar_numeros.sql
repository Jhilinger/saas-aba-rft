-- Se retira «Comparar Números» (3.2) a petición del usuario (2026-12-10). Las copias en los
-- PEI no se tocan.
delete from requisitos_programa
where requisito_id = 'f57a0f8f-1ebe-4b02-8de2-1cd0f48711c8' or programa_base_id = 'f57a0f8f-1ebe-4b02-8de2-1cd0f48711c8';
update programas_base set activo = false where id = 'f57a0f8f-1ebe-4b02-8de2-1cd0f48711c8';
