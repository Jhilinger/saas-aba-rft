-- Se retira «Colorear Igual que el Modelo» (1.5), a petición del usuario (2026-12-14). No es
-- requisito de ningún programa ni tiene ítems de evaluación. Las copias de los PEI no se tocan.
begin;
delete from requisitos_programa where programa_base_id = 'b31b8860-00c7-4b53-ac75-37fee2e1babd' or requisito_id = 'b31b8860-00c7-4b53-ac75-37fee2e1babd';
update programas_base set activo = false where id = 'b31b8860-00c7-4b53-ac75-37fee2e1babd';
commit;
