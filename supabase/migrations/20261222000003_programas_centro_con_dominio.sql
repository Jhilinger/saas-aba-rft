-- Las categorías propias del Naming (20261222000002) son programas del centro DENTRO del currículo
-- (dominio «Categorías propias», con su orden). La regla de 2026-10-22 lo impedía: venía de los
-- programas complementarios, retirados el 2026-12-18. Se quita.
begin;
alter table programas_base drop constraint programas_base_complementarios_sin_dominio;
commit;
