-- Nombres propuestos por el usuario (2026-12-04): el dominio 2.1 se llama como el
-- entrenamiento y su programa principal, «Igualar Imágenes»
begin;
update dominios_curriculo set nombre = 'Entrenamiento en respuesta relacional no arbitraria: igualdad'
where id = '5005bcc7-f0fb-47e4-a728-67437197dd37';
update programas_base set nombre = 'Igualar Imágenes'
where nombre = 'Entrenamiento en respuesta relacional no arbitraria: igualdad' and clinica_id is null;
commit;
